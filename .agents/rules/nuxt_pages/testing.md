# Page Testing Rules

Applies to tests for pages. The runner, mocking mechanics, and general conventions are defined in [nuxt_core/testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/testing.md) — read it first. This file adds only what is specific to pages.

## Use the existing framework

- Use Vitest with `@nuxt/test-utils` as configured in [vitest.config.ts](file:///c:/MagandaTeam-Project/chatAI/vitest.config.ts); run tests with `pnpm test`. Do not add another runner.
- If the runner or its config is missing, stop and report instead of scaffolding one.

## Where page tests live

- Put page tests in `tests/pages/`, named `*.test.ts`, mirroring the route file: `app/pages/examples/index.vue` becomes `tests/pages/examples/index.test.ts`.
- Mount the page with `mountSuspended` from `@nuxt/test-utils/runtime` so auto-imports, plugins, and app context resolve.
- Import the page by explicit path (`~/pages/examples/index.vue`); do not rely on auto-import in tests.

## What to cover

| Area | Assert |
| --- | --- |
| Rendering | The page mounts and shows the expected heading and content |
| Data load | A mocked success payload renders after the loading state |
| Empty | An empty payload renders the empty state |
| Error | A mocked failure renders an error state with a retry, not a blank page |
| Interaction | User actions (submit, filter, navigate) produce the expected result |
| Redirect | A protected page without a session redirects to the sign-in route |

- Mock every network call: stub `useFetch` / `$fetch` with `mockNuxtImport('useFetch', …)` or `vi.stubGlobal('$fetch', vi.fn())`. Never hit a real endpoint or database.
- Mock the session (`useUserSession`) to exercise the authenticated and unauthenticated branches.

```ts
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ExamplesPage from '~/pages/examples/index.vue'

mockNuxtImport('useFetch', () => {
  return () => ({
    data: ref({ items: [] }),
    status: ref('success'),
    error: ref(null),
    refresh: vi.fn(),
  })
})
```

## Focus on behavior

- Assert on what the user sees: text, roles (`getByRole`), labels, and navigation targets.
- Do not assert on internal refs, private state, or implementation function names.
- A behavior-preserving refactor must not break the test.

## Accessibility and responsiveness

- Where practical, assert the accessible name of the page heading and of key controls.
- Cover keyboard paths the page itself implements; do not re-test Nuxt UI focus-management internals.
- Add a responsive assertion only when the layout genuinely branches on viewport; otherwise leave it to manual review.

## Determinism

- `await` all async flows (`flushPromises()`, `nextTick()`); never use arbitrary `setTimeout` sleeps.
- Do not depend on the current time, locale, or network; use fake timers for date formatting.

## Checklist

- [ ] Page tests live in `tests/pages/`, mirroring the route.
- [ ] The page is mounted with `mountSuspended`.
- [ ] Loading, empty, error, and success branches are covered.
- [ ] Protected-page redirect is covered when the page is guarded.
- [ ] All network calls and the session are mocked.
- [ ] Assertions target user-visible behavior.
- [ ] `pnpm test` passes.
