import { sendRedirect } from 'nuxt/server'
import { accounts } from '../../repository/accounts'

export default defineOAuthGoogleEventHandler({
  config: { scope: ['openid', 'email', 'profile'] },
  async onSuccess(event, { user }) {
    if (!user.email_verified || typeof user.email !== 'string' || typeof user.sub !== 'string') {
      throw createError({ statusCode: 401, statusMessage: 'Unable to sign in' })
    }
    const account = await accounts.google(user.sub, user.email)
    await replaceUserSession(event, {
      user: { email: account.email, displayName: user.name?.trim() || undefined },
      secure: { owner: account.id },
    })
    return sendRedirect(event, '/')
  },
  onError(event) {
    return sendRedirect(event, '/sign-in?failed=1')
  },
})
