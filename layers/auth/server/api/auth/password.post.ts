import { z } from 'zod'
import { accounts } from '../../repository/accounts'

const form = z
  .object({
    mode: z.enum(['login', 'register']),
    email: z
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(8, "Password must be at least 8 characters"),
  })
  .strict()
let fallback: Promise<string> | undefined

export default defineEventHandler(async (event) => {
  orbitJson(event)
  const body = form.safeParse(await readBody(event))
  if (!body.success)
    throw createError({ statusCode: 422, statusMessage: 'Check email and password length' })
  await reserveOrbitUsage([
    { key: `auth:${(Date.now() / 3600000) | 0}:${orbitVisitor(event)}`, amount: 1, limit: 12 },
  ])
  const { mode, email, password } = body.data
  const denied = () => createError({ statusCode: 401, statusMessage: 'Unable to sign in' })
  let account
  if (mode === 'register') {
    const hash = await hashPassword(password)
    try {
      account = await accounts.register(email, hash)
    } catch {
      throw denied()
    }
  } else {
    account = await accounts.password(email)
    const hash = account?.passwordHash || (await (fallback ??= hashPassword(crypto.randomUUID())))
    if (!(await verifyPassword(hash, password)) || !account?.passwordHash) throw denied()
  }
  await replaceUserSession(event, { user: { email }, secure: { owner: account.id } })
  return { success: true }
})
