# Page Authentication and Authorization Rules

Applies to any page whose content depends on who the viewer is. Authentication and authorization are enforced on the server; route middleware is a UX layer that improves the redirect, not the security boundary. `nuxt-auth-utils` is not installed in this repository yet — these rules apply from the moment it is added, consistent with [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).

## Two layers, one source of truth

| Layer | Role | Trust |
| --- | --- | --- |
| Route middleware (`app/middleware/`) | Redirect unauthenticated users, choose the layout, avoid a flash of protected UI | Convenience only — bypassable |
| Server route (`server/api/`) | Verify the session and authorize every record | Security boundary |

- Never treat a client-side route guard as protection. A page hidden in the UI is still reachable by URL.
- Every protected API route re-checks the session, even when the page that calls it was already guarded.

## Route middleware

- Create named middleware in `app/middleware/`, for example `app/middleware/auth.ts`, and attach it with `definePageMeta({ middleware: 'auth' })`.
- Use global middleware (`*.global.ts`) only for app-wide concerns; prefer per-page middleware for access control.
- Redirect rather than return data: `return navigateTo('/login?redirect=' + encodeURIComponent(to.fullPath))`.
- Do not fetch page data inside middleware; fetch it in the page.
- Preserve the intended destination so the user lands where they wanted after signing in.
- Session helpers (`requireUserSession`, `getUserSession`, `setUserSession`) run **only** in server handlers or server middleware — never in page code or any module that ships to the browser.

```ts
// app/middleware/auth.ts
export default defineNuxtRouteMiddleware((to) => {
  // Client-visible hint only; the server still authorizes the request.
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
})
```

## Server-side authorization

- Call `requireUserSession(event)` at the top of every protected handler.
- Authorize per record, not per route: confirm the session user may read or write the specific row before touching it.
- Return `401` for unauthenticated and `403` for authenticated-but-forbidden, each with a safe message.
- Never trust an id, role, or owner value sent from the client; re-derive it from the session.

```ts
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const id = getRouterParam(event, 'id')
  const invoice = await prisma.invoice.findUnique({ where: { id } })
  if (!invoice) throw createError({ statusCode: 404 })
  if (invoice.ownerId !== user.id) throw createError({ statusCode: 403 })
  return toInvoiceDto(invoice)
})
```

## Client state

- Expose only what the UI needs: a display name or avatar is fine; session tokens, unrendered roles, emails, and internal ids are not.
- Never put a full session, a database row, or a permission matrix into `useState` or a global store.
- Treat everything in the client payload as public.

## Edge states

- Unauthenticated: redirect to sign-in, preserving the intended path.
- Authenticated but forbidden: render a clear 403 state with a way back; do not silently redirect home.
- Session expired mid-session: an API `401` should surface a re-authentication prompt, not a broken page.
- Verify the page works on direct URL entry and after a hard refresh, not only via in-app navigation.

## Checklist

- [ ] Protected pages attach middleware via `definePageMeta()`.
- [ ] Every protected API route calls `requireUserSession()` and authorizes the record.
- [ ] No session helper is imported into page or client code.
- [ ] Only non-sensitive user data reaches the client.
- [ ] `401` and `403` are distinguished and handled in the UI.
- [ ] The page works on refresh and on direct URL access.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
