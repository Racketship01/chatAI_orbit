---
name: prisma-schema-change
description: Safely change the Prisma database schema in this Nuxt 4 app, including reading the current schema, identifying affected models and relations, validating, generating, creating a migration, and updating dependent server routes and types. Use when the user asks to add or change a model, field, relation, index, or constraint, or when a feature needs new persistence. Do not use for query-only changes with no schema impact, or for full features spanning UI and API (use create-feature).
---

# Prisma Schema Change

Schema changes are the riskiest routine change in this project — a bad migration can destroy data. Work slowly, and warn before anything destructive.

**Note:** Prisma is not installed in this repository yet: there is no `prisma/` directory, no `schema.prisma`, and no `prisma` script in [package.json](file:///c:/MagandaTeam-Project/chatAI/package.json). If it is missing, stop and confirm with the user that setting up Prisma is in scope, then treat initial setup as its own change.

## 1. Read the current schema first

Never edit `prisma/schema.prisma` before reading it in full.

- Read the whole file, not just the model you intend to change.
- Identify the `datasource` provider and the `generator` configuration.
- Note existing naming conventions: model case, field case, id strategy (`cuid()` / `uuid()` / `autoincrement()`), timestamp field names, and whether `@@map` / `@map` are used.
- Follow whatever conventions already exist. Do not introduce a second style.

Also check `prisma/migrations/` for the applied history, so you know the schema's real state rather than its intended state.

## 2. Identify the blast radius

Before writing anything, list:

- **Models affected** — the model changed and every model related to it.
- **Relations** — both sides of every `@relation`, and the intended `onDelete` behavior.
- **Indexes** — foreign keys needing `@@index`, and columns used in `where` / `orderBy`.
- **Constraints** — uniqueness that matters to correctness must live here, not only in application code.
- **Nullability** — is the new field optional, or required with a default? Required-without-default breaks existing rows.
- **Consumers** — server routes, `server/utils/` helpers, composables, and shared types that read or write the affected fields. Search for them:

```
Grep: "prisma\.<model>" across server/
Grep: "<ModelName>" across server/ and app/
```

Report the list before proceeding.

## 3. Classify the change

| Class | Examples | Action |
| --- | --- | --- |
| Additive, safe | New optional field, new model, new index | Proceed, then verify |
| Additive, needs care | New required field with default | Proceed; confirm the default is correct for existing rows |
| Renaming | Field or model rename | Proceed only with an explicit mapping step, or accept data loss |
| Destructive | Drop column/table, narrow type, add required field without default, add unique constraint over existing duplicates | **Stop and ask for approval** |

For any destructive change, state plainly what data is lost, what the rollback path is, and whether a two-step migration (add → backfill → remove) is safer. Wait for approval.

## 4. Edit the schema

Follow [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/prisma.md). Keep it minimal — change only what the task requires.

- Models `PascalCase` singular; fields `camelCase`.
- Add `createdAt DateTime @default(now())` and `updatedAt DateTime @updatedAt` to models that change over time.
- Declare both sides of every relation with explicit `fields` / `references`.
- Choose `onDelete` deliberately: `Cascade` for owned children, `Restrict` for referenced parents.
- Index every foreign key and every hot filter column.
- One logical change per migration — do not bundle unrelated edits.

## 5. Validate and generate

1. Format and validate the schema.
2. Generate the client so types match.
3. Confirm both succeed before creating a migration.

Use the scripts defined in `package.json` once Prisma is set up. If no `prisma` script exists, the underlying commands are `prisma format`, `prisma validate`, and `prisma generate` — but add them as scripts first and update [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md) rather than invoking ad-hoc binaries.

## 6. Migrate

Development, with a descriptive lowercase name:

```
pnpm prisma migrate dev --name add_chat_message_model
```

- Read the generated SQL before accepting it. Confirm it does what you intended and nothing more.
- If Prisma reports drift between the schema and applied migrations, stop and investigate the actual database state rather than forcing a reset.
- Commit the schema change and its migration together.
- Never edit a migration that has already been applied. Add a new one.
- CI, staging, and production apply existing migrations only — no new migration generation there.

## 7. Update dependents

The migration is not done until consumers compile and behave.

- **Server routes** — update `select` / `include` / `data` objects for renamed or removed fields; add fields to validation schemas where the client may now send them.
- **Types** — remove any hand-written types that mirrored the old shape; use Prisma's generated types or `Prisma.<Model>GetPayload<...>`.
- **Composables and UI** — update fields the client reads or sends.
- **Seed data** — update any seed script to match the new schema.
- **Tests** — update fixtures and assertions; only where a test runner exists (none today).
- **Sensitive fields** — confirm no response now includes a newly added secret by default.

Search for every reference to the changed fields before declaring the change complete.

## 8. Prohibited without explicit approval

- `prisma migrate reset` — drops the entire database.
- `prisma db push` — bypasses migrations and can destroy data. Never against staging or production.
- Editing an applied migration file.
- Dropping a column, table, or enum value in production.
- Adding a required column without a default when rows already exist.

Present the risk, then wait.

## 9. Report

- Models, fields, relations, and indexes changed.
- Migration name and the SQL it runs.
- Data impact, and any backfill or manual step required.
- Dependents updated, with file paths.
- Checks run and their results.
- Anything left for the user to do by hand.

## Checklist

- [ ] Current schema read in full before editing.
- [ ] Blast radius identified and reported.
- [ ] Change classified; destructive changes approved.
- [ ] Validation and generation succeed.
- [ ] Migration SQL reviewed.
- [ ] Server routes, types, and UI updated.
- [ ] Sensitive fields not newly exposed.
- [ ] Schema and migration committed together.
