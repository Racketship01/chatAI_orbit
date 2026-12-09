---
name: create-data-table
description: Create a reusable Nuxt UI data table, including typed row and column interfaces, a component generic over the row type, loading/empty/error states, opt-in sorting, filtering, and pagination, server-side paging, SSR-aware data loading with useFetch, and accessible headers and row actions. Use when the user asks to add or change a table, list, or grid of records with columns. Do not use for a single reusable non-table component (use create-nuxt-ui-component), for forms (use create-form-component), or for the server side of the list endpoint (use create-api-endpoint).
---

# Create a Data Table

Build one reusable, accessible data table with Nuxt UI, typed rows and columns, explicit states, and only the interactions the requirement actually needs.

**Prerequisite:** `@nuxt/ui` must be installed (`pnpm add @nuxt/ui`) and registered in `nuxt.config.ts`, with the global stylesheet at `app/assets/css/main.css` importing Tailwind CSS and `@nuxt/ui`. If the module or that stylesheet is missing, stop and tell the user — do not invent components or hand-write CSS equivalents of Nuxt UI primitives.

## 1. Inspect existing tables

- Search `app/components/` and `app/pages/` for an existing table and read it in full.
- Match its column definition style, data-loading pattern, and action layout.
- Today no table exists; this one establishes the convention, so confirm the column set and placement with the user first.
- Loading and mutation conventions come from [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md): `useFetch` for SSR reads, `$fetch` for user-triggered writes.

## 2. Define typed rows and columns

```ts
type TableRow = {
  id: string
  [key: string]: unknown
}

type TableColumn<T extends TableRow, K extends keyof T = keyof T> = {
  key: K
  label: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  class?: string
}
```

- One `TableRow` per entity, listing only the fields the table shows.
- `TableColumn` maps a key to its header label and per-column behavior; keep it data, not markup.

## 3. Keep the component generic

- Declare the generic with `<script setup lang="ts" generic="T extends TableRow">` so the table keeps the caller's row type.
- Type the props as:

```ts
const props = withDefaults(defineProps<{
  rows: T[]
  columns: TableColumn<T>[]
  loading?: boolean
  error?: string | null
  caption?: string
}>(), {
  loading: false,
  error: null,
  caption: '',
})
```

- Emit typed events for interactions you actually expose, e.g. `defineEmits<{ rowClick: [row: T], delete: [row: T] }>()`.
- Never use `any`; narrow with the generic rather than casting.

## 4. Cover loading, empty, and error states

| State | Treatment |
| --- | --- |
| Loading | `USkeleton` rows matching the final shape, or `UTable`'s `loading` behavior |
| Empty | A `UEmpty`-style message ("No results") with an optional action |
| Error | `UAlert` with a safe, generic message and a retry action that calls `refresh()` |

- Never render a blank table body on failure — a header with no rows is indistinguishable from lost data.
- Keep the three branches explicit with `v-if` / `v-else-if` / `v-else`.

## 5. Add sorting, filtering, pagination, and row actions only when required

- Each capability is opt-in. Do not add sorting, filters, pagination, or row actions speculatively.
- Expose a capability only when the requirement names it, and gate the UI on the matching prop or column flag (e.g. render the actions column only when a `delete` handler is passed).
- Keep the reusable table dumb: it renders and emits; the page owns query state.

## 6. Choose client or server paging deliberately

- Server-side paging and filtering for large or open-ended datasets: send `page`, `pageSize`, `sort`, and filter params to the endpoint, and render only the returned page plus the returned `total`. The server stays the source of truth for ordering and counts.
- Client-side slicing is acceptable only for a small, fixed dataset already fully loaded (a short settings list), where the round trip would cost more than it saves.
- When in doubt, page on the server: it keeps memory and payload bounded and matches the endpoint contract in [create-api-endpoint](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/create-api-endpoint/SKILL.md).

## 7. Load initial data with useFetch

- Read the first page on the server with `useFetch()` so SSR renders real rows.
- Give it a stable `key` that includes the query params, so different pages or filters never collide in the payload cache.
- Refetch when filter, sort, or page changes, via the `watch` option or an explicit `refresh()`.

```ts
const query = reactive({ page: 1, pageSize: 20, sort: 'createdAt:desc', q: '' })

const { data, pending, error, refresh } = await useFetch('/api/items', {
  key: () => `items:${query.page}:${query.pageSize}:${query.sort}:${query.q}`,
  query,
  watch: [query],
})

const rows = computed(() => data.value?.rows ?? [])
const total = computed(() => data.value?.total ?? 0)
```

