import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { computed, ref } from 'vue'
import { expect, it } from 'vitest'
import ChatSidebar from '../layers/base/app/components/ChatSidebar.vue'

const user = ref<{ email: string; displayName?: string } | null>(null)
mockNuxtImport('useOrbitAuthState', () => () => ({
  user,
  loggedIn: computed(() => Boolean(user.value)),
  state: ref({ pending: null, failed: null }),
}))

it('shows the session name, email prefix, or guest label in the sidebar', async () => {
  const sidebar = await mountSuspended(ChatSidebar, { props: { chats: [], activeId: null } })
  for (const [sessionUser, label] of [
    [{ email: 'alex@gmail.com', displayName: 'Alex Morgan' }, 'Alex Morgan Workspace'],
    [{ email: 'alex@gmail.com' }, 'Alex Workspace'],
    [null, 'Guest Workspace'],
  ] as const) {
    user.value = sessionUser
    await sidebar.vm.$nextTick()
    expect(sidebar.get('p[title]').text()).toBe(label)
    expect(sidebar.text()).not.toContain('@gmail.com')
  }
  sidebar.unmount()
})
