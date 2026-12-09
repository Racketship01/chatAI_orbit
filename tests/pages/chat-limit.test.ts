import { mockNuxtImport, mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { computed, ref } from 'vue'
import { expect, it } from 'vitest'
import DefaultLayout from '../../app/layouts/default.vue'

const signedIn = ref(false)
mockNuxtImport('useUserSession', () => () => ({
  loggedIn: signedIn,
  user: computed(() => signedIn.value ? { email: 'test@example.com' } : null),
  session: computed(() => signedIn.value ? { id: 'test', user: { email: 'test@example.com' } } : null),
}))

it.each([false, true])('shows the daily limit dialog only for 429 (signed in: %s)', async (authenticated) => {
  signedIn.value = authenticated
  let status = 429
  registerEndpoint('/api/chats', () => [])
  registerEndpoint('/api/reply', { method: 'POST', handler: () => new Response(null, { status }) })
  const page = await mountSuspended(DefaultLayout, { attachTo: document.body })
  const dialog = () => document.querySelector('[role="dialog"]')
  try {
    await page.get('textarea').setValue('My next question')
    await page.get('form').trigger('submit')
    await expect.poll(() => dialog()?.textContent).toContain('Daily chat limit reached')
    const message = page.get('textarea').element
    message.setSelectionRange(0, 2)
    const dismiss = Array.from(dialog()?.querySelectorAll('button') ?? []).find(b => b.textContent?.includes('Got it'))
    expect(dismiss).toBeDefined()
    dismiss?.click()
    await expect.poll(dialog).toBeNull()
    await expect.poll(() => document.activeElement === message).toBe(true)
    expect(message.value).toBe('My next question')
    expect([message.selectionStart, message.selectionEnd]).toEqual([message.value.length, message.value.length])

    status = 500
    await page.get('form').trigger('submit')
    await expect.poll(() => page.find('[role="alert"]').text()).toContain('Live reply unavailable')
    expect(dialog()).toBeNull()
  } finally {
    page.unmount()
  }
})
