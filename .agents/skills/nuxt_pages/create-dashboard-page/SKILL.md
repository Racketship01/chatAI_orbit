---
name: create-dashboard-page
description: Create a dashboard or overview page — identified metrics, lists, charts, filters and actions, aggregate data served from server routes, useFetch/useAsyncData for initial data, loading skeletons, empty and error recovery, pagination for large datasets, and an accessible responsive layout. Use when the user asks for a dashboard, overview, home screen with stats, KPI page, or analytics summary. Do not use for a resource list with create/update/delete (use create-crud-page), a single metric detail page (use create-nuxt-page), or a data-entry form (use create-form-page).
---

# Create a Dashboard Page

Build one overview page that answers "what is happening?" at a glance: a small number of metrics, one or two supporting lists or charts, and a refresh path. Aggregation happens on the server.

**Prerequisite:** Nuxt and Nuxt UI must be installed. A chart library is **not** installed — do not add one without approval; render metrics with Nuxt UI cards and, if a chart is required, confirm the library first. See [page-performance.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/page-performance.md).

## 1. Identify the content

Write down and confirm before coding:

| Item | Detail |
| --- | --- |
| Key metrics | Name, unit, and how each is computed |
| Lists | Which collections are shown, and how many rows |
| Charts | Whether any are required, and the data shape |
| Filters | Date range, status, owner, and their defaults |
| Actions | Refresh, export, drill-down links |
| Auth | Public, or scoped to the signed-in user |

Keep the first screen to a handful of metrics; resist rendering everything.

## 2. Serve aggregates from the server

- Create routes such as `server/api/dashboard/summary.get.ts` that compute counts, sums, and trends in the query, not the browser.
- Accept filter inputs as validated query params; reject unknown shapes with `400`.
- Return a typed DTO; never return raw rows for client-side aggregation. See [data-fetching.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/data-fetching.md).

```ts
export default defineEventHandler(async (event) => {
  const user = await requireUserSession(event)
  const [total, recent] = await Promise.all([
    prisma.invoice.count({ where: { ownerId: user.user.id } }),
    prisma.invoice.findMany({ where: { ownerId: user.user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
  ])
  return { total, recent: recent.map(toInvoiceDto) }
})
```

## 3. Load initial data

- Use `useFetch()` for the summary, or `useAsyncData()` when a filter is a reactive dependency that must refetch.

```ts
const range = ref('7d')
const { data, status, error, refresh } = await useAsyncData(
  () => `dashboard-summary-${range.value}`,
  () => $fetch('/api/dashboard/summary', { query: { range: range.value } }),
  { watch: [range] },
)
```

- One request per panel, keyed so it is cached across navigations.

## 4. Support skeletons, empty, and error recovery

| State | Render |
| --- | --- |
| Loading | A `USkeleton` shaped like each panel; never a spinner-only page |
| Empty | A message plus the action that creates the first record |
| Error | A safe message plus a retry calling `refresh()` |
| Success | The metrics and lists |

- Each panel recovers independently; one failed panel must not blank the page.

## 5. Bound every list

- Show a small, fixed number of rows (for example, the latest 5); link to the full, paginated list.
- Use server-side filtering and pagination for anything that can grow. Never render an unbounded table.

## 6. Make it responsive and accessible

- Reflow metric cards from a single column on mobile to a grid on desktop using Tailwind breakpoints (not literal `@media`).
- Give each metric a text label and a unit, not just a number; never rely on color alone to signal good/bad.
- Provide a visible heading and landmark structure for the page. See [accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/accessibility.md).

## 7. Add refresh and navigation actions

- Provide an explicit refresh control (`UButton :loading`) in addition to the reactive filter.
- Link drill-down rows to their detail route with `<NuxtLink>`. See [routing-and-navigation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/routing-and-navigation.md).

## 8. Extract and keep it small

- Put each metric card and list panel into `app/components/`; keep the page to composition and filtering, under 300 lines.

## 9. Verify and report

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`. Add a page test covering the loading, empty, and error branches with mocked data. Report the endpoints, the metrics, and any follow-up.

## Checklist

- [ ] Metrics, lists, filters, and actions are written down before coding.
- [ ] Aggregates are computed in server routes, not the browser.
- [ ] Initial data uses `useFetch()` / `useAsyncData()` with stable keys.
- [ ] Skeleton, empty, error, and success states render per panel.
- [ ] Every list is bounded; long lists are paginated server-side.
- [ ] Layout is responsive and the page is accessible.
- [ ] Refresh and drill-down navigation are provided.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
