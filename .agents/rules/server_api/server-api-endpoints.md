# API Endpoint Rules

API handlers own HTTP concerns only: parsing the request, validating input, enforcing authentication and authorization, calling a repository, shaping the response, and choosing the status code. Everything else lives elsewhere.

Server code sits in the **app layer's** `server/` directory: `layers/app/server/api/`, `layers/app/server/middleware/`, `layers/app/server/repository/`, and `layers/app/server/utils/`. Paths in these rules use that layout. This repository is currently **single-layer** (no `layers/` directory), so until an app layer exists the equivalent location is the root `server/` directory.

## File naming and routing

Nitro routes by file path under `server/api/`. Use RESTful names:

| Method | File | Route |
| --- | --- | --- |
| GET (list) | `resource.get.ts` | `/api/resource` |
| POST (create) | `resource.post.ts` | `/api/resource` |
| GET (one) | `resource/[id].get.ts` | `/api/resource/:id` |
| PATCH (partial update) | `resource/[id].patch.ts` | `/api/resource/:id` |
| PUT (replace) | `resource/[id].put.ts` | `/api/resource/:id` |
| DELETE | `resource/[id].delete.ts` | `/api/resource/:id` |

- One HTTP method per file; a bare `resource.ts` handles every method and is discouraged.
- `kebab-case` multi-word resources: `chat-message.post.ts`.
- Reserve `server/api/auth/` for **authentication only** — `login.post.ts`, `logout.post.ts`, `session.get.ts`, refresh, password reset, OAuth callbacks. Never put business-domain endpoints under `auth/`. See [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/authentication-and-authorization.md).

## defineEventHandler

- Every handler is `export default defineEventHandler(async (event) => { … })`.
- Run business logic in the handler (or a service it calls) — **not** in middleware or repositories.
- Never touch the client-side Nuxt context here; this is server-only code.

```ts
export default defineEventHandler(async (event) => {
  // parse → validate → authorize → call repository → shape response
})
```

## Request parsing

| Source | Read with | Validate with |
| --- | --- | --- |
| Body | `readBody(event)` / `readValidatedBody(event, parse)` | schema in `server/utils/validation.ts` |
| Query | `getQuery(event)` / `getValidatedQuery` | schema |
| Path params | `getRouterParam(event, 'id')` | schema |
| Headers | `getHeader(event, 'name')` | schema when it affects auth/data |

- Treat every value as an untrusted string; coerce and validate before use.
- Prefer `readValidatedBody` / `getValidatedQuery` so parsing and validation happen together.
- See [server-validation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-validation.md).

## Authentication and authorization

- Every protected endpoint authenticates **and** authorizes on the server, per request.
- Never rely on route middleware, UI visibility, or client-side guards for authorization.
- Check ownership by scoping the query to the session user, not by comparing after the fetch.
- See [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/authentication-and-authorization.md).

## Repository access

- **Never run a Prisma query directly in a handler.** Call a typed function from `server/repository/`.
- Repositories are not auto-imported by Nitro — import them explicitly:

```ts
import { exampleRepository } from '~~/layers/app/server/repository/example.repository'
```

- See [server-repository.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-repository.md).

## Response shape and status codes

- Return plain, typed objects (DTOs) with only the fields the client needs. Never return a raw database row.
- Map the repository result to a DTO; strip sensitive fields explicitly.
- Use the correct status code — full table in [error-handling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/error-handling.md):

| Status | When |
| --- | --- |
| `200` | Successful read or update |
| `201` | Successful creation |
| `204` | Successful deletion with no body |
| `400` | Malformed input |
| `401` | Unauthenticated |
| `403` | Authenticated but unauthorized |
| `404` | Missing or invisible resource |
| `409` | Conflict |
| `422` | Semantically invalid input |
| `429` | Rate limited |
| `500` | Unexpected server error |

- Set an explicit status with `setResponseStatus(event, 201)` when returning a body; return `null` for `204`.

## Error handling

- Throw `createError()` for every expected HTTP error; never throw bare strings.
- Let unexpected errors bubble; Nitro maps them to `500`. Never leak the raw error.
- See [error-handling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/error-handling.md).

## Size and extraction thresholds

- Keep each endpoint under **150 lines** where practical.
- Past ~80 lines, look for something to extract:
  - Schema → `server/utils/validation.ts`
  - Query → `server/repository/<entity>.repository.ts`
  - Repeated helper → `server/utils/`
- A handler that fetches from more than two repositories is doing orchestration that belongs in a service module.

## Don't do this

- No Prisma client, `DATABASE_URL`, or secret imported into a handler.
- No business rules in `server/middleware/`.
- No `console.log` of request bodies, tokens, or secrets.
- No generic `try/catch` that swallows the error and returns `200`.

## Checklist

- [ ] File name follows the RESTful convention and lives under `server/api/`.
- [ ] `auth/` is used only for authentication endpoints.
- [ ] Handler uses `defineEventHandler` and stays under 150 lines.
- [ ] Body, query, and params are validated server-side with a schema.
- [ ] Authentication **and** per-record authorization are enforced.
- [ ] Database access goes through a repository, imported explicitly.
- [ ] Response is a typed DTO with no sensitive fields and the correct status code.
- [ ] Expected errors use `createError()`; no internals leak.
