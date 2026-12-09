---
name: create-authenticated-page
description: Create a page that requires authentication or authorization — route middleware attached via definePageMeta, redirect for unauthenticated users that preserves the intended path, a clear forbidden state, and server-side authorization on every protected request. Use when the user asks for a page behind login, a members-only or role-restricted page, or a protected route. Do not use for a public page (use create-nuxt-page), for the sign-in or register form itself (use create-form-page), or for the auth backend setup.
---

# Create an Authenticated Page

Create one page whose content depends on who is viewing it. Route middleware improves the redirect; the server remains the security boundary.

**Prerequisite:** `nuxt-auth-utils` is **not** installed in this repository yet, and `app/middleware/` does not exist. If the page must be genuinely protected, stop and confirm with the user before adding the auth dependency; until then, deliver the page with the middleware contract clearly marked as pending. See [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/authentication-and-authorization.md).

## 1. Identify the requirement

Write down and confirm before coding:

| Item | Detail |
| --- | --- |
| Auth state | Unauthenticated redirects, or shown a limited view |
| Roles / permissions | Which role or permission gates the page, if any |
| Redirect target | The sign-in route, e.g. `/login` |
| Forbidden behaviour | Redirect home, or render a 403 state |
| Data scope | Which records the user may see |

## 2. Create or reuse route middleware

- Put named middleware in `app/middleware/`, e.g. `app/middleware/auth.ts`, and attach it per page with `definePageMeta`.
- Redirect rather than return data, and preserve the intended destination.

```ts
// app/middleware/auth.ts
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
})
```

- Use global middleware (`*.global.ts`) only for app-wide concerns.

## 3. Attach the middleware to the page

```vue
<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

const { data, status, error } = await useFetch<{ invoices: Invoice[] }>('/api/invoices', {
  key: 'invoices-list',
})
</script>
```

## 4. Redirect unauthenticated users

- Send the user to the sign-in route with the intended path in a `redirect` query param.
- After sign-in, navigate back to that path with `navigateTo(redirect, { replace: true })`.

## 5. Show a clear forbidden state

- When the user is authenticated but lacks the permission, render a 403 state with a way back — do not silently redirect home.
- Use a labelled `UAlert` or an empty state component with an action.

## 6. Validate authorization on the server

- Call `requireUserSession(event)` at the top of every protected handler and authorize the specific record.

```ts
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const invoices = await prisma.invoice.findMany({ where: { ownerId: user.id } })
  return invoices.map(toInvoiceDto)
})
```

- Scope every query to the session user; never trust a user id from the client.

## 7. Keep sensitive data out of client state

- Expose only what the UI renders (a display name or avatar); never session tokens, unrendered roles, or internal ids.
- Treat the client payload as public. See [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).

## 8. Verify the real-world paths

- The page must work on **direct URL entry** and after a **hard refresh**, not only via in-app navigation.
- An expired session must surface a re-authentication prompt, not a broken page.

## 9. Test the branches

- In `tests/pages/`, mock `useUserSession` and assert: unauthenticated redirects to the sign-in route with the `redirect` param, authorized renders the content, and forbidden renders the 403 state. See [testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/testing.md).

## 10. Verify and report

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`. Report the middleware created, the redirect contract, the server checks added, and any auth dependency still to be installed.

## Checklist

- [ ] The auth requirement and roles are written down before coding.
- [ ] Page middleware is attached via `definePageMeta()`.
- [ ] Unauthenticated users are redirected with the intended path preserved.
- [ ] A forbidden state is rendered, not a silent redirect.
- [ ] Every protected handler calls `requireUserSession()` and scopes the query to the user.
- [ ] No sensitive session data reaches the client.
- [ ] The page works on direct URL access and after refresh.
- [ ] Redirect and forbidden branches are tested.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
