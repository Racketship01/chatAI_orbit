# Server Repository Rules

A repository is the **only** place that talks to Prisma. It exposes typed functions that query and persist data, and it knows nothing about HTTP, requests, sessions, cookies, or response formatting.

Repositories live in the app layer's `server/repository/` (`layers/app/server/repository/`). This repository is currently single-layer, so until an app layer exists the equivalent is the root `server/repository/`.

> **Not auto-imported.** Nitro auto-imports `server/api/`, `server/middleware/`, `server/utils/`, and `server/plugins/` — **not** `server/repository/`. Import repositories explicitly, or add the directory to `nitro.imports` in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts).

## Naming and organization

- One repository file per aggregate or domain entity: `user.repository.ts`, `chat-message.repository.ts`.
- Export a typed object (or namespace of functions) with a stable shape:

```ts
export const userRepository = {
  async findById(id: string) { /* … */ },
  async create(data: Prisma.UserCreateInput) { /* … */ },
}
```

- `repository/index.ts` re-exports the public repository API **only** when consumers benefit from a single import path. Do not create it for its own sake.
- Repositories are server-only. Never import one from `app/` code.

## Typed function signatures

- Type every parameter and return value. Define explicit input types rather than accepting a loose object.
- Derive Prisma-specific input types from the generated client: `Prisma.UserCreateInput`, `Prisma.UserWhereInput`.
- No `any`; no non-null assertions to silence the compiler.

## Prisma query conventions

- Use `findUnique` for primary-key/unique lookups; `findFirst` only where no unique constraint exists.
- Use `select` to return only the fields the caller needs. Never return a whole row from a table that holds secrets.
- Scope every read by ownership where the data is private (`where: { id, userId }`).
- Avoid N+1: use `include`/`select` with relations instead of looping queries.
- Full schema, migration, transaction, and error-code rules already live in [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/prisma.md) — follow it; do not restate it.

## Transactions

- Use `prisma.$transaction` when multiple writes must succeed or fail together.
- Use the interactive form for dependent writes and the array form for independent writes.
- Keep transactions short — no external HTTP calls or heavy computation inside.
- Never swallow an error inside a transaction; let it throw so the rollback happens.

## Pagination, filtering, and sorting

- Paginate list queries with `skip`/`take` (offset) or `cursor` (keyset). Never return an unbounded table.
- Validate and clamp pagination input (`page >= 1`, `pageSize <= max`) **before** the repository is called; the repository may still apply safe defaults:

```ts
async findMany(params: { ownerId: string; page?: number; pageSize?: number }) {
  const page = params.page ?? 1
  const pageSize = params.pageSize ?? 20
  // …
}
```

- Whitelist sortable fields — never pass a client-provided string straight into `orderBy`.

## Field selection and sensitive data

- Never select password hashes, tokens, session data, or internal metadata unless the caller genuinely needs them, and never for a response.
- Explicitly list fields in `select` (or map to a DTO) rather than relying on the default full-row return.
- The repository returns domain data; the **handler** shapes the HTTP DTO. A repository must not build a response.

## Error mapping boundaries

- Let Prisma errors propagate. **Do not** convert them to HTTP errors inside the repository — that is an HTTP concern.
- The handler (or a small translation helper in `server/utils/`) maps known Prisma codes (`P2002` → `409`, `P2025` → `404`, `P2003` → `400`) to `createError()`. See [error-handling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/error-handling.md) and [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/prisma.md).

## Don't do this

- No `H3Event`, `readBody`, cookies, or sessions in a repository — those are HTTP concerns.
- No business rules (pricing, permissions, state machines) in a repository.
- No response formatting, status codes, or `createError` in a repository.

## Checklist

- [ ] One file per aggregate, named `<entity>.repository.ts`.
- [ ] Functions and inputs are fully typed; no `any`.
- [ ] Queries use `select` and exclude sensitive fields.
- [ ] Private reads are scoped by ownership.
- [ ] Multi-step writes use a transaction; transactions stay short.
- [ ] List queries are paginated; sort/filter inputs are whitelisted.
- [ ] No HTTP (event, body, cookies, sessions) and no business logic.
- [ ] Prisma errors propagate; HTTP mapping happens in the handler.
