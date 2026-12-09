# Nuxt Pages Rules

Applies to every file under `app/pages/`. Pages are the route entry points of the app: they own routing, layout selection, composition, and user-facing orchestration — never business logic, database access, or secrets. The repository has no `app/pages/` directory yet, so the first page created establishes the pattern; confirm placement and naming with the user before creating it.

## Layer responsibilities

| Layer | Owns | Must not own |
| --- | --- | --- |
| Page (`app/pages/`) | Route definition, layout and middleware via `definePageMeta()`, composition, page-level state, SEO metadata | Prisma/database access, secrets, reusable markup, reusable logic |
| Component (`app/components/`) | Reusable, presentational UI with typed props, emits, and slots | Data fetching, persistence, navigation policy |
| Composable (`app/composables/`) | Reusable reactive logic (`useThing.ts`) | Rendering, route definitions |
| Server route (`server/api/`) | Data access, input validation, authorization, secrets | UI concerns, rendering |

- A page composes components and composables; it does not implement their logic.
- Extract reusable UI into `app/components/` and reusable logic into `app/composables/`, per [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md).
- Never import Prisma, `DATABASE_URL`, session helpers, or any server-only module from a page. See [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).

## File-based routing conventions

- Create pages under `app/pages/`; Nuxt derives the route from the file path. Do not register routes manually.
- `app/pages/index.vue` resolves to `/`; `app/pages/settings/profile.vue` resolves to `/settings/profile`.
- Use kebab-case filenames for multi-word routes (`app/pages/user-settings.vue` becomes `/user-settings`).
- Never create two files that resolve to the same route, and never leave an ambiguous pair such as `[id].vue` next to `[slug].vue` in one directory.

## Dynamic and nested routes

- Use a dynamic segment only when the URL genuinely varies: `app/pages/examples/[id].vue` becomes `/examples/:id`.
- Use `[param].vue` for a required segment and `[[param]].vue` for an optional one; prefer required.
- Use `app/pages/examples/[id]/index.vue` plus `app/pages/examples/[id]/edit.vue` when a detail route gains child routes.
- Use a parent `app/pages/examples.vue` with `<NuxtPage />` only when the UI and the URL structure both require nesting. Do not nest for convenience.
- Read params through `useRoute().params` and validate them; see [routing-and-navigation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/routing-and-navigation.md).

## definePageMeta()

- Use `definePageMeta()` for route-level configuration only: `layout`, `middleware`, `name`, `alias`, `keepalive`, and route rules.
- Never put business logic, data fetching, or side effects inside it — it is compiled and hoisted, so it must stay static and declarative.
- Do not read reactive state inside it.

```vue
<script setup lang="ts">
definePageMeta({
  layout: 'default',
  middleware: 'auth',
})
</script>
```

## Naming and organization

- Name a page file after its route, not its implementation (`billing-invoices.vue`, not `invoicesDataPage.vue`).
- Do not create a domain folder under `app/pages/` for a single file; introduce hierarchy only once a route group genuinely exists.
- Keep a page-specific, non-reusable composable with the page; promote it to `app/composables/` only when a second page needs it.

## Complexity limits

- Keep each page under 300 lines; treat 200 as the point to look for an extraction.
- Extract when a page contains repeated UI, a self-contained section, or more than one responsibility.
- Extract a section into `app/components/` when it is reused or independently comprehensible; keep trivial one-off markup in the page.
- If a page needs more than two data-fetching calls, move the orchestration into a composable.
- Do not place one-off markup in a shared component unless it is genuinely reusable.

## Data fetching, auth, and metadata

- Fetch initial data with `useFetch()` / `useAsyncData()`; never bare `$fetch()` at the top of `setup`. See [data-fetching.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/data-fetching.md).
- Protect pages with route middleware and enforce authorization again on the server. See [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/authentication-and-authorization.md).
- Set the page title and description with `useSeoMeta()`; keep `definePageMeta()` free of business logic.
- Always render loading, empty, error, and success states.

## Preserve existing conventions

- Match the closest existing page's structure, naming, and state handling before introducing a new pattern.
- Do not rename or move an existing route without explicit approval; a path change breaks links and bookmarks.

## Checklist

- [ ] The page is under 300 lines and has a single responsibility.
- [ ] Reusable UI lives in `app/components/`, reusable logic in `app/composables/`.
- [ ] No Prisma, secret, or server-only import reaches the page.
- [ ] `definePageMeta()` contains configuration only.
- [ ] Routes are unambiguous and match the file path.
- [ ] Initial data uses `useFetch()` / `useAsyncData()`.
- [ ] Loading, empty, error, and success states are handled.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
