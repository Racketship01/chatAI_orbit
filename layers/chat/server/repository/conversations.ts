import type { ChatMessage } from '../../shared/types/workspace'

function toChatMessage({ role, text }: { role: string; text: string }): ChatMessage {
  if (role !== 'user' && role !== 'assistant') throw new Error('Invalid stored message role')
  return { role, text }
}

export function recentChats(ownerId: string) {
  return orbitDb().conversation.findMany({
    where: { ownerId },
    orderBy: { updatedAt: 'desc' },
    take: 50,
    select: { id: true, title: true },
  })
}
export async function recentMessages(id: string, ownerId: string, take: 8 | 24) {
  const row = await orbitDb().conversation.findFirst({
    where: { id, ownerId },
    select: { messages: { orderBy: { id: 'desc' }, take, select: { role: true, text: true } } },
  })
  return row?.messages.reverse().map(toChatMessage)
}
export function saveTurn(ownerId: string, id: string | undefined, text: string, reply: string) {
  const turns = {
    create: [
      { role: 'user', text },
      { role: 'assistant', text: reply },
    ],
  }
  return id
    ? orbitDb().conversation.update({
        where: { id, ownerId },
        data: { updatedAt: new Date(), messages: turns },
        select: { id: true },
      })
    : orbitDb().conversation.create({
        data: { ownerId, title: text.slice(0, 80), messages: turns },
        select: { id: true },
      })
}
