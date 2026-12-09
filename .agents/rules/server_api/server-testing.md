# Server Testing Rules

Server tests pin the observable HTTP contract and prove that auth, validation, and repositories behave. Test behavior, not implementation.

## Use the existing framework

- Use the project's existing framework — Vitest with `@nuxt/test-utils`, `@vue/test-utils`, and happy-dom, configured in [vitest.config.ts](file:///c:/MagandaTeam-Project/chatAI/vitest.config.ts). Do not add Jest, Mocha, or another runner without approval.
- Run tests with `pnpm test`; watch with `pnpm test:watch`. Only these commands exist today.

## What to test

- **Endpoints** — status codes, response shape, and body for the success path and each error path.
- **Validation** — missing, malformed, and unexpected fields return `400`/`422` with field-level errors.
- **Authentication** — a protected endpoint returns `401` without a session.
- **Authorization** — a caller who is authenticated but not permitted gets `403` (or `404` where existence is hidden).
- **Repository integration** — the query returns the expected, scoped rows and excludes sensitive fields.
- **Middleware** — success, failure, and skip paths, including header/context effects.

## Mocking and test data

- Mock Prisma or use a test database **according to the project's existing setup**; never hit the production database.
- Mock the auth/session helpers rather than fabricating real sessions.
- Keep fixtures small, typed, and derived from the repository's public types.
- Reset state between tests so they are isolated and repeatable.

## Testing observable behavior

- Assert on status code, response body, and headers — not on internal function names, private state, or query text.
- A refactor that preserves the HTTP contract must not break the tests.
- Test the API through the handler (e.g. `$fetch` against the test server, or `getRouterParam`-level handler invocation) rather than re-implementing its logic in the test.

## Where tests live

- Keep tests near the code they validate: `tests/server/api/` mirroring the route, `tests/server/middleware/` for middleware.
- Name them `*.test.ts`. A repository test lives with the server tests too.

## Verification

- After changing an endpoint, repository, or middleware, run `pnpm lint`, `pnpm typecheck`, and `pnpm test`. Run `pnpm build` when the change affects build output.
- Never report a change done while a check fails.

## Checklist

- [ ] Uses the existing Vitest setup; no new runner.
- [ ] Success and every error path (status + shape) are covered.
- [ ] Validation failures are tested.
- [ ] `401` (unauthenticated) and `403`/`404` (unauthorized) are tested.
- [ ] Repository queries are tested for scoping and field exclusion.
- [ ] Middleware success/failure/skip paths are tested.
- [ ] Prisma/session are mocked or use the project's test DB; no production DB.
- [ ] Tests assert observable HTTP behavior and are isolated/repeatable.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass.
