# Server Validation Rules

Validate every external input on the server, before it is used. Client-side validation is a UX convenience, never a security control.

## What to validate

| Source | Read | Notes |
| --- | --- | --- |
| Body | `readBody(event)` / `readValidatedBody` | Validate on every write |
| Query | `getQuery(event)` / `getValidatedQuery` | Coerce types; clamp pagination |
| Path params | `getRouterParam(event, 'id')` | Treat as untrusted strings |
| Headers | `getHeader(event, 'name')` | Validate any header that affects auth or data access |
| Cookies | `getCookie(event, 'name')` | Validate before use |

- Validate anything that affects **authorization or data access**, even if it "looks safe".

## Use the project's validation library

- Use the library the project already uses for validation. **None is installed yet** — [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md) prefers **Zod**, so use Zod once it is added:

```ts
import { z } from 'zod'

export const createExampleSchema = z
  .object({
    title: z.string().min(1).max(120),
    description: z.string().max(1000).optional(),
  })
  .strict() // reject unknown fields
```

- Do not introduce a second validation library alongside the existing one.
- Derive types from the schema so runtime and compile-time agree: `type CreateExample = z.infer<typeof createExampleSchema>`.

## Reusable schemas

- Put shared schemas in `server/utils/validation.ts` (or the project's existing validation location).
- Export each schema and its inferred type; import them into handlers rather than redefining.
- Reuse a shared schema anywhere the same shape is validated — never duplicate a schema across endpoints.

## Validated reads

- Prefer `readValidatedBody(event, schema.parse)` and `getValidatedQuery(event, schema.parse)` so parsing and validation are one step.
- On failure, surface a **field-level** error and reject the request with `400` (or `422` for semantically invalid input).

## Field-level errors

- Return which field failed and why, without leaking internals:

```ts
throw createError({
  statusCode: 422,
  statusMessage: 'Validation failed',
  data: { fields: { title: 'Title is required' } },
})
```

- Never include stack traces, schema definitions, Prisma messages, or SQL in the error payload.

## Reject unknown fields

- Use a strict schema so unexpected fields are rejected rather than silently ignored or written.
- Never spread a raw body into a write; build the data object from validated fields only.

## Never trust the client

- Client-side validation improves UX but is bypassable — always re-validate on the server.
- Never pass unvalidated request data into a Prisma query, a raw query, or a template.
- Use parameterized queries; never interpolate input into SQL.

## Checklist

- [ ] Body, query, params, and relevant headers are validated server-side.
- [ ] The project's existing validation library is used (Zod, once installed).
- [ ] Schemas live in `server/utils/validation.ts` and are reused, not duplicated.
- [ ] Unknown fields are rejected.
- [ ] Validation failures return a field-level error with `400`/`422`.
- [ ] No error payload leaks internals.
- [ ] No unvalidated input reaches a Prisma query.
- [ ] Client-side validation is treated as UX only.
