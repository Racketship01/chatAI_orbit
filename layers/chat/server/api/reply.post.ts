import { z } from 'zod'
import { recentMessages, saveTurn } from '../repository/conversations'
import { streamLines } from '../../shared/utils/stream-lines'

const turn = z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(8000) }).strict()
const input = z
  .object({
    text: z.string().trim().min(1).max(8000),
    conversation: z.uuid().optional(),
    history: z.array(turn).max(8).optional(),
  })
  .strict()

export default defineEventHandler(async (event) => {
  orbitJson(event)
  const parsed = input.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid message' })
  const { text, conversation, history } = parsed.data
  const owner = (await getUserSession(event)).secure?.owner
  if (conversation && !owner) throw createError({ statusCode: 401 })
  if (owner && history) throw createError({ statusCode: 422 })
  const cfg = useRuntimeConfig(event)
  const limit = Number(cfg.orbitDailyMicroUsd)
  const price = Number(cfg.orbitMaxMicroUsdPerToken)
  if (
    !cfg.deepinfraApiKey ||
    !cfg.deepinfraModel ||
    !Number.isSafeInteger(limit) ||
    limit <= 0 ||
    limit > 1_000_000_000 ||
    !Number.isSafeInteger(price) ||
    price < 1 ||
    price > 1000
  ) {
    throw createError({ statusCode: 503, statusMessage: 'Live chat is not configured' })
  }
  const historyStart = performance.now()
  const prior = conversation && owner ? await recentMessages(conversation, owner, 8) : history || []
  const historyMs = Math.round(performance.now() - historyStart)
  if (!prior) throw createError({ statusCode: 404 })
  const messages = [
    ...prior.map((m) => ({ role: m.role, content: m.text.slice(0, 2000) })),
    { role: 'user', content: text },
  ]
  // Reserve a byte per input token plus template overhead and the full completion.
  // Keep reservations on ambiguous provider failures; never retry a billable POST.
  const tokens = 512 + messages.reduce((sum, m) => sum + Buffer.byteLength(m.content) + 128, 128)
  const day = new Date().toISOString().slice(0, 10)
  const quotaStart = performance.now()
  await reserveOrbitUsage([
    { key: `daily:${day}`, amount: tokens * price, limit },
    { key: `chat:${day}:${owner || orbitVisitor(event)}`, amount: 1, limit: owner ? 10 : 3 },
  ])
  const quotaMs = Math.round(performance.now() - quotaStart)
  setHeader(event, 'Server-Timing', `history;dur=${historyMs}, quota;dur=${quotaMs}`)
  let reply: string
  const endpoint = 'https://api.deepinfra.com/v1/openai/chat/completions'
  const headers = { Authorization: `Bearer ${cfg.deepinfraApiKey}` }
  const body = { model: cfg.deepinfraModel, messages, max_tokens: 512 }
  if (getHeader(event, 'accept') === 'application/x-ndjson') {
    const abort = new AbortController()
    const providerStart = performance.now()
    const upstream = await fetch(endpoint, {
      method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, stream: true }), redirect: 'error',
      signal: AbortSignal.any([abort.signal, AbortSignal.timeout(45000)]),
    }).catch(() => null)
    if (!upstream?.ok || !upstream.body) {
      abort.abort()
      throw createError({ statusCode: 502, statusMessage: 'Reply unavailable' })
    }
    const source = upstream.body
    const encoder = new TextEncoder()
    setHeaders(event, {
      'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
    })
    return sendStream(event, new ReadableStream<Uint8Array>({
      async start(controller) {
        const emit = (frame: object) => controller.enqueue(encoder.encode(JSON.stringify(frame) + '\n'))
        let answer = ''
        try {
          for await (const line of streamLines(source)) {
            if (!line.startsWith('data:')) continue
            const payload = line.slice(5).trim()
            if (payload === '[DONE]') {
              if (!answer.trim()) break
              const saved = owner ? await saveTurn(owner, conversation, text, answer) : null
              emit({ conversation: saved?.id ?? null })
              return
            }
            const chunk = JSON.parse(payload)
            if (chunk.error) break
            const delta = chunk.choices?.[0]?.delta?.content
            if (typeof delta === 'string' && delta) {
              if (!answer) {
                console.info('orbit.provider.first_delta_ms', Math.round(performance.now() - providerStart))
              }
              answer += delta
              emit({ delta })
            }
          }
          throw new Error('Incomplete reply')
        } catch {
          if (!abort.signal.aborted) emit({ error: true })
        } finally {
          if (!abort.signal.aborted) controller.close()
          abort.abort()
        }
      },
      cancel() { abort.abort() },
    }))
  }
  try {
    const result = await $fetch<{ choices: { message: { content: string } }[] }>(
      endpoint,
      {
        method: 'POST',
        headers,
        body,
        retry: 0,
        timeout: 45000,
        redirect: 'error',
      },
    )
    const content = result.choices[0]?.message.content
    if (typeof content !== 'string' || !content.trim()) throw new Error('No reply')
    reply = content
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Reply unavailable' })
  }
  const saved = owner ? await saveTurn(owner, conversation, text, reply) : null
  return { reply, conversation: saved?.id ?? null }
})
