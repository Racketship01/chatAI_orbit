# Nuxt Core Rules

Applies to all Nuxt application code. Nuxt 4 keeps application code under `app/`; `server/`, `public/`, and `prisma/` stay at the project root.

## Directory conventions

| Directory | Use it for | Do not use it for |
| --- | --- | --- |
| `app/app.vue` | Root shell (`<NuxtLayout>`, `<NuxtPage>`). Keep it thin. | Feature markup |
| `app/pages/` | Routes. The file path *is* the URL. | Logic that must be reused elsewhere |
| `app/layouts/` | Shared chrome across pages (nav, header, footer). | One-off page markup |
| `app/components/` | Reusable UI. Auto-imported by filename. | Data fetching that belongs in composables |
| `app/composables/` | Reusable stateful logic and data access, `use*` prefix. Auto-imported. | Presentational markup |
| `app/plugins/` | App bootstrap: libraries, `provide`, global hooks. `.client.ts` / `.server.ts` to scope. | Business logic |
| `app/middleware/` | Route guards. `.global.ts` suffix runs on every route. `.ts` runs only when named in `definePageMeta`. | Authorization that must also cover API routes |
| `server/api/` | HTTP endpoints the client calls. | Code imported into `app/` |
| `server/middleware/` | Cross-cutting request concerns (auth context, logging). Runs before handlers. | Feature-specific logic |
| `server/utils/` | Auto-imported server helpers, e.g. the Prisma singleton. | Anything shipped to the browser |
| `public/` | Static files served as-is. | Anything needing a build step |

Naming: components `PascalCase.vue`; composables `usePascalCase.ts`; server routes `name.method.ts`; pages `kebab-case.vue`. Match the existing style of whichever file you are editing.

## Choosing the right primitive

- **Page** — the thing is addressable by URL and benefits from routing, SSR, and page metadata.
- **Layout** — two or more pages share chrome. Don't build a layout for one page.
- **Component** — visual unit reused in more than one place, or large enough to be worth isolating.
- **Composable** — stateful or async logic reused across components, or logic you want to unit test without mounting a component.
- **Plugin** — must run once at app startup before pages render.
- **Route middleware** — navigation-time guards. It is *not* a security boundary on its own; enforce auth on the server too.
- **Server route** — anything touching the database, secrets, or privileged operations.

Prefer extending an existing primitive over creating a new one. Search for a similar page, composable, or endpoint first.

## Data fetching

- `useFetch()` — default for component/page data. SSR-aware, keyed, deduplicated, reactive to URL/param changes.
- `useAsyncData()` — when the fetcher is not a plain `$fetch` call, or you need to control the key and caching manually.
- `$fetch()` — event handlers, form submits, store actions, and inside server routes. Avoid at the top level of `setup()`; that runs on both server and client and causes double requests.
- Always pass a stable `key` when the same endpoint is fetched with varying params, so the cache does not collide.
- Use `watch` + `useAsyncData` options (`watch`, `immediate`) instead of manual refetch logic where possible.
- Handle three states in the UI: pending, error, data. Do not render a blank screen on error.

```vue
<script setup lang="ts">
const { data, pending, error } = await useFetch('/api/items', { key: 'items' })
</script>
```

- Mutations: call `$fetch()` inside a handler, then `refresh()` / `refreshNuxtData(key)` to reconcile cached SSR data.
- Set `server: false` only for data that genuinely cannot render on the server, and expect a loading state on first paint.

## Routing and page metadata

- `definePageMeta()` is compile-time and must be called at the top level of `<script setup>`. It cannot reference non-hoisted local variables.
- Use it for `layout`, `middleware`, `title`, and route validation — not for runtime logic.
- Keep route params typed and validated. A param from the URL is untrusted input.

## Server routes

- One file per HTTP method: `items.get.ts`, `items.post.ts`, `items/[id].patch.ts`.
- Wrap logic in `defineEventHandler(async (event) => { ... })`.
- Read input with `getQuery` / `readBody` / `getRouterParam`, then validate before use.
- Throw `createError({ statusCode, statusMessage })` with a safe message. Never leak `error.message` from Prisma to the response.
- Return plain serializable data. Let Nitro serialize it to JSON.

## Configuration

- `defineNuxtConfig()` in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) is the single source of build configuration. Keep it declarative.
- Register modules in the `modules` array; check module Nuxt 4 compatibility before adding one.
- Put runtime secrets and env-dependent values in `runtimeConfig`, sourced from `process.env`. Anything under `runtimeConfig.public` is exposed to the browser — never put secrets there.
- Do not hardcode environment-specific values. Do not set a deploy target preset unless the deployment genuinely needs it.
- After changing `nuxt.config.ts`, restart the dev server; config changes are not hot-reloaded reliably.

## SSR, hydration, and client behavior

- Assume every component renders on the server first. Code must not touch `window`, `document`, `localStorage`, or `navigator` during SSR.
- Gate browser-only access with `import.meta.client`, `onMounted`, or `<ClientOnly>`.
- Hydration mismatches come from rendering different output on server and client: `Math.random()`, `Date.now()`, timezone/locale formatting, and conditional `import.meta.client` branches in templates. Render a stable value and update after mount.
- Wrap third-party libraries that require a DOM in `.client.ts` plugins or `<ClientOnly>`.
- Prefix plugin filenames with `.client` or `.server` instead of branching inside them.
- Pin `compatibilityDate` deliberately; changing it can change Nitro behavior.

## Prerendering

- Prerender routes that are static and public (`nitro.prerender.routes` / `routeRules`).
- Never prerender pages that depend on session state, request headers, or per-user data.
- Anything reading the session must run per-request, not at build time.

## Hard limits

- No database or secret access from client code. Secrets live in `runtimeConfig`, read only under `server/`.
- No `$fetch('/api/...')` at the top level of `setup()`.
- No direct edits to `.nuxt/`, `.output/`, or `.nitro/`.
