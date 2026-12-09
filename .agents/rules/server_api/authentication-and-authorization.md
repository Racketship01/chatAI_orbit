# Authentication and Authorization Rules

Authentication proves who the caller is; authorization decides what they may do. Both happen on the **server**, on every protected request. Nuxt Auth Utils is the intended auth layer — it is **not installed yet**; apply these rules from the moment it is added.

## Authentication endpoint boundaries

- `server/api/auth/` holds **authentication endpoints only**: `login.post.ts`, `logout.post.ts`, `session.get.ts`, refresh, password reset, and OAuth callbacks.
- Never place business-domain endpoints under `auth/`.
- See [server-api-endpoints.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-api-endpoints.md) for naming.

## Sessions

- Create a session with `setUserSession(event, { user })` **only inside a server handler**. Never call it from `app/` or client code.
- Destroy it with `clearUserSession(event)` on logout and on password change.
- Read the session with `requireUserSession(event)` when a user is required (it throws `401`), or `getUserSession(event)` when anonymous access is genuinely supported.
- Set `NUXT_SESSION_PASSWORD` (32+ chars) from the environment only; never commit it.
- Send only the encrypted `nuxt-session` cookie; never place roles, tokens, or ids in a client-readable cookie.

## Password hashing

- Hash with the auth library's helper (e.g. `hashPassword()` / scrypt). Never store, log, or return plaintext.
- Verify with the library's `verifyPassword(hash, plain)`; never write your own hashing or comparison.
- Respond identically for "unknown user" and "wrong password" to prevent account enumeration.
- Never return a hash in any response. Full rules: [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).

## OAuth callbacks

- Validate `state` to prevent CSRF; verify the provider's code exchange server-side.
- Create the session on the server after a successful exchange; never trust a client-supplied identity.
- Map provider accounts to local users deliberately, and handle the "email already exists" case without leaking account existence.

## Protected endpoints

- Every protected endpoint requires a valid session **and** an authorization check.
- Route middleware only hides UI and is bypassable — API routes are reachable without rendering a page.
- Never rely on client-side route guards or UI visibility for authorization.

## Roles and permissions

- Read the role/permission from the **server-side session**, never from a request body, query, or header.
- Gate privileged operations on the server; return `403` when the caller is authenticated but not permitted.
- Keep role checks centralized in a small helper in `server/utils/` rather than re-implementing them per endpoint.

## Server-side authorization

- Authorize **per record**, server-side, by scoping the query to the caller:

```ts
const session = await requireUserSession(event)
const item = await itemRepository.findOwnedById(itemId, session.user.id)
if (!item) throw createError({ statusCode: 404 })
```

- Return `404` rather than `403` when revealing existence would itself leak information.

## Safe authentication errors

- Use generic messages for authentication failures ("Invalid email or password.") — never reveal which part was wrong.
- Use correct codes: `401` unauthenticated, `403` authenticated but forbidden. See [error-handling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/error-handling.md).
- Never return password hashes, refresh tokens, or internal session details.

## Rate limiting

- Rate-limit login, registration, and password-reset endpoints; return `429` with `Retry-After`.
- Add lockout/backoff for repeated failures; see [server-middleware.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-middleware.md).

## Checklist

- [ ] `auth/` contains authentication endpoints only.
- [ ] `setUserSession` / `clearUserSession` are called only inside server handlers.
- [ ] Passwords are hashed with the library helper; hashes never leave the server.
- [ ] Authentication errors are generic; no account enumeration.
- [ ] Every protected endpoint enforces authentication **and** per-record authorization.
- [ ] Roles come from the server-side session, never from the request.
- [ ] Auth endpoints are rate-limited.
- [ ] No hash, token, or session detail appears in a response.
