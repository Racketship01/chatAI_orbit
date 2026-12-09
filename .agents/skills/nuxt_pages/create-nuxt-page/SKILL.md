---
name: create-nuxt-page
description: Create a new Nuxt page under app/pages/ following the project's conventions — file-based route, <script setup lang="ts">, definePageMeta for layout and middleware, SSR-aware initial data with useFetch/useAsyncData, loading/empty/error/success states, SEO metadata, and verification with pnpm lint/typecheck/test. Use when the user asks to add, build, or create a new page or route. Do not use to restructure an existing page without adding a route (use refactor-page), to build a CRUD screen (use create-crud-page), a protected page (use create-authenticated-page), a dashboard (use create-dashboard-page), or a form (use create-form-page).
---

# Create a Nuxt Page

Create one page that owns its route, layout, composition, and state — and nothing else. Server data access lives in `server/`, reusable UI in `app/components/`, reusable logic in `app/composables/`.

**Prerequisite:** Nuxt must be installed and `app/` must be the srcDir. The repository currently has **no** `app/pages/` directory and no layout; the first page you create establishes the pattern, so confirm placement, filename, and layout with the user before writing it. See [nuxt-pages.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/nuxt-pages.md).

## 1. Inspect similar existing pages

- List `app/pages/` and `app/layouts/`. If they are empty (the current state), say so and treat this page as the pattern-setting one.
- Search `app/components/` and `app/composables/` for anything the page can reuse instead of re-implementing.
- If a comparable page exists, read it in full and mirror its structure, naming, and state handling.

## 2. Gather the contract before coding

Ask for or infer each item and write it down first:

| Input | Detail |
| --- | --- |
| Route path | e.g. `/examples`, `/examples/:id` |
| Purpose | One sentence of user-visible behavior |
| Required data | Endpoint or store, and the fields needed |
| Auth | Public, authenticated, or role-restricted |
| Layout | Which layout, or the default |
| SEO | Title and description; public and shareable? |
| UI components | Which Nuxt UI parts and any new components |
| API endpoints | Existing, or new server routes to create |

If any item is ambiguous, ask rather than guessing.

## 3. Create the file at the right path

- Place it under `app/pages/`; Nuxt derives the route from the path.
- `app/pages/examples/index.vue` becomes `/examples`; `app/pages/examples/[id].vue` becomes `/examples/:id`.
- Use kebab-case for multi-word segments. Do not create a duplicate or ambiguous route — see [nuxt-pages.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/nuxt-pages.md).

## 4. Use script setup and typed code

- `<script setup lang="ts">` with the Composition API. No Options API.
- Type the data payload and any local state. No `any`, no non-null assertions to silence an error.

## 5. Configure the route with definePageMeta

- Use `definePageMeta()` for `layout`, `middleware`, `name`, and route rules only.

```vue
definePageMeta({
  layout: 'default',
  middleware: 'auth',
})
```

- Never put logic, data fetching, or side effects inside it.

## 6. Fetch initial data SSR-aware

- Use `useFetch()` for a simple GET, or `useAsyncData()` when you need a custom key, reactive dependency, or more control.
- Never use bare `$fetch()` for initial page data — it double-fetches during hydration. See [data-fetching.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/data-fetching.md).
- Pass reactive inputs (route params) through `watch` so a param change refetches.

## 7. Use $fetch for actions

- Use `$fetch()` for mutations, form submissions, and event-driven requests; `await` it inside the handler.
- Navigate with `navigateTo()` only after the mutation succeeds. See [routing-and-navigation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/routing-and-navigation.md).

## 8. Keep database access on the server

- Create or reuse a Nitro route under `server/api/` for any database read or write. Validate input server-side.
- Never import Prisma, a database client, or a secret into the page.

## 9. Extract reusable UI and logic

- Move reusable or self-contained sections into `app/components/` (`PascalCase.vue`) with typed props, emits, and slots.
- Move reusable logic into `app/composables/` (`useThing.ts`); keep page-specific logic inline.
- Keep the page under 300 lines; start extracting past ~200.

## 10. Cover every state

| State | Render |
| --- | --- |
| Loading | Skeleton or spinner matching the final shape |
| Empty | Explicit empty message with an optional action |
| Error | Safe, generic message plus a retry |
| Success | The data |

- Branch once with `v-if` / `v-else-if` / `v-else`. Never render a blank page.

## 11. Add SEO metadata

- Set title and description with `useSeoMeta()`; add canonical/Open Graph data when the page is public.

## 12. Ensure accessibility and responsiveness

- One `<h1>`, semantic landmarks, labelled controls, visible focus.
- Verify at mobile, tablet, and desktop, in light and dark. See [accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/accessibility.md).

## 13. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
```

Add a page test under `tests/pages/` when the page has behavior worth asserting. Do not report the page done while a check fails.

## 14. Report

Summarize the files created, the route and its states, and any manual follow-up (for example, a server route or layout that does not exist yet).

## Page template

```vue
<script setup lang="ts">
interface ExampleItem {
  id: string
  title: string
}

const { data, status, error, refresh } = await useFetch<{ items: ExampleItem[] }>(
  '/api/examples',
  {
    key: 'examples-list',
  },
)

definePageMeta({
  layout: 'default',
  middleware: 'auth',
})

useSeoMeta({
  title: 'Examples',
  description: 'Browse available examples.',
})
</script>

<template>
  <main>
    <h1>Examples</h1>

    <div v-if="status === 'pending'">
      Loading…
    </div>

    <UAlert
      v-else-if="error"
      color="error"
      title="Unable to load examples"
    />

    <p v-else-if="!data?.items.length">
      No examples found.
    </p>

    <ul v-else>
      <li
        v-for="item in data.items"
        :key="item.id"
      >
        {{ item.title }}
      </li>
    </ul>

    <UButton
      :loading="status === 'pending'"
      @click="refresh()"
    >
      Refresh
    </UButton>
  </main>
</template>
```

`/api/examples` does not exist in this repository yet; create it under `server/api/` with server-side validation before the page can load real data.

## Checklist

- [ ] The page lives at the path matching its route and is under 300 lines.
- [ ] `<script setup lang="ts">`, no `any`.
- [ ] `definePageMeta()` holds configuration only.
- [ ] Initial data uses `useFetch()` / `useAsyncData()` with a stable key.
- [ ] Mutations use `$fetch()` and navigate only after success.
- [ ] Database access is a server route; no Prisma or secret in the page.
- [ ] Reusable UI is in `app/components/`, reusable logic in `app/composables/`.
- [ ] Loading, empty, error, and success states render.
- [ ] SEO metadata is set; the page is accessible and responsive.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
