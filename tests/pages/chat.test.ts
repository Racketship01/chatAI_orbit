import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DefaultLayout from '../../app/layouts/default.vue'
import ChatPage from '../../app/pages/index.vue'

describe('chat workspace', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the draft after a stream interruption and reopens only completed turns', async () => {
    const dataLayer: unknown[] = []
    vi.stubGlobal('dataLayer', dataLayer)
    const partialReply = 'Here are the first words'
    const followUp = 'An unfinished follow-up'
    let requestCount = 0
    let disconnect = () => {}
    let finish = () => {}
    registerEndpoint('/api/reply', {
      method: 'POST',
      handler: () => new Response(new ReadableStream({
        start(controller) {
          const encode = (value: object) => new TextEncoder().encode(JSON.stringify(value) + '\n')
          if (++requestCount === 2) {
            controller.enqueue(encode({ delta: partialReply }))
            disconnect = () => controller.error(new Error('Connection lost'))
            return
          }
          controller.enqueue(encode({ delta: 'A mock' }))
          finish = () => {
            controller.enqueue(encode({ delta: ' provider reply' }))
            controller.enqueue(encode({ conversation: null }))
            controller.close()
          }
        },
      }), { headers: { 'Content-Type': 'application/x-ndjson' } }),
    })
    const page = await mountSuspended(DefaultLayout, { slots: { default: ChatPage } })
    expect(page.get('main footer').text()).toContain('Guest chats reset on refresh.')
    const button = (label: string, workspace = page) => {
      const match = workspace.findAll('button').find((node) => node.text().includes(label))
      if (!match) throw new Error(`Missing button: ${label}`)
      return match
    }
    expect(page.get('[aria-label="Send message"]').attributes('disabled')).toBeDefined()
    await button('Brainstorm').trigger('click')
    await page.get('form').trigger('submit')
    await flushPromises()
    await expect.poll(() => page.find('[role="log"]').text()).toContain('A mock')
    expect(dataLayer).toEqual([])
    finish()
    await expect.poll(() => page.find('[role="log"]').text()).toContain('A mock provider reply')
    expect(dataLayer).toStrictEqual([{ event: 'chat_reply_completed' }])
    await button('New chat').trigger('click')
    expect(page.find('[role="log"]').exists()).toBe(false)
    await button('Brainstorm three ideas').trigger('click')
    const transcript = () => page.get('[role="log"]').findAll('article').map(node => node.text())
    const completedTurn = transcript()
    expect(completedTurn).toHaveLength(2)
    await page.get('textarea').setValue(followUp)
    await page.get('form').trigger('submit')
    await expect.poll(() => page.get('[role="log"]').text()).toContain(partialReply)
    disconnect()
    await expect.poll(() => page.find('[role="alert"]').text()).toContain('Your draft has been kept')
    expect(dataLayer).toStrictEqual([{ event: 'chat_reply_completed' }])
    expect(page.get('textarea').element.value).toBe(followUp)
    expect(page.get('[role="log"]').text()).not.toContain(partialReply)
    page.unmount()
    const reopened = await mountSuspended(DefaultLayout, { slots: { default: ChatPage } })
    expect(reopened.get('[role="log"]').findAll('article')).toHaveLength(2)
    expect(reopened.get('textarea').element.value).toBe(followUp)
    await button('New chat', reopened).trigger('click')
    expect(reopened.find('[role="log"]').exists()).toBe(false)
    await button('Brainstorm three ideas', reopened).trigger('click')
    expect(reopened.get('[role="log"]').findAll('article').map(node => node.text())).toEqual(completedTurn)
    expect(reopened.get('[role="log"]').text()).not.toContain(partialReply)
    reopened.unmount()
  })
})
