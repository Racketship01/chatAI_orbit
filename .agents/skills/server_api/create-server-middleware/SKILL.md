---
name: create-server-middleware
description: Create Nitro server middleware under server/middleware/ for a cross-cutting request concern — authentication context, request ID, logging, rate limiting, CORS, or security headers — with correct ordering, error propagation, and no database or business logic. Use when the user asks to add server middleware or a global request hook. Do not use for a route-specific check (do it in the handler), or for an API endpoint (use create-api-endpoint).
---

# Create Server Middleware

Create one middleware file for a single cross-cutting request concern. Server middleware lives in the app layer's `server/middleware/` (`layers/app/server/middleware/`); this repository is single-layer today, so the equivalent is the root `server/middleware/`.

**Prerequisite:** Nitro auto-reads `server/middleware/*.ts` and runs each on every request. See [server-middleware.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-middleware.md).

## 1. Identify the concern

| Concern | Notes |
| --- | --- |
| Authentication context | Attach the session user to `event.context` (no per-record authz) |
| Request ID | Assign/propagate `x-request-id` |
| Logging | Log method, path, status, latency, request ID |
| Rate limiting | Return `429` + `Retry-After` |
| CORS | Controlled origins only |
| Security headers | CSP, `nosniff`, `Referrer-Policy` |

## 2. Confirm it is cross-cutting

- The concern must apply to every (or a broad class of) request.
- A check that applies to one route belongs in the handler; a reusable helper belongs in `server/utils/`.
- Business rules (ownership, state transitions) never belong in middleware.

## 3. Create the file

- Place it under `server/middleware/`.
- Prefix with a numeric order when sequence matters: `01.auth.ts`, `02.request-context.ts`, `03.rate-limit.ts`.

## 4. Keep it small and focused

- One concern per file, using `export default defineEventHandler((event) => { … })`.

## 5. Extract reusable logic

- Move anything reusable into `server/utils/` and call it from the middleware.

## 6. Continue the chain or respond deliberately

- Write request-scoped state to `event.context`; never to a module-level variable (it leaks across requests).
- Only terminate the request when that is the middleware's purpose (e.g. rate limiting); otherwise return `undefined`.

## 7. Avoid the database and swallowed errors

- Do not query the database unless genuinely necessary and justified in a comment.
- Never `catch` and silently return; re-throw so Nitro handles the error, or throw `createError()`.

## 8. Add tests

- Cover the normal, error, and skip paths, plus any header/context effect.
- See [server-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-testing.md).

## 9. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
```

## 10. Report

Summarize the concern, the ordering, and the effect on requests.

## Middleware template

```ts
export default defineEventHandler((event) => {
  const requestId = getHeader(event, 'x-request-id') ?? crypto.randomUUID()

  event.context.requestId = requestId

  setHeader(event, 'x-request-id', requestId)
})
```

## Checklist

- [ ] The concern is genuinely cross-cutting.
- [ ] The file is under `server/middleware/` with a numeric prefix when order matters.
- [ ] One concern per file; reusable logic extracted to `server/utils/`.
- [ ] Request-scoped state is written to `event.context`, not a module global.
- [ ] No database access unless justified.
- [ ] No business logic.
- [ ] Errors are re-thrown, never swallowed.
- [ ] No secrets, tokens, or bodies are logged.
- [ ] Tests cover normal, error, and skip paths.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass.
