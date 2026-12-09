import { z } from 'zod'
import { recentMessages } from '../../repository/conversations'

const conversationId = z.uuid()

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  const owner = (await requireUserSession(event)).secure?.owner
  if (typeof owner !== 'string') throw createError({ statusCode: 401 })
  const id = conversationId.safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ statusCode: 422, statusMessage: 'Invalid conversation ID' })
  const messages = await recentMessages(id.data, owner, 24)
  if (!messages) throw createError({ statusCode: 404, statusMessage: 'Conversation not found' })
  return messages
})
