# Security Rules

Nuxt Auth Utils is the intended auth layer. It is **not installed yet** — apply these rules from the moment it is added. Until then, do not ship endpoints that assume an authenticated user.

## Authentication

- Establish identity on the server only. Use `requireUserSession(event)` in a server handler to read the session; it throws `401` when absent.
- Use `getUserSession(event)` only when the handler genuinely supports anonymous access.
- `setUserSession(event, { user })` and `clearUserSession(event)` run **only inside server handlers**. Never call them from `app/` code or from client-side code paths.
- Set `NUXT_SESSION_PASSWORD` (32+ characters) via environment only. A default or committed value makes every session forgeable.
- Keep sessions server-side; send only an opaque, encrypted cookie (`nuxt-session`). Never place roles, tokens, or ids in a client-readable cookie.
- Expire sessions (`maxAge`) and refresh on activity. Clear the session on logout and on password change.

## Passwords

- Hash with `hashPassword()` from `nuxt-auth-utils` (scrypt). Never store, log, or return plaintext.
- Verify with `verifyPassword(hash, plain)` and respond identically for unknown user and wrong password, to avoid account enumeration.
- Never write your own hashing, comparison, or token-signing logic.
- On login success, do not return the hash in any form.

## Authorization

- Authentication proves who the caller is; authorization decides what they may do. Every protected operation needs both.
- Check ownership per record, server-side, before returning or mutating it:

```ts
const session = await requireUserSession(event)
const item = await prisma.item.findFirst({
  where: { id, userId: session.user.id }, // scope the query, don't check after fetching
})
if (!item) throw createError({ statusCode: 404, statusMessage: 'Not found' })
```

- Scope the query by the session user rather than fetching a row and then comparing owners. The scoped version cannot leak existence (IDOR).
- Return `404` rather than `403` when revealing existence would itself leak information.
- Route middleware is a UX guard, not a security boundary. Re-check on the server; API routes are reachable without ever rendering a page.
- For role-gated operations, read the role from the server-side session, never from a request body or query param.

## Input validation

- Validate every external input on the server before use: `readBody`, `getQuery`, `getRouterParam`, `getRequestHeader`, cookies, and uploaded file metadata.
- Use Zod or Valibot and derive types from the schema. Reject unknown fields rather than passing them through.
- Enforce bounds: string length, array length, numeric range, enum membership. Reject extra-large payloads.
- Never interpolate user input into raw SQL. Use Prisma's parameterized queries; `$queryRawUnsafe` requires explicit justification and review.
- Validate on the client too for UX, but never as the only check.

## Mass assignment

- Never spread request bodies into a write. Build the data object explicitly from validated fields.

```ts
// bad: any field in the body can be written, including `role` and `id`
await prisma.user.update({ where: { id }, data: body })

// good: only allowlisted fields
await prisma.user.update({
  where: { id },
  data: { displayName: body.displayName, bio: body.bio },
})
```

- Never allow the client to set `role`, `isAdmin`, `id`, `createdAt`, or any ownership field.

## Secrets

- Never commit `.env`, credentials, `DATABASE_URL`, JWT/session secrets, OAuth client secrets, or API keys. `.gitignore` permits `!.env.example` — document keys there with placeholders only.
- Never log secrets, tokens, session contents, or full request bodies containing credentials.
- Configure secrets through `runtimeConfig` sourced from `process.env`. Anything under `runtimeConfig.public` is visible to the browser — secrets never go there.
- Rotate any secret that has been committed or logged.

## Safe error responses

- Return correct status codes: `400` malformed input, `401` unauthenticated, `403` authenticated but forbidden, `404` missing or not visible to the caller, `409` conflict, `422` semantically invalid, `500` unexpected.
- Never return stack traces, Prisma errors, SQL, file paths, or connection strings.
- Log the detailed error server-side with enough context to debug; return a short generic message to the caller.
- Handle errors explicitly — an unhandled rejection can surface internals through the framework's default error page.

## Transport and platform hardening

- Serve over HTTPS in production; set `secure` and `httpOnly` cookie flags (the defaults for `nuxt-session`).
- Set a restrictive `Content-Security-Policy`, plus `X-Content-Type-Options: nosniff` and a `Referrer-Policy`.
- Rate-limit authentication endpoints and any endpoint that sends messages or costs money.
- Restrict CORS to known origins; do not reflect arbitrary `Origin` headers.
- Keep dependencies patched; run the audit command available in the project when one exists.

## Review checklist

Before finishing any endpoint or feature, confirm:

- Input validated server-side with a schema.
- Session required where the data is private.
- Per-record ownership enforced in the query.
- Only allowlisted fields written.
- Response contains no sensitive fields and no internal errors.
- Secrets read from environment, not hardcoded or committed.
