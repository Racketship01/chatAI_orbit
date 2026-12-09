import { recentChats } from '../repository/conversations'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  const session = await requireUserSession(event)
  const owner = session.secure?.owner
  if (typeof owner !== 'string') throw createError({ statusCode: 401 })
  return recentChats(owner)
})
