import type { ChatWorkspace } from '../../shared/types/workspace'

function emptyWorkspace(): ChatWorkspace {
  return { chats: [], activeId: null, draft: '', busy: false, preview: '', error: '' }
}

export function useOrbitChatState() {
  const workspace = useState('orbit:chat:workspace', emptyWorkspace)
  const { session } = useUserSession()
  const identity = computed(() => (session.value?.user ? session.value.id : null) ?? null)
  const owner = useState<string | null>('orbit:chat:owner', () => identity.value)
  watch(identity, (next) => {
    if (owner.value !== next) {
      workspace.value = emptyWorkspace()
      owner.value = next
    }
  }, { immediate: true, flush: 'sync' })
  return workspace
}
