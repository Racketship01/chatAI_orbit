# Routing and Navigation Rules

Applies to navigation from pages and components. Internal navigation must use Nuxt's routing primitives so SSR, prefetching, and payload transfer keep working. Route parameters and query values are untrusted input and must be validated before they reach data access.

## Internal navigation

- Use `<NuxtLink>` for every in-app link. It renders an `<a>` with the correct `href`, enables client-side navigation, and supports prefetching.
- Never use a raw `<a href="/...">` for an internal route; it forces a full page reload and loses prefetching.
- Use `navigateTo()` for programmatic navigation inside `<script setup>` or a composable. Pass `{ replace: true }` when the current history entry should not be kept (for example, after sign-in).
- Use `$router.push()` only for fine-grained control that `navigateTo()` cannot express.
- Prefer a typed route object (`{ name, params }`) over an interpolated string, so a renamed segment fails at build time.

```vue
<template>
  <NuxtLink :to="{ name: 'examples-id', params: { id: item.id } }">
    {{ item.title }}
  </NuxtLink>
</template>
```

## Programmatic navigation

```ts
async function onSubmit() {
  await $fetch('/api/examples', { method: 'POST', body: payload })
  await navigateTo('/examples', { replace: true })
}
```

- Always `await` `navigateTo()`; it returns a promise.
- Navigate only after a mutation succeeds. Never navigate optimistically and handle the failure on the next page.
- Do not navigate from a computed value or a rendered expression — only from event handlers or awaited flows.

## Route params and query

- Read params with `useRoute().params` and query with `useRoute().query`; never parse `window.location`.
- Treat every param and query value as a string and as untrusted.
- Validate on the server before a param reaches a database lookup: check the shape (UUID, integer, slug) and reject anything else. See [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).
- Preserve query parameters when they carry state (filters, pagination, tabs) by spreading them into the target:

```ts
await navigateTo({ query: { ...route.query, page: 2 } })
```

- Do not encode structured state into a URL you cannot validate.

## Error and edge states

| Situation | Handling |
| --- | --- |
| Unknown route | Let Nuxt render the 404; add `app/error.vue` only with approval |
| Unknown record | Throw `createError({ statusCode: 404 })` server-side and render a not-found state |
| Unauthenticated | Redirect to the sign-in route, preserving the intended path |
| Forbidden | Render a clear 403 state; do not silently redirect home |
| Fetch failure | Render an error state with a retry action; never a blank page |

- Never swallow a fetch error and render an empty page.
- Keep `navigateTo()` and `createError()` out of template expressions; call them in `setup`, route middleware, or event handlers.

## External URLs

- Hard-coding an external URL in a page is a last resort; keep base URLs and docs links in a single constant or runtime config so they change in one place.
- For an off-app destination, use `<NuxtLink external>` with a full `https://` URL, and add `rel="noopener noreferrer"` when it opens a new tab.

## Checklist

- [ ] All internal links use `<NuxtLink>`; programmatic navigation uses `navigateTo()`.
- [ ] Params and query values are validated before any data access.
- [ ] Query parameters are preserved where they carry state.
- [ ] 404, unauthenticated, forbidden, and fetch-error states are handled.
- [ ] No hard-coded external URL outside a shared constant or runtime config.
- [ ] Navigation happens only after a successful mutation.
- [ ] `pnpm lint` and `pnpm typecheck` pass.
