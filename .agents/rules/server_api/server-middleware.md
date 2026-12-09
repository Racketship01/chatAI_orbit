# Server Middleware Rules

Nitro reads `server/middleware/*.ts` and runs each file on **every** request. Middleware owns **cross-cutting request concerns** only: authentication context, request IDs, logging, rate limiting, CORS, and security headers. It is not the place for domain logic.

Server code lives in the app layer's `server/` directory (`layers/app/server/middleware/`). This repository is currently single-layer, so until an app layer exists the equivalent is the root `server/middleware/`.

## When to use middleware

Use it only for a concern that applies to **every** (or a broad class of) request:

- Attaching an authenticated user to `event.context`.
- Assigning/propagating a request ID for tracing.
- Structured request logging.
- Rate limiting and abuse protection.
- CORS and security headers.

Do **not** use middleware for:

- A check that applies to one route — do it in the handler.
- Domain or business rules (ownership checks, state transitions, pricing).
- Response shaping.

## Ordering and naming

- Prefix filenames with a numeric order when sequence matters: `01.auth.ts`, `02.request-context.ts`, `03.rate-limit.ts`.
- Nitro runs middleware in filename order; without a prefix the order is lexical and easy to break.
- Keep each file single-purpose; one concern per file.

## Authentication context extraction

- Extract the session and attach it to the request context; do **not** authorize per record here.

```ts
export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  event.context.user = session?.user ?? null
})
```

- Per-record authorization stays in the handler — see [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/authentication-and-authorization.md).

## Request context, IDs, and headers

```ts
export default defineEventHandler((event) => {
  const requestId = getHeader(event, 'x-request-id') ?? crypto.randomUUID()

  event.context.requestId = requestId

  setHeader(event, 'x-request-id', requestId)
})
```

- Preserve context by writing to `event.context`, never to a module-level variable (that leaks between requests).
- Set response headers with `setHeader`; never send the response body from middleware unless you are terminating the request deliberately.

## Logging

- Log method, path, status, latency, and the request ID — never bodies, tokens, cookies, or secrets.
- Use the request ID to correlate log lines across middleware and handlers.

## Rate limiting

- Rate-limit by a stable key (IP, user id, or route+IP) and return `429` with a `Retry-After` header when exceeded.
- Always rate-limit authentication endpoints — see [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/authentication-and-authorization.md).

## Error propagation

- Do not swallow errors. Let them bubble to Nitro's error handling, or throw `createError()` for a controlled response.
- Never `catch` and silently `return` — that hides failures.
- If you must catch (e.g. to add a header), re-throw the original error.

## Database and business logic

- **Do not query the database in middleware** unless it is genuinely necessary and justified in a comment. It runs on every request and is a common performance trap.
- **Do not put business rules in middleware.** Ownership, permissions beyond coarse gating, and state rules belong in handlers/services.

## Checklist

- [ ] The concern is genuinely cross-cutting; otherwise it belongs in a handler.
- [ ] The file is under `server/middleware/` with a numeric prefix when order matters.
- [ ] The request chain is preserved (context written, not a module global).
- [ ] No database access, unless justified in a comment.
- [ ] No business logic.
- [ ] Errors are re-thrown, never swallowed.
- [ ] No secrets, tokens, or bodies are logged.
- [ ] Rate limiting returns `429` with `Retry-After`.
