---
name: refactor-api-endpoint
description: Refactor an existing API endpoint without changing its behavior — extract validation schemas, move Prisma queries into repositories, and pull reusable helpers into server/utils/, preserving the route, request/response contract, status codes, and authorization. Use when the user asks to refactor, clean up, split, or restructure an API endpoint or handler. Do not use to create a new endpoint (use create-api-endpoint).
---

# Refactor an API Endpoint

Improve an endpoint's structure while keeping its observable behavior identical. The route, request contract, response contract, status codes, and authorization must not change.

**Prerequisite:** Read the endpoint and everything it touches first. See [server-api-endpoints.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-api-endpoints.md).

## 1. Read before changing

- Read the endpoint, its repository calls, its validation, and its tests.
- Record the current contract: route, method, request shape, response shape, status codes, auth behavior.

## 2. Identify misplaced responsibilities

| Smell | Belongs in |
| --- | --- |
| Inline Zod schema | `server/utils/validation.ts` |
| Raw `prisma.*` query | `server/repository/<entity>.repository.ts` |
| Repeated helper / mapping | `server/utils/` |
| Cross-cutting concern | `server/middleware/` |

- List what does **not** belong in the handler before moving anything.

## 3. Extract validation into reusable schemas

- Move the schema to `server/utils/validation.ts` and reuse it; see [create-server-validator](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/server_api/create-server-validator/SKILL.md).

## 4. Extract Prisma queries into repositories

- Move each query into a typed repository function; nothing in the handler should import Prisma. See [create-prisma-repository](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/server_api/create-prisma-repository/SKILL.md).

## 5. Extract reusable helpers

- Move mappers, error translation, and other helpers into `server/utils/`.

## 6. Preserve the contract

- Keep the **route path, request contract, response contract, status codes, and authorization behavior** exactly as they were.
- Do not rename the route, change the response shape, or alter which users are allowed.
- Keep the same response DTO and error messages.

## 7. Add or update tests

- Ensure tests cover the unchanged contract; add tests for any branch that was previously untested.
- The existing tests must pass **unchanged** as proof the behavior is preserved.

## 8. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
```

## 9. Report

Summarize what moved where, and state explicitly that the route, request/response contract, status codes, and authorization are unchanged (or flag any intended behavioral difference for approval).

## Checklist

- [ ] The endpoint and its dependencies were read first.
- [ ] Validation moved to reusable schemas.
- [ ] Prisma queries moved into typed repositories; no Prisma in the handler.
- [ ] Reusable helpers moved to `server/utils/`.
- [ ] Route, request/response contract, status codes, and authorization are unchanged.
- [ ] Tests pass unchanged (or differences were explicitly approved).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass.
