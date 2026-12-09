---
name: create-server-validator
description: Create reusable request validation schemas and helpers in server/utils/ — typed, field-level errors, unknown-field rejection, and no duplication across endpoints. Use when the user asks to add validation, a schema, or a validator for a request. Do not use to create an endpoint (use create-api-endpoint).
---

# Create a Server Validator

Create one reusable schema (and its helpers) that endpoints share, so request validation is consistent and never duplicated.

**Prerequisite:** No validation library is installed yet. [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md) prefers **Zod** — use it once added; do not introduce a second library. See [server-validation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-validation.md).

## 1. Identify the request source

| Source | Read with | Notes |
| --- | --- | --- |
| Body | `readValidatedBody` | Validate every write |
| Query | `getValidatedQuery` | Coerce + clamp |
| Params | `getRouterParam` | Untrusted strings |
| Headers | `getHeader` | Any header affecting auth/data |

## 2. Check for an existing schema first

- Search `server/utils/validation.ts` for a schema of the same shape; reuse it instead of adding a duplicate.

## 3. Create the typed schema

- Use the project's library (Zod). Make it strict to reject unknown fields:

```ts
import { z } from 'zod'

export const createExampleSchema = z
  .object({
    title: z.string().min(1).max(120),
    description: z.string().max(1000).optional(),
  })
  .strict()

export type CreateExampleInput = z.infer<typeof createExampleSchema>
```

## 4. Place it in the shared location

- Put reusable schemas in `server/utils/validation.ts` (or the project's existing validation location) and export both schema and inferred type.

## 5. Provide field-level errors

- On failure, return which field failed and why, without internals:

```ts
throw createError({
  statusCode: 422,
  statusMessage: 'Validation failed',
  data: { fields: { title: 'Title is required' } },
})
```

## 6. Reject unknown fields

- Keep the schema strict so unexpected fields are rejected, not silently ignored.
- Never spread a raw body into a write; build the data object from validated fields only.

## 7. Keep unvalidated data out of Prisma

- Never pass raw request data into a Prisma query. Validate first, then pass the typed value.

## 8. Add tests

- Cover valid, invalid, missing, and unexpected input. Mock nothing — this is pure validation.

## 9. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
```

## 10. Report

Summarize the schema, its inferred type, and the endpoints that now reuse it.

## Checklist

- [ ] No equivalent schema already exists.
- [ ] The schema is typed and strict (unknown fields rejected).
- [ ] It lives in `server/utils/validation.ts` and is exported with its inferred type.
- [ ] Failures return field-level errors with `400`/`422` and no internals.
- [ ] No unvalidated request data reaches a Prisma query.
- [ ] Tests cover valid, invalid, missing, and unexpected input.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass.
