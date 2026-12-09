# Error Handling Rules

Errors are part of the API contract. Handle expected failures deliberately, map internal failures to safe responses, and never leak server internals.

## createError for expected errors

- Throw `createError()` for every expected HTTP error; never throw bare strings or plain objects.

```ts
throw createError({
  statusCode: 404,
  statusMessage: 'Resource not found',
})
```

- Keep `statusMessage` short and safe. Put structured, non-sensitive detail in `data` when the client needs it (e.g. field errors).

## Status codes

| Status | When |
| --- | --- |
| `200` | Successful read or update |
| `201` | Successful creation |
| `204` | Successful deletion with no body |
| `400` | Malformed input |
| `401` | Unauthenticated |
| `403` | Authenticated but unauthorized |
| `404` | Missing or invisible resource |
| `409` | Conflict (e.g. unique constraint) |
| `422` | Semantically invalid input |
| `429` | Rate limited |
| `500` | Unexpected server error |

- Prefer `404` over `403` when revealing existence would leak information.

## Mapping internal errors

- Let unexpected errors bubble; Nitro maps them to `500`. Never catch-and-ignore.
- Translate known Prisma errors at the handler/utility boundary, **not** inside repositories:

| Prisma code | Meaning | Response |
| --- | --- | --- |
| `P2002` | Unique constraint violation | `409` |
| `P2025` | Record not found | `404` |
| `P2003` | Foreign key violation | `400` |

```ts
try {
  return await userRepository.create(data)
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    throw createError({ statusCode: 409, statusMessage: 'Resource already exists' })
  }
  console.error('user.create failed', error)
  throw createError({ statusCode: 500, statusMessage: 'Internal server error' })
}
```

- Full Prisma error-code and query rules: [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/prisma.md).

## Never leak internals

- Never return stack traces, Prisma error messages, SQL, table/column names, file paths, connection strings, or secrets.
- Log the detailed error **server-side**; return a short generic message to the client.
- Never echo the caught error's message straight into the response.

## Logging with request context

- Log method, path, status, the error, and the request ID (`event.context.requestId`) so failures are traceable.
- Never log bodies, tokens, cookies, or secrets. See [server-middleware.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-middleware.md).

## Consistent error shape

- Return one error shape across the API so clients can handle failures uniformly:

```json
{ "statusCode": 404, "statusMessage": "Resource not found", "data": { "fields": {} } }
```

- Do not mix shapes (sometimes a string, sometimes an object) for the same class of error.

## Checklist

- [ ] Expected errors use `createError()` with a correct status code.
- [ ] Unexpected errors bubble to a `500`; none are swallowed.
- [ ] Known Prisma codes are translated at the handler boundary.
- [ ] No stack trace, SQL, Prisma message, or secret appears in a response.
- [ ] Errors are logged server-side with the request ID.
- [ ] The error response shape is consistent across the API.
