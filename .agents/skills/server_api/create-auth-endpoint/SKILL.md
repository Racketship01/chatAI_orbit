---
name: create-auth-endpoint
description: Create an authentication endpoint under server/api/auth/ — login, logout, session, refresh, password reset, OAuth callback, or registration — with credential validation, session creation/destruction, safe errors, and rate limiting. Use when the user asks to add or build an authentication, login, logout, session, signup, or OAuth endpoint. Do not use for non-auth domain endpoints (use create-api-endpoint).
---

# Create an Auth Endpoint

Create one authentication endpoint that validates credentials, manages the server-side session, and returns safe errors.

**Prerequisite:** Nuxt Auth Utils is the intended auth layer and is **not installed yet**. Do not ship a handler that assumes an authenticated user until it is added. See [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/authentication-and-authorization.md) and [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).

## 1. Identify the flow

| Flow | File | Notes |
| --- | --- | --- |
| Login | `auth/login.post.ts` | Validate credentials, create session |
| Logout | `auth/logout.post.ts` | Clear session |
| Session | `auth/session.get.ts` | Return the current user (safe fields only) |
| Refresh | `auth/refresh.post.ts` | Rotate/extend the session |
| Password reset | `auth/password-reset.post.ts` | Request + confirm |
| OAuth callback | `auth/<provider>.get.ts` | Verify `state`, exchange code |
| Registration | `auth/register.post.ts` | Validate, hash, create user |

- `server/api/auth/` holds **authentication endpoints only** — never business-domain routes.

## 2. Validate credentials and payloads first

- Validate the payload with a schema before any authentication work.
- Reject malformed or unexpected input with `400`/`422`.

## 3. Use password utilities from server utils

- Hash with the auth library's helper (`hashPassword()`); verify with `verifyPassword()`. Never write your own hashing.
- Keep these helpers in `server/utils/` (e.g. `password.ts`), not inline in the handler.

## 4. Create or destroy the session server-side

- `setUserSession(event, { user })` and `clearUserSession(event)` run **only inside server handlers**.
- Never send roles, tokens, or ids in a client-readable cookie.
- `NUXT_SESSION_PASSWORD` comes from the environment only.

## 5. Apply rate limiting / lockout

- Rate-limit login, registration, and password reset; return `429` with `Retry-After`.
- Add backoff/lockout for repeated failures. See [create-server-middleware](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/server_api/create-server-middleware/SKILL.md).

## 6. Return safe, generic errors

- Use one generic message for invalid credentials ("Invalid email or password."); never reveal which part was wrong.
- `401` for unauthenticated, `403` for authenticated-but-forbidden. See [error-handling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/error-handling.md).

## 7. Never return secrets

- Never return password hashes, refresh tokens, or internal session details.
- Return only the fields the client needs (e.g. id, display name, email).

## 8. Authorize after authentication

- Once authenticated, apply the same per-record authorization rules as any protected endpoint.

## 9. Handle OAuth callbacks carefully

- Validate `state` to prevent CSRF; exchange the code server-side; never trust a client-supplied identity.
- Handle an existing email without leaking account existence.

## 10. Add tests

- Cover success, invalid credentials, unauthenticated access, and validation failures.
- Mock the session helpers; see [server-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-testing.md).

## 11. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
```

## 12. Report

Summarize the flow, the endpoints added, and any follow-up (e.g. adding `nuxt-auth-utils`).

## Checklist

- [ ] The endpoint is an authentication concern and lives under `server/api/auth/`.
- [ ] Credentials and payload are validated before authentication.
- [ ] Password hashing uses `server/utils/` helpers; no custom crypto.
- [ ] `setUserSession` / `clearUserSession` are used only inside the handler.
- [ ] Rate limiting / lockout is applied.
- [ ] Errors are generic; no account enumeration.
- [ ] No hash, token, or session detail is returned.
- [ ] Tests cover success, invalid credentials, unauthenticated access, and validation failures.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass.
