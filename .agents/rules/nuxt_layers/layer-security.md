# Layer Security Rules

Security boundaries do not change because code moved into a layer. Every layer inherits the root app's rules and must not weaken them. These rules bind all layers.

## Secrets and credentials

- Keep secrets and credentials in environment variables only.
- Never commit `.env` files, tokens, keys, or connection strings. `.gitignore` permits `!.env.example` — document keys there with placeholders only.
- Read secrets through `runtimeConfig` sourced from `process.env`; never hard-code them in a layer.
- Nothing secret goes under `runtimeConfig.public` — that value ships to the browser.

## Database access

- Keep database access in server-side code, inside the layer's `server/` directory.
- Never access Prisma (or any database client) from client-side code or from anything that ships to the browser.
- Keep server-only code out of `app/` and browser-only code out of `server/`.

## Authorization

- Apply authorization in server routes and middleware, not in the UI.
- Check ownership per record, server-side, by scoping the query to the caller — do not fetch then compare.
- Route middleware is a UX guard, not a security boundary; API routes are reachable without rendering a page.

## Input validation

- Validate every external input (`readBody`, `getQuery`, `getRouterParam`, headers, cookies, file metadata) on the server before use.
- Use a schema (Zod preferred) and derive types from it; reject unknown fields.
- Never interpolate input into raw SQL; use parameterized queries.

## Response safety

- Never expose sensitive fields, internal errors, Prisma messages, SQL, or stack traces.
- Return correct status codes and a short generic message; log details server-side.
- Return `404` rather than `403` when revealing existence would itself leak information.

## Public API surface

- Do not create a broad public API from a layer — expose the minimum consumers need.
- Keep internals internal; never re-export a private helper "just in case".
- A layer must not expose database internals, admin operations, or privileged endpoints by default.

## Checklist

- [ ] Secrets are read from environment; no secret is committed or placed in `runtimeConfig.public`.
- [ ] All database access is server-side; no client-side Prisma.
- [ ] Authorization is enforced per request and per record in server routes.
- [ ] Every external input is validated with a schema.
- [ ] Responses contain no sensitive fields and no internal errors.
- [ ] The layer exposes a minimal public API.
