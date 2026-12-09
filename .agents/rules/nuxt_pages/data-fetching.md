# Page Data Fetching Rules

Applies to every read or write a page performs. The goal is an SSR-correct first paint, no duplicate request during hydration, explicit types, and no database or secret exposure to the client. General data and server rules live in [nuxt-core.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/nuxt-core.md); this file covers the page-level choices.

## Choose the right primitive

| Need | Use | Why |
| --- | --- | --- |
| Simple SSR-aware GET for initial page data | `useFetch()` | Transfers the payload to the client with no refetch on hydration |
| Custom key, reactive dependency, caching, or manual trigger | `useAsyncData()` | Full control over the key and the fetcher |
| Mutation, form submit, or event-driven request | `$fetch()` | Runs once, on demand; not for initial page data |
| Data needed by several components on one page | one `useAsyncData()` call in the page, passed down via props or a composable | Avoids duplicate requests |

- **Never use bare `$fetch()` for initial page data.** It runs during SSR *and* again on hydration, doubling the request and causing a visible flash.
- Give every `useAsyncData()` a stable, unique `key` derived from its inputs, e.g. `` `example-${route.params.id}` ``.
- Pass reactive inputs through the `watch` option rather than reading them inside the handler, so a param change refetches.

```ts
const route = useRoute()
const { data, status, error, refresh } = await useAsyncData(
  `example-${route.params.id}`,
  () => $fetch(`/api/examples/${route.params.id}`),
  { watch: [() => route.params.id] },
)
```

## Type the response

- Type the payload at the call site: `useFetch<ExampleListResponse>('/api/examples')`.
- Define a shared `type` for a response used in more than one place; move it to `app/types/` only once it is genuinely shared.
- Never type a response as `any`, and never cast the payload to silence a mismatch — fix the server contract instead.

## Handle every state

| Status | Render |
| --- | --- |
| `pending` (first load) | A skeleton or spinner matching the final shape |
| `error` | A safe, generic message plus a retry that calls `refresh()` |
| Success but empty | An explicit empty state, not a blank region |
| Success | The data |

- Branch once with `v-if` / `v-else-if` / `v-else`; do not nest ternaries.
- Never render a blank page or a broken layout while loading or after an error.
- Show error text that is safe for users — never raw server, Prisma, or stack text.

## Server access only

- All database access goes through `server/api/**` Nitro routes. Pages never import Prisma or a database client. See [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/prisma.md) and [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).
- Validate input on the server and return typed plain objects.
- Never leak Prisma models, internal column names, database errors, or secrets through an API response.

## Avoid duplicate work

- Fetch once per page and pass the result down; do not let a child component repeat the parent's request.
- When two components genuinely need the same data, share the `useAsyncData()` result through a composable instead of calling it twice.

## Checklist

- [ ] Initial data uses `useFetch()` or `useAsyncData()`, never bare `$fetch()`.
- [ ] Every `useAsyncData()` has a stable unique `key` and a correct `watch`.
- [ ] Responses are explicitly typed; no `any`.
- [ ] Loading, error, empty, and success states are all rendered.
- [ ] No Prisma, database, or secret access from a page.
- [ ] No duplicated request for the same data on one page.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
