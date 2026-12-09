---
name: create-feature
description: Build a complete vertical feature slice in this Nuxt 4 app, from Prisma model through API endpoint, composable, and UI to checks. Use when the user asks to add, build, or implement a new feature or capability end to end, or when a request spans database, server, and UI layers. Do not use for a single-endpoint change (use create-api-endpoint), a schema-only change (use prisma-schema-change), or a bug fix with no new capability.
---

# Create a Feature

Build one feature as a vertical slice: data, API, client logic, UI, checks. Stop and ask when the requirement is ambiguous — do not invent domain models.

## 1. Recon first

Before writing code:

- Read [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md) for the current command set and layout.
- Search for an existing feature that already does something similar: `app/pages/`, `app/components/`, `app/composables/`, `server/api/`.
- Read the closest analogue end to end. Match its naming, file placement, validation library, error style, and response shape.
- Read `prisma/schema.prisma` if it exists and note the models this feature touches.

If a comparable feature exists, extend it rather than creating a parallel pattern. If nothing similar exists, say so — this may be the first feature and conventions may need to be established deliberately.

**Note:** the repository is currently a bare Nuxt starter with no `pages/`, `server/`, or `prisma/` directory. If the required directories do not exist, confirm with the user before creating them.

## 2. Plan and confirm

Write out the plan and get agreement before coding. Confirm:

- **Purpose** — the user-visible behavior in one sentence.
- **Data** — models, fields, relations, indexes, and whether a schema change is needed.
- **Endpoint** — method, path, request shape, response shape, status codes.
- **Access** — anonymous or authenticated; which records a caller may see or change.
- **UI** — new page, new component, or change to an existing one.
- **Validation** — which fields, which constraints.
- **Tests** — what is worth testing (only if a test runner is installed; none is today).

Flag anything that would need a destructive migration. Do not proceed past a data-losing change without explicit approval.

## 3. Database

Only if the feature needs new persistence. Follow [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/prisma.md) and, for anything non-trivial, the `prisma-schema-change` skill.

- Add or edit models in `prisma/schema.prisma`.
- Add `createdAt` / `updatedAt`, explicit relations, and indexes on foreign keys and filtered columns.
- Create a migration with the project's migration script (add it to `package.json` first if Prisma is not yet set up).
- Regenerate the client.

If Prisma is not installed yet, tell the user and treat setup as a separate, approved step.

## 4. Server route

Create the endpoint under `server/api/`. See the `create-api-endpoint` skill for naming, validation, and status-code specifics.

Minimum shape:

```ts
// server/api/items/index.post.ts
import { z } from 'zod'

const Body = z.object({ title: z.string().min(1).max(200) })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const body = Body.parse(await readBody(event))

  const item = await prisma.item.create({
    data: { title: body.title, userId: session.user.id },
    select: { id: true, title: true, createdAt: true },
  })

  return item
})
```

- Authenticate and authorize here — this is the real boundary, not the UI.
- Scope every query by the session user rather than filtering after the fetch.
- Select only the fields the client needs.
- Translate Prisma errors into safe status codes; never leak internals.
- Add the business logic to `server/utils/` if it is more than a few lines or is shared by another endpoint.

## 5. Composable

Create one only when the logic is reused or worth testing in isolation. Put it in `app/composables/useThing.ts`, named `use*` so it auto-imports.

```ts
export function useItems() {
  return useFetch('/api/items', { key: 'items' })
}
```

- Give it an explicit return type.
- Expose pending, error, and refresh so callers can render all three states.
- Keep it free of presentational concerns.

Skip this step for a one-off, single-page fetch.

## 6. UI

- Read the feature on SSR with `useFetch()` / `useAsyncData()` so the first paint has real data.
- Mutate with `$fetch()` inside a handler, then `refresh()` so cached SSR data reconciles.
- Place pages in `app/pages/`, components in `app/components/` (`PascalCase.vue`).
- Use `<script setup lang="ts">`, type props with `defineProps<T>()` and emits with `defineEmits<T>()`.
- Handle pending, empty, and error states. Never render a blank screen on failure.
- Keep markup in components and logic in composables. No `window` / `localStorage` during SSR.
- Add `definePageMeta()` for layout, middleware, and title where relevant.

## 7. Validate and authorize

- Confirm the input schema covers type, length, and enum bounds and rejects unknown fields.
- Confirm the write builds its `data` object from allowlisted fields — no spreading the body.
- Confirm unauthenticated requests get `401` and requests for another user's record get `404`.
- Confirm the response omits secrets (password hashes, tokens, internal ids that should not be public).

## 8. Checks

Run only the scripts that exist in `package.json`. Today that is `pnpm build`. As they are added, also run the lint, typecheck, and test scripts using their actual names.

Do not report the feature as done while a check fails. Do not invent a command.

## 9. Report

Summarize:

- Files created and modified, one line each.
- The endpoint contract: method, path, request, response, required auth.
- The migration created, if any, and its filename.
- Checks run and their results.
- Manual follow-up: env vars to set, data to seed, UI not yet wired, deployment steps.

## Anti-patterns

- Client-side database or secret access.
- `$fetch()` at the top level of `setup()`.
- Business logic inline in a template.
- Trusting a client-supplied `userId`, `role`, or `id`.
- Creating a composable for a single call site.
- Skipping the migration for a schema change.
