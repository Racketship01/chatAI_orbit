type AuthAction = 'sign-in' | 'sign-out'

interface AuthUiState {
  pending: AuthAction | null
  failed: AuthAction | null
}

export function useOrbitAuthState() {
  const { loggedIn, user, clear } = useUserSession()
  const state = useState<AuthUiState>('orbit:auth:ui', () => ({ pending: null, failed: null }))

  async function run(action: AuthAction, request: () => Promise<unknown>) {
    if (state.value.pending) return false
    state.value = { pending: action, failed: null }
    try {
      await request()
      return true
    } catch {
      state.value.failed = action
      return false
    } finally {
      state.value.pending = null
    }
  }

  function signIn(mode: 'login' | 'register', email: string, password: string) {
    return run('sign-in', () =>
      $fetch('/api/auth/password', { method: 'POST', body: { mode, email, password } }),
    )
  }

  return {
    loggedIn,
    user,
    state: readonly(state),
    signIn,
    signOut: () => run('sign-out', clear),
    clearError: () => { state.value.failed = null },
  }
}