- Mutate with `$fetch` inside a handler, then `refresh()` so the SSR cache reconciles.

```ts
async function onDelete(id: string) {
  await $fetch(`/api/items/${id}`, { method: 'DELETE' })
  await refresh()
}
```

- Never call `$fetch` at the top level of `setup`.

## 8. Compose UTable

- Pass `data` and `columns` to `UTable`, and define one typed cell slot per column that needs custom rendering: `#<column-key>="{ row }"`.
- Map `pending` to the loading behavior and `error` to the alert branch described above.
- When Nuxt UI's table does not cover a need, wrap it in this component rather than forking or reimplementing `UTable`.

## 9. Accessibility

- Keep real table semantics — do not rebuild the table from `div`s.
- Give the table an accessible name with a `<caption>` or an equivalent label.
- Set `scope` on header cells so screen readers associate headers with data cells.
- Put a visually hidden label on the row-actions menu (e.g. "Actions for {name}") so the trigger is not an unlabeled icon.
- Row actions opened with `UDropdownMenu` handle their own arrow-key navigation — do not override it, and ensure the trigger is focusable.
- Keep touch targets large enough on small screens (at least ~44px for action triggers).
- Keep colors on Nuxt UI tokens so dark mode works without extra CSS.

## 10. Example — typed table and matching endpoint

An example of the target pattern. The repository has no `server/api/` directory today, so the endpoint below must be created with the `create-api-endpoint` skill. If it reads Prisma, the schema must exist first — see `prisma-schema-change` and `create-feature`; no `prisma/` directory exists yet either.

```vue
<script setup lang="ts" generic="T extends TableRow">
import type { TableColumn, TableRow } from '~/types/table'

const props = withDefaults(defineProps<{
  rows: T[]
  columns: TableColumn<T>[]
  loading?: boolean
  error?: string | null
  caption?: string
}>(), {
  loading: false,
  error: null,
  caption: 'Records',
})

const emit = defineEmits<{
  delete: [row: T]
}>()
</script>

<template>
  <div>
    <UAlert
      v-if="props.error"
      color="error"
      title="Could not load records"
      description="Please try again."
    />

    <USkeleton v-else-if="props.loading" class="h-64 w-full" />

    <p v-else-if="props.rows.length === 0" class="py-8 text-center text-muted">
      No results
    </p>

    <UTable v-else :data="props.rows" :columns="props.columns">
      <template #actions-data="{ row }">
        <UDropdownMenu :items="[{ label: 'Delete', click: () => emit('delete', row) }]">
          <UButton
            icon="i-lucide-ellipsis"
            color="neutral"
            variant="ghost"
            :aria-label="`Actions for row ${row.id}`"
          />
        </UDropdownMenu>
      </template>
    </UTable>
  </div>
</template>
```

```ts
// server/api/items.get.ts
// Target pattern only — server/api/ does not exist yet.
// Create it with the create-api-endpoint skill; reading Prisma also needs the
// schema, which does not exist yet (see prisma-schema-change and create-feature).
import { z } from 'zod'

const Query = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['createdAt:asc', 'createdAt:desc', 'title:asc', 'title:desc']).default('createdAt:desc'),
  q: z.string().max(100).default(''),
})

export default defineEventHandler(async (event) => {
  const { page, pageSize, sort, q } = Query.parse(getQuery(event))
  const [field, dir] = sort.split(':') as ['createdAt' | 'title', 'asc' | 'desc']

  const where = q ? { title: { contains: q } } : {}

  const [rows, total] = await prisma.$transaction([
    prisma.item.findMany({
      where,
      select: { id: true, title: true, status: true, createdAt: true },
      orderBy: { [field]: dir },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.item.count({ where }),
  ])

  return { rows, total }
})
```

Expected response shape: `{ rows, total }`, with the table rendering only the returned page.

## 11. Verify

Run, in order:

```
pnpm lint
pnpm typecheck
pnpm test
```

For a build-affecting change also run `pnpm build`. Do not report the table as done while a check fails, and never invent a command.

## Checklist

- [ ] Row and column types defined; component is generic over the row type; props typed.
- [ ] Loading, empty, and error states all rendered; no blank body on failure.
- [ ] Sorting, filtering, pagination, and row actions added only when required.
- [ ] Large datasets paged and filtered on the server; only the current page rendered.
- [ ] Initial data loaded with `useFetch` with a param-aware `key`; refetch on change.
- [ ] Mutations use `$fetch` followed by `refresh()`.
- [ ] Table has an accessible name; headers use `scope`; row-actions trigger is labeled.
- [ ] Row actions work by keyboard and meet touch-target size.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
