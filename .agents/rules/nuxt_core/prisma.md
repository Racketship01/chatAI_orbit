# Prisma Rules

Target database: PostgreSQL. Prisma is **not installed yet** — there is no `prisma/` directory and no `prisma` script in [package.json](file:///c:/MagandaTeam-Project/chatAI/package.json). Follow these rules from the moment it is set up. Until then, do not reference Prisma in application code.

## Access boundary

- Prisma is server-only. Access it from `server/api/`, `server/utils/`, or `server/middleware/` — never from `app/`.
- Never import `@prisma/client` in a component, composable, or plugin. Anything under `app/` can reach the browser.
- Expose database reads and writes to the client exclusively through `server/api/` routes.
- Instantiate the client once per process in `server/utils/prisma.ts` to avoid exhausting connections on reload.

```ts
// server/utils/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

## Schema conventions

Read `prisma/schema.prisma` before changing it.

- `datasource` and `generator` blocks are configured once; `generator client` should keep the default `@prisma/client` output unless the build requires otherwise.
- Models `PascalCase` singular (`User`, `ChatMessage`). Fields `camelCase`.
- Use `@id @default(cuid())` or `@default(uuid())` for string ids, or `@default(autoincrement())` for integers. Pick one convention per project.
- Every model that changes over time gets `createdAt DateTime @default(now())` and `updatedAt DateTime @updatedAt`.
- Relations must declare both sides with an explicit `@relation` and fields/references. Add `onDelete` behavior deliberately — `Cascade` for owned children, `Restrict` for referenced parents.
- Index every foreign key and every column used in a `where` clause or `orderBy` on a large table: `@@index([userId])`.
- Uniqueness that matters to correctness belongs in the schema (`@unique`, `@@unique`), not only in application checks.
- Mark secrets such as password hashes with `@db.VarChar(255)` or similar deliberate sizing; never rely on a default `text` column.
- Do not add a field without deciding whether it is nullable or has a default; both matter for migrations.

## Migrations

Once migrations are enabled:

- Development: `pnpm prisma migrate dev --name <change>`. Names are lowercase and descriptive: `add_chat_message_model`, `index_message_session_id`.
- CI / staging / production: `pnpm prisma migrate deploy` (or a `db:deploy` script). It applies existing migrations only and never generates new ones.
- Run `pnpm prisma generate` after every schema change so `@prisma/client` types match. Add it as a `postinstall` step if the build environment does not do it automatically.
- Commit the generated migration SQL alongside the schema change. Review the SQL — migrations that drop or rewrite columns can lose data.
- One logical change per migration. Do not bundle unrelated schema edits.

## Prohibited without explicit approval

- `prisma migrate reset` — drops the database.
- `prisma db push` — forces the schema onto a database without a migration and can destroy data. Never use it against production or staging.
- Editing an already-applied migration file. Add a new migration instead.
- Schema changes that drop columns, narrow types, or add a required column without a default, when existing rows are present. Warn the user about the data impact before proceeding.

Present the risk and wait for approval before any of the above.

## Query patterns

- Select only the fields the caller needs. Never `select: undefined` on a table containing secrets.

```ts
const users = await prisma.user.findMany({
  select: { id: true, email: true, createdAt: true },
})
```

- Exclude password hashes and tokens from every response by default; opt them in only where genuinely required.
- Paginate list endpoints with `take` and `skip`/`cursor`. Never return an unbounded table.
- Use `findUnique` for primary-key or unique lookups; `findFirst` only when no unique constraint exists.
- Avoid N+1 patterns: use `include` or a single query with relations instead of looping and querying.

## Transactions

Use `prisma.$transaction` when multiple writes must all succeed or all fail.

```ts
const result = await prisma.$transaction(async (tx) => {
  const session = await tx.session.create({ data: { userId } })
  await tx.message.create({ data: { sessionId: session.id, body } })
  return session
})
```

- Keep transactions short — no network calls, external HTTP requests, or long computations inside.
- Use the interactive form above for dependent writes; use the array form for independent writes.
- Never swallow an error inside a transaction and continue; let it throw so the rollback happens.

## Error handling

- Catch Prisma errors only to translate them, not to hide them.
- Known codes: `P2002` unique constraint violation → `409`; `P2025` record not found → `404`; `P2003` foreign key violation → `400`.
- Log the real error server-side. Return a generic, safe message to the client — never the raw Prisma error, SQL, or connection string.

```ts
try {
  return await prisma.user.create({ data })
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    throw createError({ statusCode: 409, statusMessage: 'Resource already exists' })
  }
  console.error('user.create failed', error)
  throw createError({ statusCode: 500, statusMessage: 'Internal server error' })
}
```

## Environment

- `DATABASE_URL` lives only in `.env` (never committed) and in the deployment environment.
- If a pooled connection is used, keep a separate direct URL for migrations and document it in `.env.example`.
- Validate connection strings for stray quotes and whitespace before debugging; a quoted value fails as an invalid scheme rather than as a bad host.
