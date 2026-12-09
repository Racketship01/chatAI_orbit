---
name: create-api-endpoint
description: Create or modify a Nitro server API endpoint under server/api/ in this Nuxt 4 app, including file naming, input validation, auth checks, Prisma queries, HTTP status codes, and safe error handling. Use when the user asks to add, change, or fix an HTTP endpoint, server route, or API handler. Do not use for full features spanning UI and database (use create-feature) or for schema-only changes (use prisma-schema-change).
---

# Create an API Endpoint

Nitro routes live in `server/api/`. The path and filename determine the route and method.

**Note:** `server/` does not exist yet in this repository, and neither Prisma nor Nuxt Auth Utils is installed. If they are missing, confirm with the user before adding them; do not silently scaffold dependencies.

## File naming

The filename encodes the HTTP method. Only the listed methods become routes.

| File | Route |
| --- | --- |
| `server/api/items.get.ts` | `GET /api/items` |
| `server/api/items.post.ts` | `POST /api/items` |
| `server/api/items/[id].get.ts` | `GET /api/items/:id` |
| `server/api/items/[id].patch.ts` | `PATCH /api/items/:id` |
| `server/api/items/[id].delete.ts` | `DELETE /api/items/:id` |
| `server/api/items/index.get.ts` | `GET /api/items` (index alternative) |

Rules:

- One method per file. Do not branch on `event.method` inside a handler.
- `[id].get.ts` for dynamic segments; nested folders become nested paths.
- Use `index.*.ts` only when a folder would otherwise be ambiguous.
- Mount the handler on `defineEventHandler(async (event) => { ... })`.
- Server code is never imported by `app/` code. Types may be shared, implementations may not.

Read an existing route first and match its style. None exist yet, so this file defines the convention — keep it consistent once established.

## Handler skeleton

```ts
import { z } from 'zod'

const Query = z.object({
  page: z.coerce.number().int().min(1).default(1),
  take: z.coerce.number().int().min(1).max(100).default(20),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event) // 401 if no session
  const { page, take } = Query.parse(getQuery(event))

  const items = await prisma.item.findMany({
    where: { userId: session.user.id }, // scoped by owner, never filtered afterward
    select: { id: true, title: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * take,
    take,
  })

  return { items, page, take }
})
```

## 1. Read the input

- Body: `await readBody(event)`. Query: `getQuery(event)`. Path: `getRouterParam(event, 'id')`. Headers: `getRequestHeader(event, name)`.
- All of these are untrusted. Validate before use — no exceptions for internal-looking fields.
- Use Zod or Valibot, and derive your types from the schema. Pick the validator already used in the codebase; establish one if this is the first route.
- Use `z.coerce` for query params, which always arrive as strings.
- Enforce bounds on every collection: max page size, max string length, enum membership.
- Reject unknown fields rather than passing them through.
- Validate ids as well: coerce to the expected type and confirm the row belongs to the caller.

## 2. Authenticate and authorize

- Private data: `const session = await requireUserSession(event)`. Throws `401` when absent.
- Optional-auth routes: `getUserSession(event)` and branch.
- Authorize per record, inside the query — scope by `userId` from the session rather than fetching then comparing owners. This prevents IDOR and avoids leaking row existence.
- Return `404` for records the caller may not see; `403` only when existence is not sensitive.
- Never read identity, role, or ownership from the body or query. Only from the session.
- Route middleware does not protect API routes. Enforce here.

## 3. Query with Prisma

- Import the shared client from `server/utils/prisma.ts`. Never construct a new client per request.
- `select` only what the response needs. Never return full models containing hashes or tokens.
- Use `findUnique` for unique keys, `findFirst` when scoped by non-unique fields.
- Paginate lists with `take` + `skip` or a cursor. Never return an unbounded result set.
- Use `prisma.$transaction` for multi-step writes that must succeed or fail together.
- Avoid N+1: use `include` rather than querying inside a loop.

## 4. Status codes

| Situation | Code |
| --- | --- |
| Successful read | `200` |
| Created | `201` |
| Successful delete with no body | `204` |
| Malformed input or failed validation | `400` |
| Missing or invalid session | `401` |
| Authenticated but not permitted, existence not sensitive | `403` |
| Missing, or not visible to this caller | `404` |
| Method not allowed | `405` |
| Unique constraint conflict | `409` |
| Semantically invalid (valid shape, invalid state) | `422` |
| Unexpected failure | `500` |

Return `201` for creates, and either the created resource or a `Location` reference — be consistent across routes.

## 5. Error handling

```ts
try {
  return await prisma.item.create({ data, select: { id: true } })
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    throw createError({ statusCode: 409, statusMessage: 'Resource already exists' })
  }
  console.error('items.create failed', error)
  throw createError({ statusCode: 500, statusMessage: 'Internal server error' })
}
```

- `throw createError({ statusCode, statusMessage })` with a short, safe message.
- Log the real error server-side with context; return nothing internal.
- Never return stack traces, Prisma messages, SQL, or connection strings.
- Validation failures should produce `400` with a message that identifies the field, not the schema internals.
- Do not swallow errors silently — an empty `catch` hides bugs and can return a misleading `200`.

## 6. Example contract

Request:

```http
POST /api/items
Content-Type: application/json
Cookie: nuxt-session=...

{ "title": "First item" }
```

Success — `201`:

```json
{ "id": "clx1a2b3c", "title": "First item", "createdAt": "2026-11-12T08:00:00.000Z" }
```

Unauthenticated — `401`:

```json
{ "statusCode": 401, "statusMessage": "Unauthorized" }
```

Invalid input — `400`:

```json
{ "statusCode": 400, "statusMessage": "title must be at least 1 character" }
```

## 7. Verify

- Confirm the filename method matches the intended verb.
- Confirm the route resolves at the expected path.
- Exercise the happy path, an unauthenticated call, another user's record, and invalid input.
- Run the scripts that exist in `package.json` — today `pnpm build` only.
- Update [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md) if you added a script or dependency.

## Checklist

- [ ] Filename encodes path and method.
- [ ] Input validated with a schema; types derived from it.
- [ ] Session required where the data is private.
- [ ] Authorization enforced in the query, scoped by owner.
- [ ] `select` limited to needed, non-sensitive fields.
- [ ] Correct status codes for each outcome.
- [ ] Errors translated, logged server-side, and safe to return.
- [ ] Lists paginated.
