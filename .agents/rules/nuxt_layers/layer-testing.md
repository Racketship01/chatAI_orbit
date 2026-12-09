# Layer Testing Rules

Layers are shared, so a change can break every consumer at once. Tests pin the public behaviour and prove overrides and integrations still work.

## Use the existing framework

- Use the project's existing test framework — Vitest with `@nuxt/test-utils`, `@vue/test-utils`, and happy-dom, configured in [vitest.config.ts](file:///c:/MagandaTeam-Project/chatAI/vitest.config.ts). Do not introduce Jest, Mocha, or another runner without approval.
- Run tests with `pnpm test`; watch them with `pnpm test:watch`. Only these commands exist today.

## What to test

- Public API only: exported components, composables, utils, and server routes.
- Components: rendered output, props, emits, and slots — behavior, not internals.
- Composables: return values and reactions to input changes.
- Server routes: status codes, response shape, validation failures, and authorization.
- Overrides: that the override produces the intended behavior and preserves the public API.

## Mocking

- Mock external APIs and the database; never call a real database in unit tests.
- Mock `useFetch` / `$fetch` and session helpers rather than hitting the network.
- Keep fixtures small and typed; derive them from the layer's public types.

## Where tests live

- Keep tests close to the layer they validate: `layers/<name>/tests/`, mirroring the layer's structure.
- Name them `*.test.ts`; import the layer's public entry points by path.
- A test for the root app's integration with a layer lives with the root app.

## Testing overrides and root integration

- Test that a root-app override actually wins and behaves as documented.
- Test the integration points the root app relies on: the layer's public routes, composables, and components as consumed.
- A refactor that preserves behavior must not break these tests.

## Running the root checks

- After changing any shared layer, run the root app's checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` when the change affects build output.
- Never report a layer change done while a root check fails.

## Checklist

- [ ] Tests use the existing Vitest setup; no new runner introduced.
- [ ] Public APIs (components, composables, utils, server routes) are covered.
- [ ] Database and external APIs are mocked; no real DB in unit tests.
- [ ] Overrides and root-app integration are tested.
- [ ] Tests live next to the layer they validate.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` (and `pnpm build` when relevant) pass.
