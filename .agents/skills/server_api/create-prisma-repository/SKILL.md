---
name: create-prisma-repository
description: Create a typed Prisma repository under server/repository/ — one file per aggregate, typed functions, explicit select, transactions for multi-step writes, pagination, and no HTTP or business logic. Use when the user asks to add a repository, data-access layer, or Prisma query module. Do not use to create an endpoint (use create-api-endpoint) or to change the Prisma schema (use prisma-schema-change).
---

# Create a Prisma Repository

Create one repository that is the only place touching Prisma for an entity. Repositories live in the app layer's `server/repository/` (`layers/app/server/repository/`); this repository is single-layer today, so the equivalent is the root `server/repository/`.

**Prerequisite:** Prisma is **not installed yet** (no `@prisma/client`, no `prisma/` or `schema.prisma`). Until it is, write the repository against the intended schema and mark it as blocked. Schema, transaction, and error-code rules: [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/prisma.md). Repository rules: [server-repository.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-repository.md).

> **Not auto-imported.** Nitro does not auto-import `server/repository/`; consumers must import it explicitly.

## 1. Identify the aggregate or entity

- Pick the entity (`User`, `ChatMessage`); one repository file per aggregate.

## 2. Inspect the schema and existing repositories

- Read `prisma/schema.prisma` for the model, relations, and unique constraints.
- Read existing repositories to mirror naming and conventions.

## 3. Create the file

- `server/repository/<entity>.repository.ts`, e.g. `user.repository.ts`.
- Export a typed object of functions with a stable shape.

## 4. Define typed inputs and outputs

- Type every parameter and return value; derive Prisma input types (`Prisma.UserCreateInput`) from the client.
- No `any`; no non-null assertions to silence the compiler.

## 5. Implement only the required methods

- Add just the functions the endpoints need (`findById`, `findMany`, `create`, `update`, `delete`) — no speculative API.

## 6. Use select to avoid exposing sensitive fields

- List fields explicitly; never return password hashes, tokens, or internal metadata.
- Scope private reads by ownership (`where: { id, ownerId }`).

## 7. Use transactions for multi-step writes

- Wrap writes that must succeed or fail together in `prisma.$transaction`; keep them short.

## 8. Keep HTTP concerns out

- No `H3Event`, `readBody`, cookies, sessions, status codes, or `createError` in a repository.
- No business rules (pricing, permissions, state machines).

## 9. Add tests

- Use the project's existing approach; mock Prisma or use the test DB — never production.
- See [server-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-testing.md).

## 10. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
```

## 11. Report

Summarize the repository API (functions and signatures) and how handlers consume it.

## Repository template

```ts
import type { Prisma } from '@prisma/client'

export const exampleRepository = {
  async findMany(params: {
    ownerId: string
    page?: number
    pageSize?: number
  }) {
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 20

    return prisma.example.findMany({
      where: {
        ownerId: params.ownerId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        createdAt: true,
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: {
        createdAt: 'desc',
      },
    })
  },

  async create(data: Prisma.ExampleCreateInput) {
    return prisma.example.create({
      data,
      select: {
        id: true,
        title: true,
        description: true,
        createdAt: true,
      },
    })
  },
}
```

`prisma` is the singleton from `server/utils/prisma.ts` (see [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/prisma.md)); import it explicitly since `server/repository/` is not auto-imported.

## Checklist

- [ ] One file per aggregate, named `<entity>.repository.ts`.
- [ ] Functions and inputs fully typed; no `any`.
- [ ] Only the required methods implemented; explicit `select`.
- [ ] Private reads scoped by ownership; sensitive fields excluded.
- [ ] Multi-step writes use a short transaction.
- [ ] List queries paginated; sort/filter inputs whitelisted.
- [ ] No HTTP concerns and no business logic.
- [ ] Prisma errors propagate (mapped in the handler).
- [ ] Tests use mocks or the project's test DB.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass.
