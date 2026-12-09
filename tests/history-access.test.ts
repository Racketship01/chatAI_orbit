// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => vi.unstubAllGlobals())

it('rejects a guest before querying saved conversations', async () => {
  vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
  vi.stubGlobal('setHeader', vi.fn())
  const denied = Object.assign(new Error('Unauthorized'), { statusCode: 401 })
  vi.stubGlobal('requireUserSession', vi.fn().mockRejectedValue(denied))
  const database = vi.fn()
  vi.stubGlobal('orbitDb', database)
  const { default: history } = await import('../layers/chat/server/api/chats.get')
  await expect(history({} as Parameters<typeof history>[0])).rejects.toBe(denied)
  expect(database).not.toHaveBeenCalled()
  const { default: detail } = await import('../layers/chat/server/api/chats/[id].get')
  await expect(detail({} as Parameters<typeof detail>[0])).rejects.toBe(denied)
  expect(database).not.toHaveBeenCalled()
})

it('lists titles without transcripts and loads only the requested message window', async () => {
  const findMany = vi.fn().mockResolvedValue([])
  const findFirst = vi.fn().mockImplementation(() => ({
    messages: [{ role: 'assistant', text: 'Reply' }, { role: 'user', text: 'Question' }],
  }))
  vi.stubGlobal('orbitDb', () => ({ conversation: { findMany, findFirst } }))
  const { recentChats, recentMessages } = await import('../layers/chat/server/repository/conversations')
  await recentChats('owner')
  expect(findMany).toHaveBeenCalledWith({
    where: { ownerId: 'owner' }, orderBy: { updatedAt: 'desc' }, take: 50, select: { id: true, title: true },
  })
  for (const take of [8, 24] as const) {
    expect(await recentMessages('chat', 'owner', take)).toEqual([
      { role: 'user', text: 'Question' }, { role: 'assistant', text: 'Reply' },
    ])
    expect(findFirst).toHaveBeenLastCalledWith({
      where: { id: 'chat', ownerId: 'owner' },
      select: { messages: { orderBy: { id: 'desc' }, take, select: { role: true, text: true } } },
    })
  }
})

it('validates transcript IDs and returns only messages belonging to the session owner', async () => {
  vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
  vi.stubGlobal('setHeader', vi.fn())
  vi.stubGlobal('createError', (options: object) => Object.assign(new Error(), options))
  vi.stubGlobal('requireUserSession', async () => ({ secure: { owner: 'owner' } }))
  const param = vi.fn().mockReturnValue('invalid')
  vi.stubGlobal('getRouterParam', param)
  const findFirst = vi.fn().mockResolvedValue(null)
  vi.stubGlobal('orbitDb', () => ({ conversation: { findFirst } }))
  const { default: detail } = await import('../layers/chat/server/api/chats/[id].get')
  const event = {} as Parameters<typeof detail>[0]
  await expect(detail(event)).rejects.toMatchObject({ statusCode: 422 })
  expect(findFirst).not.toHaveBeenCalled()
  const id = '0d6b9fdb-7011-4d6a-96eb-237bfd54b409'
  param.mockReturnValue(id)
  await expect(detail(event)).rejects.toMatchObject({ statusCode: 404 })
  expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id, ownerId: 'owner' } }))
  findFirst.mockResolvedValue({ messages: [{ role: 'assistant', text: 'Saved reply' }] })
  await expect(detail(event)).resolves.toEqual([{ role: 'assistant', text: 'Saved reply' }])
})
