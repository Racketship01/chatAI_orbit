import type { ChatConversation } from '../../shared/types/workspace'
import { streamLines } from '../../shared/utils/stream-lines'

export const starters = [
  {
    title: 'Brainstorm',
    note: 'Find a fresh angle',
    icon: 'spark',
    prompt: 'Brainstorm three ideas for a creative weekend.',
    reply:
      'Try a one-block photo walk, design a poster for an imaginary festival, or cook a meal inspired by a favorite color.',
  },
  {
    title: 'Write',
    note: 'Shape your words',
    icon: 'pen',
    prompt: 'Help me write a warm thank-you note.',
    reply:
      'Here is a starting point: Thank you for making time for me. Your encouragement meant a lot, and I look forward to returning the favor.',
  },
  {
    title: 'Learn',
    note: 'Explore a concept',
    icon: 'book',
    prompt: 'Explain why the sky looks blue.',
    reply:
      'Sunlight contains many colors. Air molecules scatter shorter wavelengths more strongly, sending blue light toward your eyes from all across the sky.',
  },
  {
    title: 'Plan',
    note: 'Make a clear plan',
    icon: 'map',
    prompt: 'Help me plan a focused work session.',
    reply:
      'Choose one finish line. Spend five minutes gathering materials, twenty minutes working on one task, and five minutes writing down your next step.',
  },
] as const

export function useOrbitChat() {
  const workspace = useOrbitChatState()
  const { loggedIn, session } = useUserSession()
  const identity = computed(() => loggedIn.value ? session.value?.id : null)
  const requestFetch = useRequestFetch()
  const { data, error: historyError } = useAsyncData(
    'orbit-account-history',
    async () => ({
      owner: identity.value,
      rows: loggedIn.value ? await requestFetch('/api/chats') : [],
    }),
    { watch: [identity] },
  )
  watch(
    data,
    (history) => {
      if (history?.owner && history.owner === identity.value) {
        const cached = new Map(workspace.value.chats.map(chat => [chat.id, chat]))
        workspace.value.chats = history.rows.map(row => cached.get(row.id) ?? row)
      }
    },
    { immediate: true },
  )
  const draft = computed({
    get: () => workspace.value.draft,
    set: (value: string) => { workspace.value.draft = value },
  })
  const chats = computed(() => workspace.value.chats)
  const activeId = computed(() => workspace.value.activeId)
  const active = computed(() => chats.value.find((chat) => chat.id === activeId.value))
  const detailFailed = ref(false)
  const limitDialogOpen = ref(false)
  const retryCount = ref(0)
  const needsTranscript = computed(() => Boolean(active.value && !active.value.messages))
  watch([active, retryCount], async ([chat], _, onCleanup) => {
    detailFailed.value = false
    if (!chat || chat.messages || !loggedIn.value) return
    const abort = new AbortController()
    onCleanup(() => abort.abort())
    try {
      const messages = await $fetch(`/api/chats/${chat.id}`, { signal: abort.signal, retry: 0 })
      if (!abort.signal.aborted && active.value === chat) chat.messages = messages
    } catch {
      if (!abort.signal.aborted && active.value === chat) detailFailed.value = true
    }
  }, { immediate: true })

  function select(id: string | null) {
    workspace.value.activeId = id
    draft.value = ''
  }

  async function send() {
    const text = draft.value.trim()
    const state = workspace.value
    if (!text || state.busy || needsTranscript.value) return
    const current = active.value
    const signedIn = loggedIn.value
    state.error = ''
    state.busy = true
    const started = performance.now()
    const measure = (stage: string) => {
      const name = `orbit.reply.${stage}`
      performance.clearMeasures(name)
      performance.measure(name, { start: started })
    }
    try {
      const stream = await $fetch<ReadableStream<Uint8Array>>('/api/reply', {
        method: 'POST',
        headers: { accept: 'application/x-ndjson' },
        responseType: 'stream',
        body: {
          text,
          ...(signedIn
            ? { conversation: current?.id }
            : { history: current?.messages?.slice(-8) || [] }),
        },
      })
      let conversation: string | null | undefined
      for await (const line of streamLines(stream)) {
        if (state !== workspace.value) return
        const frame = JSON.parse(line)
        if (frame.error) throw new Error('Incomplete reply')
        if (typeof frame.delta === 'string' && frame.delta) {
          const first = !state.preview
          state.preview += frame.delta
          if (first) await nextTick(() => measure('first_text'))
        }
        if (frame.conversation === null || typeof frame.conversation === 'string') {
          conversation = frame.conversation
        }
      }
      if (conversation === undefined || !state.preview.trim()) throw new Error('Incomplete reply')
      if (state !== workspace.value) return
      const chat: ChatConversation = current || {
        id: conversation || crypto.randomUUID(),
        title: text.slice(0, 80),
        messages: [],
      }
      ;(chat.messages ??= []).push({ role: 'user', text }, { role: 'assistant', text: state.preview })
      if (!current) chats.value.unshift(chat)
      state.activeId = chat.id
      draft.value = ''
      measure('complete')
      if (import.meta.client) {
        const browser = window as Window & { dataLayer?: unknown[] }
        ;(browser.dataLayer ??= []).push({ event: 'chat_reply_completed' })
      }
    } catch (err) {
      if (state !== workspace.value) return
      if (err && typeof err === 'object' && 'statusCode' in err && err.statusCode === 429) {
        limitDialogOpen.value = true
      } else {
        state.error = 'Live reply unavailable. Your draft has been kept.'
      }
    } finally {
      state.preview = ''
      state.busy = false 
    }
  }

  return { chats, activeId, active, draft, select, send, needsTranscript, detailFailed, limitDialogOpen,
    retryTranscript: () => retryCount.value++, busy: computed(() => workspace.value.busy),
    preview: computed(() => workspace.value.preview), error: computed(() => workspace.value.error), historyError }
}
