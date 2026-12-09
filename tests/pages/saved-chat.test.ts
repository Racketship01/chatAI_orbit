import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { ref } from 'vue'
import { expect, it, vi } from 'vitest'
import DefaultLayout from '../../app/layouts/default.vue'

mockNuxtImport('useUserSession', () => () => ({
  user: ref({ email: 'test@example.com' }),
  session: ref({ id: 'session', user: { email: 'test@example.com' } }),
  loggedIn: ref(true),
}))

it('loads saved messages only when selected and reuses them on reopen', async () => {
  const id = '0d6b9fdb-7011-4d6a-96eb-237bfd54b409'
  registerEndpoint('/api/chats', () => [{ id, title: 'Saved conversation' }])
  const load = vi.fn(() => [{ role: 'assistant', text: 'Saved answer' }])
  registerEndpoint(`/api/chats/${id}`, load)
  const page = await mountSuspended(DefaultLayout)
  try {
    const open = () => page.get('nav button[aria-current], nav button:first-of-type').trigger('click')
    await expect.poll(() => page.get('nav').text()).toContain('Saved conversation')
    expect(load).not.toHaveBeenCalled()
    await open()
    await expect.poll(() => page.get('[role="log"]').text()).toContain('Saved answer')
    const newChat = page.findAll('button').find(button => button.text() === 'New chat')
    if (!newChat) throw new Error('Missing New chat button')
    await newChat.trigger('click')
    expect(page.find('[role="log"]').exists()).toBe(false)
    await open()
    expect(page.get('[role="log"]').text()).toContain('Saved answer')
    expect(load).toHaveBeenCalledTimes(1)
  } finally {
    page.unmount()
  }
})

it('recovers the selected transcript and enables composing after a disconnected load', async () => {
  const other = { id: '60f8dada-e582-428d-b910-d89f181169ab', title: 'Weekend plans' }
  const selected = { id: '20d9ec90-3501-4cce-be0d-94ed9866d6f3', title: 'Launch checklist' }
  registerEndpoint('/api/chats', () => [other, selected])
  const loadOther = vi.fn(() => [{ role: 'assistant', text: 'Visit the museum' }])
  registerEndpoint(`/api/chats/${other.id}`, loadOther)
  const connection = Promise.withResolvers<ReadableStreamDefaultController<Uint8Array>>()
  const loadSelected = vi.fn((): Response | { role: string; text: string }[] => [
    { role: 'assistant', text: 'Check the release notes' },
  ]).mockImplementationOnce(() => new Response(new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('[{"role":"assistant","text":"'))
      connection.resolve(controller)
    },
  }), { headers: { 'Content-Type': 'application/json' } }))
  registerEndpoint(`/api/chats/${selected.id}`, loadSelected)

  const page = await mountSuspended(DefaultLayout)
  try {
    await expect.poll(() => page.get('nav').text()).toContain(selected.title)
    const open = page.findAll('nav button').find(button => button.text() === selected.title)
    if (!open) throw new Error('Missing saved chat')
    await open.trigger('click')
    const controller = await connection.promise
    expect(page.get('[role="status"]').text()).toContain('Loading messages')
    expect(page.find('textarea').exists()).toBe(false)
    controller.error(new Error('Connection lost'))

    const log = page.get('[role="log"]')
    await expect.poll(() => log.text()).toContain('This conversation could not be loaded.')
    expect(page.find('textarea').exists()).toBe(false)
    expect(loadSelected).toHaveBeenCalledTimes(1)
    const retry = log.get('button')
    expect(retry.text()).toBe('Retry loading messages')
    await retry.trigger('click')

    await expect.poll(() => log.text()).toContain('Check the release notes')
    expect(page.get('nav [aria-current="true"]').text()).toBe(selected.title)
    expect(loadSelected).toHaveBeenCalledTimes(2)
    expect(loadOther).not.toHaveBeenCalled()
    expect(log.find('[role="alert"]').exists()).toBe(false)
    const box = page.get('textarea')
    expect(box.element.disabled).toBe(false)
    await box.setValue('Ready for launch?')
    expect(page.get('[aria-label="Send message"]').attributes('disabled')).toBeUndefined()
  } finally {
    page.unmount()
  }
})
