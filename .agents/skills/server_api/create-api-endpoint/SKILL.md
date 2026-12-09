---
name: create-api-endpoint
description: Create a Nitro API endpoint under server/api/ following the project's server architecture — RESTful file naming, request validation, authentication and per-record authorization, a repository call, a safe DTO, and the correct HTTP status code. Use when the user asks to add, build, or create an API endpoint, route, or REST handler. Do not use for authentication flows (use create-auth-endpoint), for server middleware (use create-server-middleware), or for a standalone Prisma repository (use create-prisma-repository).
---

# Create an API Endpoint

Create one endpoint that owns HTTP concerns only and delegates data access to a repository. Server code lives in the app layer's `server/` directory (`layers/app/server/api/`); this repository is currently single-layer, so until an app layer exists use the root `server/api/`.

**Prerequisite:** Prisma is **not installed yet** (no `@prisma/client`, no `prisma/`). Repositories are placeholders until it is. A validation library is **not installed** either — prefer **Zod** once added. See [server-api-endpoints.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-api-endpoints.md).

## 1. Identify the contract

Write these down before coding:

| Input | Detail |
| --- | --- |
| Resource | e.g. `example`, `chat-message` |
| HTTP method | GET / POST / PUT / PATCH / DELETE |
| Route path | e.g. `/api/examples/:id` |
| Request payload | Body fields and types |
| Query params | Filters, pagination |
| Path params | e.g. `id` |
| Auth & permission | Public, authenticated, role-restricted, ownership-scoped |
| Response | Fields and shape returned |
| Error cases | `400`/`401`/`403`/`404`/`409`/`422` |

If anything is ambiguous, ask rather than guessing.

## 2. Inspect existing endpoints and repositories

- List `server/api/` and read the closest existing endpoint; mirror its style. (None exist yet — this sets the pattern.)
- Search `server/repository/` for an existing function you can reuse before adding one.

## 3. Decide whether a repository function is needed

- If a suitable repository function exists, reuse it.
- If not, create one with [create-prisma-repository](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/server_api/create-prisma-repository/SKILL.md) — never query Prisma in the handler.

## 4. Create or reuse validation schemas

- Reuse a schema from `server/utils/validation.ts`; otherwise add one with [create-server-validator](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/server_api/create-server-validator/SKILL.md).
- See [server-validation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-validation.md).

## 5. Create the endpoint file

- Place it under `server/api/` following RESTful naming: `resource.get.ts`, `resource.post.ts`, `resource/[id].get.ts`, `resource/[id].patch.ts`, `resource/[id].put.ts`, `resource/[id].delete.ts`.
- Reserve `server/api/auth/` for authentication endpoints only.

## 6. Parse and validate input

- Use `readValidatedBody` / `getValidatedQuery` / `getRouterParam` + a schema. Reject unknown fields.

## 7. Authenticate and authorize

- Require the session for protected endpoints and authorize **per record** by scoping the query to the caller.
- See [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/authentication-and-authorization.md).

## 8. Call the repository

Import it explicitly (repositories are not auto-imported) and pass validated, typed input.

## 9. Map the result to a safe DTO

- Return only the fields the client needs; never a raw database row or sensitive fields.

## 10. Return the correct status code

- `200` read/update, `201` create (`setResponseStatus(event, 201)`), `204` delete with no body.

## 11. Handle expected errors

- Throw `createError({ statusCode, statusMessage })`; map Prisma codes (`P2002`→`409`, `P2025`→`404`, `P2003`→`400`). See [error-handling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/error-handling.md).

## 12. Add or update tests

- Cover the success path and each error path; mock Prisma/session. See [server-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-testing.md).

## 13. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
```

Run `pnpm build` when the change affects build output.

## 14. Report

Summarize the endpoint contract, the files changed, and any manual follow-up (e.g. a repository to implement once Prisma is installed).

## Endpoint template

```ts
import { z } from 'zod'

const createExampleSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(1000).optional(),
})

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, createExampleSchema.parse)

  const user = event.context.user

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Authentication required.',
    })
  }

  const example = await exampleRepository.create({
    ownerId: user.id,
    title: body.title,
    description: body.description ?? null,
  })

  setResponseStatus(event, 201)

  return {
    id: example.id,
    title: example.title,
    description: example.description,
  }
})
```

## Checklist

- [ ] File name is RESTful and lives under `server/api/`; `auth/` untouched.
- [ ] Input is validated server-side with a reusable schema.
- [ ] Authentication and per-record authorization are enforced.
- [ ] Database access goes through an explicitly imported repository.
- [ ] Response is a typed DTO with no sensitive fields and the correct status code.
- [ ] Expected errors use `createError()`; no internals leak.
- [ ] Endpoint is under 150 lines.
- [ ] Tests cover success and error paths.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass.
