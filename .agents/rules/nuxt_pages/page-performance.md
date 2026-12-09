# Page Performance Rules

Applies to every page. Server rendering must stay fast and the client bundle small: render critical content on the server, keep non-critical work off the first paint, and never fetch the same data twice.

## Do not block the first render

- Fetch only the data the initial view needs with `useFetch()` / `useAsyncData()`; defer secondary data (sidebars, recommendations, counts) to a lazy call or a user interaction.
- Lazy-load non-critical components with `Lazy<ComponentName>` or `defineAsyncComponent` so they leave the initial chunk. Never lazy-load the page's primary content.
- Keep heavy browser-only libraries (editors, charts, maps) behind a dynamic import and render them client-only when the layout allows.

## Fetch once

- Deduplicate requests: one call per page per key, then pass the data down as props or share it through a composable.
- Give each `useAsyncData()` a stable `key` so Nuxt can reuse the cached payload across navigations.
- Prefer SSR payload transfer over an `onMounted` fetch; the payload ships with the HTML and avoids a second request.

## Bound the data

- Never render an unbounded list. Paginate, or use server-side filtering and sorting, for any collection that can grow.
- Push aggregation and filtering into the server route (SQL), not the client.
- Select only the fields the view needs server-side; do not ship whole tables.

| Dataset size | Approach |
| --- | --- |
| Small and bounded | Fetch the list directly |
| Unbounded or growing | Server-side pagination and filters; fetch one page |
| Aggregates | Compute in the server route and return the numbers |

## Cache and reuse

- Use route rules and `useAsyncData` options (`getCachedData`, `server`, `lazy`) where they fit, rather than hand-rolling caching.
- Do not refetch on every navigation when the data is unchanged; rely on the key cache and refresh explicitly after a mutation.

## Assets

- Use `<NuxtImg>` / `<NuxtPicture>` (or `UAvatar` / `UImage`) so images are sized, lazy, and responsive; always set `width`/`height` or an aspect ratio to avoid layout shift.
- Serve responsibly: no full-size images for thumbnails, no unminified large assets.
- Avoid large client-side bundles: make sure a heavy dependency is not imported into a page that does not need it.

## Checklist

- [ ] Only first-paint data blocks the render; the rest is lazy or on demand.
- [ ] Non-critical components are lazy-loaded.
- [ ] No duplicated request for the same data.
- [ ] Every list is bounded by pagination or server-side filtering.
- [ ] Images are sized and lazy with no layout shift.
- [ ] `useAsyncData()` keys are stable and reused across navigations.
- [ ] `pnpm build` shows no unexpectedly large page chunk.
