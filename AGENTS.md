# AGENTS.md

Agent instructions for this repository. Applies repo-wide. Rule files live in `.agents/rules/` (folders `component/`, `nuxt_core/`, `nuxt_pages/`, `nuxt_layers/`, `server_api/`, `system_design/`, `es-lint/`), repeatable workflows in `.agents/skills/` (folders `base_core/`, `nuxt_ui/`, `nuxt_pages/`, `nuxt_layers/`, `server_api/`, `styling/`, `fix-eslint/`).

## Project overview

- **Purpose**: not yet established. [app.vue](file:///c:/MagandaTeam-Project/chatAI/app/app.vue) renders `<NuxtWelcome />` and no domain code exists. The name `chatAI` is the only hint of intent. Do not assume product features; ask before designing models or endpoints.
- **Framework**: Nuxt `4.6.4`, Vue `3.5.45`, Vue Router `5.4.0`, TypeScript via [tsconfig.json](file:///c:/MagandaTeam-Project/chatAI/tsconfig.json).
- **UI & styling**: Nuxt UI `4.12.2` + Tailwind CSS v4, plus a Sass authoring layer. Two stylesheet entries: [main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css) (Tailwind + Nuxt UI) and [main.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/main.scss) (project Sass). Global theme: [app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts).
- **Package manager**: pnpm is canonical; `pnpm-lock.yaml` is the only lockfile — never add `package-lock.json`.
- **Database / Auth**: Prisma (PostgreSQL) and Nuxt Auth Utils — **not installed yet**.
- **Testing**: Vitest + `@nuxt/test-utils` + `@vue/test-utils` + happy-dom ([vitest.config.ts](file:///c:/MagandaTeam-Project/chatAI/vitest.config.ts)); tests live in `tests/*.test.ts`. No test files exist yet.
- **Lint & format**: `@nuxt/eslint` ([eslint.config.mjs](file:///c:/MagandaTeam-Project/chatAI/eslint.config.mjs)) and Prettier ([.prettierrc.json](file:///c:/MagandaTeam-Project/chatAI/.prettierrc.json)).
- **Deployment**: Docker, multi-stage build running `.output/server/index.mjs`. **No Dockerfile yet.**
- **Layout**: Nuxt 4 default — application code sits under `app/`, not the project root.

## Dev environment setup

1. `pnpm install`; `pnpm postinstall` regenerates Nuxt types when needed.
2. Copy `.env.example` → `.env`; required vars: `DATABASE_URL` (once Prisma is installed).
3. Prisma, once installed: `pnpm prisma generate`, then `pnpm prisma migrate dev` after a schema change. Start the dev server with `pnpm dev` → http://localhost:3000.

## Common commands

- Dev `pnpm dev` · Build `pnpm build` · Static `pnpm generate` · Preview `pnpm preview` · Nuxt types `pnpm postinstall`
- Lint `pnpm lint` / `pnpm lint:fix` · Format `pnpm format` / `pnpm format:check` · Type check `pnpm typecheck`
- Test `pnpm test` / `pnpm test:watch` · Prisma, once installed: `pnpm prisma generate` · `pnpm prisma migrate dev` · `pnpm prisma studio`
- Daily report: `pnpm report` (wraps `bash ./scripts/generate_report.sh`)

## ESLint & lint workflow

- **Commands** — Check-only: `pnpm lint` (`eslint .`) or `pnpm lint:check` (safe wrapper, never writes). Auto-fix: `pnpm lint:fix` or `pnpm lint:autofix`. Staged scope: `pnpm lint:staged`. Formatting is a separate step: `pnpm format` / `pnpm format:check` (Prettier is not chained to ESLint). Lint a single path with `pnpm exec eslint <path>`.
- **Policy** — ESLint errors are blockers: never report a task done while an error remains. Warnings do not fail CI today (there is no CI lint gate and no `--max-warnings`), but do not add new ones and fix warnings in code you touch. Never disable a rule to make an error disappear, and never add a broad `/* eslint-disable */`.
- **Classify every issue** as auto-fixable, manually fixable, configuration-related, or an intentional exception. Auto-fix only what ESLint marks fixable; read the affected code before trusting any suggested fix; never let a lint fix change business logic, security behaviour, API contracts, or database behaviour without explaining the impact.
- **Scope** — Fix only the files and rules the task touches. No unrelated reformatting, and no refactor purely to satisfy a rule. Keep diffs small and reviewable; if a fix needs a broad refactor, present a plan before changing code.
- **Verify** — Run `pnpm lint` before proposing a change and again after applying fixes (check-only, no `--fix`). Then `pnpm typecheck` and `pnpm test`; run `pnpm build` only when the change affects build behaviour.
- **Report** — Files changed, rules fixed, remaining errors, remaining warnings, and any manual follow-up.
- **Done** — No ESLint errors; warnings within the project's threshold; typecheck and tests pass; no unrelated files changed; no broad or unnecessary suppressions; every intentional exception documented.
- **Suppression** — last resort, narrowest scope only, with the exact rule name, a reason, a TODO/issue reference, and an expiry where relevant.
- Full rules: [eslint-policy.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-policy.md), [eslint-fixing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-fixing.md), [eslint-suppression.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-suppression.md), [code-quality.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/code-quality.md). Skills: `fix-eslint-errors`, `fix-eslint-in-file`, `fix-eslint-in-staged-files`, `investigate-eslint-config-error`, `review-eslint-suppression`.

## Styling stack

- **Nuxt UI** is the component framework and source of truth: primitives, semantic colors, variants, slots, component theming — prefer it before custom UI. **Tailwind CSS** is the utility layer for layout, spacing, typography, and state. **CSS variables** are the shared runtime design-token layer consumed by both (Nuxt UI owns `--ui-*`; the app owns `--app-*`). **SCSS** is the authoring and organization layer only — never a replacement for Nuxt UI theming.
- Escalate in this order, stopping at the first layer that works: Nuxt UI props → Tailwind utilities → CSS variables → the `ui` prop / `class` → slots → `<style scoped lang="scss">`.
- Never fork Nuxt UI source, never patch `node_modules/`, and never use `!important` to win a specificity fight — widen the correct layer instead.
- **Stylesheets**: Tailwind and Nuxt UI are imported **exactly once**, by [main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css); the project Sass entry [main.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/main.scss) never re-imports them. Register both in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) as `css: ['~/assets/css/main.css', '~/assets/scss/main.scss']` — that array order is the cascade. Layers: `abstracts/` (compile-time maps, functions, mixins — emits no CSS), `base/` (element selectors), `themes/` (`--app-*` per scope), `components/` (empty until a class is reused). Every folder exposes `_index.scss` via `@forward`; use `@use` / `@forward`, never Sass `@import`.
- **Tokens**: if a value changes at runtime it is a **CSS variable**; if it only exists while Sass compiles it is a **Sass variable** — never mix them. Nuxt UI owns `--ui-*` (never redeclare); the app owns `--app-<group>-<role>`, declared in **both** light and dark. Never hard-code a brand color where a semantic token exists.
- **Components**: `<style scoped lang="scss">` only when a prop, utility, token, or slot cannot express the need — always `scoped`, always `lang="scss"`, kept short. Style every applicable state (loading, empty, error, disabled, selected), mobile-first via Tailwind breakpoints or the `mq()` mixin (never a literal `@media`), and never emit global CSS from a component.
- **Theme config**: global component theming lives in the `ui` block of [app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts); use the `ui` prop / `class` only for a single deliberate exception, and slots for structural changes.
- **Definition of done**: `pnpm dev` with no Sass or Nuxt UI error and a passing `pnpm build` (the proof that `main.scss` compiles); `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass; no unused Sass remains; every `--app-*` token is paired across light and dark; no generated output (`.nuxt/`, `.output/`, `.nitro/`, `.data/`) or secret is committed.
- Full rules: [sass-architecture.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/sass-architecture.md), [nuxt-ui-integration.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/nuxt-ui-integration.md), [design-tokens.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/design-tokens.md), [component-styling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/component-styling.md), [accessibility-and-theming.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/accessibility-and-theming.md), [component/accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/component/accessibility.md).

## Component location

- Reusable components go in `app/components/` with `PascalCase.vue` filenames; Nuxt auto-imports them, so no manual import inside the app.
- Organize by domain only when a domain directory already exists. Do not invent hierarchy for one file. One-off page markup stays in the page.
- Name files by convention: components `PascalCase.vue`, composables `useThing.ts`, pages `kebab-case.vue`, server routes `resource.method.ts`. Full rules: [nuxt-ui-components.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/component/nuxt-ui-components.md).

## TypeScript

- Write strict TypeScript. No implicit `any`, no `@ts-ignore`, no non-null assertions to silence errors.
- Props, emits, models, and slots are typed on every component; use `withDefaults` for defaults and export a shared type only when another module needs it.
- Use Vue 3 Composition API with `<script setup lang="ts">`. No Options API. Prefer Nuxt auto-imports; import explicitly for types and third-party packages.
- Full rules: [typescript.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/typescript.md).

## Data and server rules

- Load data with `useFetch()` / `useAsyncData()` so SSR renders real content, with a stable `key`. Use `$fetch()` for user-triggered mutations and never at the top level of `setup`.
- Handle pending, error, and success states in the UI; never render a blank screen on failure.
- Mutations and privileged reads go through server routes, not direct browser calls. Validate input on the server; client validation is not a security control.
- Never access Prisma from client code or from anything under `app/` that ships to the browser. `useState` is for page-level reactive state; avoid global stores unless state is genuinely app-wide.

## Page conventions

- Pages are route entry points, not logic containers: a page composes components, calls composables, and renders states — it never owns data access, business rules, or persistence.
- One file per route under `app/pages/`, `kebab-case.vue`: `index.vue` → `/`, `[id].vue` → `/:id`; nested folders become nested routes. Keep a page under 300 lines and treat 200 as the signal to extract.
- `definePageMeta()` is compiled and hoisted — keep it static and declarative (`layout`, `middleware`, `title`), never dependent on runtime state.
- Load initial page data with `useFetch()` / `useAsyncData()` (stable unique `key`, `watch` for reactive params) so SSR renders real content; **never** bare `$fetch()` for initial page data. Use `$fetch()` only inside event handlers for mutations.
- `middleware: 'auth'` only hides UI; the server must re-check the session and authorize per record before returning data.
- Every page sets metadata with `useSeoMeta()`, has exactly one `<h1>`, and covers pending, empty, error, and success states.
- Full rules: [nuxt-pages.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/nuxt-pages.md), [routing-and-navigation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/routing-and-navigation.md), [data-fetching.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/data-fetching.md), [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/authentication-and-authorization.md), [page-performance.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/page-performance.md), [accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/accessibility.md), [testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/testing.md). Skills: `create-nuxt-page`, `create-crud-page`, `create-authenticated-page`, `create-dashboard-page`, `create-form-page`, `refactor-page`, `audit-page`.

## Project structure

```
app/            Application code (Nuxt 4 srcDir): app.vue, pages/, components/, composables/,
                layouts/, middleware/, types/, assets/ (css/main.css, scss/main.scss)
server/         Nitro server code — never imported by client: api/, middleware/, utils/
prisma/         `schema.prisma` and `migrations/`
tests/          Vitest suites, `*.test.ts`, mirroring `app/` paths
public/         Served verbatim at `/`; never processed by the bundler
```

- Put anything a browser must never see — database access, secrets, session writes, privileged calls — under `server/`. Never edit or commit generated output: `.nuxt/`, `.output/`, `.nitro/`, `.data/`, `node_modules/`, `dist/`.

## Nuxt layers

- **Single-layer today.** There is no `layers/` directory and no `extends` in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts). Keep it that way unless a real reuse, domain, deployment, or team boundary exists — never create a layer for a single page, a one-off component, a temporary experiment, or code only the root app uses.
- **Ownership.** Generic design system → `layers/ui`; shared auth/session → `layers/auth`; shared DB/server utilities and API contracts → `layers/api` or `layers/core`; domain features → `layers/<domain>`; app-specific routes, layouts, and deployment config stay in the root app. See [layer-boundaries.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-boundaries.md).
- **Anatomy.** Every layer needs a `nuxt.config.ts` (even empty) and a `README.md` documenting purpose, public API, dependencies, usage, config, and testing. Depend on other layers' public APIs only; no cycles. See [nuxt-layers.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/nuxt-layers.md).
- **Registration & priority.** Folders under `layers/` auto-register (alphabetical, `Z` > `A`); the first entry in `extends` has the highest priority; the root app always overrides layers.
- **Configuration.** One owner per key — app identity/deployment in the root config, layer needs in the layer config. Prefer additive changes; never duplicate `modules`, `css`, `extends`, aliases, or `runtimeConfig`. Env flows through `runtimeConfig` (never a secret in `runtimeConfig.public`). See [layer-configuration.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-configuration.md).
- **Overrides.** Extend via configuration, props/slots, or composition first; replace a file only when the layer explicitly supports it, and document every override. See [layer-overrides.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-overrides.md).
- **Security.** Layers inherit the root rules: server-only DB access, per-record authorization in server routes, validated input, no secrets, minimal public API. See [layer-security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-security.md).
- **Commands.** Use only the scripts in [package.json](file:///c:/MagandaTeam-Project/chatAI/package.json): `pnpm dev`, `pnpm build`, `pnpm generate`, `pnpm preview`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format`. No Prisma or migration script exists yet (Prisma is not installed) — do not invent one.
- **Workflow.** Inspect existing layers → pick the target layer → avoid duplicating components/composables/utils/server routes → keep cross-layer dependencies explicit and minimal → run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` after any shared-layer change. See [layer-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-testing.md).
- **Definition of done.** Each layer has a valid `nuxt.config.ts` and a README; boundaries are respected; no duplicated functionality; no secrets or generated files committed; lint, typecheck, and tests pass; the root app builds.
- Full rules: [nuxt-layers.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/nuxt-layers.md), [layer-boundaries.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-boundaries.md), [layer-configuration.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-configuration.md), [layer-overrides.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-overrides.md), [layer-security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-security.md), [layer-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-testing.md). Skills: `create-nuxt-layer`, `add-feature-to-layer`, `override-layer-component`, `extend-layer-configuration`, `create-shared-ui-layer`, `create-domain-layer`, `audit-nuxt-layers`.

## Server API

- **Responsibilities.** `server/api/` = HTTP handlers only; `server/api/auth/` = authentication endpoints only; `server/middleware/` = cross-cutting concerns (request context, logging, rate limiting); `server/repository/` = Prisma queries only; `server/utils/` = reusable helpers. This repo is single-layer today, so the location is the root `server/`; in a layered app it is `layers/app/server/` — see [layer-boundaries.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-boundaries.md).
- **Naming.** One file per route, `resource.method.ts`: `items.get.ts` (list), `items.post.ts` (create), `items/[id].get.ts`, `items/[id].patch.ts`, `items/[id].put.ts`, `items/[id].delete.ts`. Handlers use `defineEventHandler(async (event) => { … })`, parse with `readBody` / `getQuery` / `getRouterParam`, and never run a Prisma query directly — call a repository.
- **Repositories.** One file per aggregate (`user.repository.ts`) exporting typed functions; Nitro does **not** auto-import `server/repository/`, so import it explicitly. No `H3Event`, cookies, sessions, status codes, or `createError` in a repository — errors propagate and are mapped in the handler. Full Prisma/Schema rules: [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/prisma.md).
- **Middleware.** Only cross-cutting concerns; it runs on every request, so keep it small and never query the database unless justified. Order with numeric prefixes (`01.auth.ts`, `02.request-context.ts`). Never swallow errors.
- **Auth.** `requireUserSession(event)` to protect a route, `getUserSession(event)` for optional; `setUserSession` / `clearUserSession` only inside server handlers. Authorize per record by scoping the query to the session user; prefer `404` over `403` when existence would leak. Full auth rules: [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).
- **Validation.** Validate every body, query, param, header, and cookie server-side before use with Zod (`readValidatedBody` / `getValidatedQuery`); schemas live in `server/utils/validation.ts`, reject unknown fields, and return `422` with field details. Client validation is never a security control.
- **Errors & status codes.** Throw `createError({ statusCode, statusMessage, data })`; never leak stack traces, SQL, Prisma messages, or secrets. `200` / `201` (created) / `204` (no content) / `400` / `401` / `403` / `404` / `409` (conflict, e.g. Prisma `P2002`) / `422` / `429` / `500`.
- **Definition of done.** Endpoint kept under ~150 lines; input validated; authentication then per-record authorization; no direct Prisma in the handler; a typed, safe DTO returned (never a password hash or token); the correct status code; tests for success, validation failure, and unauthenticated access; `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
- Full rules: [server-api-endpoints.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-api-endpoints.md), [server-middleware.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-middleware.md), [server-repository.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-repository.md), [server-validation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-validation.md), [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/authentication-and-authorization.md), [error-handling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/error-handling.md), [server-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/server_api/server-testing.md). Skills: `create-api-endpoint`, `create-auth-endpoint`, `create-server-middleware`, `create-prisma-repository`, `create-server-validator`, `refactor-api-endpoint`, `audit-server-api`.

## Security rules

- Never commit `.env`, credentials, `DATABASE_URL`, JWT secrets, OAuth client secrets, or API keys. `.gitignore` allows `!.env.example`, so document required keys there with placeholder values only.
- Validate every external request input on the server before use; treat all body, query, and param values as untrusted.
- Protect authenticated routes with server-side session checks or route middleware; never rely on hiding UI.
- Call `setUserSession()` only inside server handlers; never transmit session contents to the client.
- Never return database internals, stack traces, raw provider errors, or secrets in API responses. Log details server-side; return a safe message and correct status code.
- Authorization is per-record: confirm the session user may access the specific row before reading or writing it.

## Git & PR guidelines

- Use Conventional Commits: `type(scope): subject` (`feat:`, `fix:`, `docs:`, `test:`, `done:`). Keep commits small and focused on one concern; do not mix refactors with behavior changes.
- Before proposing a commit, run every check that exists: `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` for build-affecting changes.
- Never commit `.env`, build output, `node_modules/`, or database files. Do not create a commit unless the user asks for one.
- PR title: `[area] Short, imperative description`.

## Agent behavior instructions

- When changing the schema: update `prisma/schema.prisma` → `pnpm prisma migrate dev` → `pnpm prisma generate` → update related types/composables/server routes.
- When adding a page: follow the `create-nuxt-page` skill — create it in `app/pages/`, add `definePageMeta` if auth/layout is needed, then add tests under `tests/pages/`.
- When adding an API route: create `server/api/<route>.ts`, use `defineEventHandler(async (event) => { … })` and `readBody(event)`, add input validation (Zod preferred), and return typed plain objects.
- When styling: follow `## Styling stack` and the `system_design/` rules; report the layer chosen and why.
- Always prefer type-safe patterns and existing composables; avoid global state unless necessary.
- When generating a daily report, run `pnpm report` to execute `scripts/generate_report.sh`, then fill in the generated [report/daily-report.md](file:///c:/MagandaTeam-Project/chatAI/report/daily-report.md) (Summary, Task Completed, Next Steps) in language a non-developer can follow.

## Dependencies to prefer

- Styling and UI: Nuxt UI (`@nuxt/ui`) + Tailwind CSS + Sass — already installed; do not add a competing component library or CSS framework.
- Validation: `zod` · HTTP: `$fetch` / `fetch` (built into Nuxt) · Testing: Vitest + `@nuxt/test-utils` + `@vue/test-utils`
- Auth: `nuxt-auth-utils` or custom server-side sessions (follow the existing pattern once auth is added)

## Agent configuration map

- Rules — `component/`: `nuxt-ui-components.md`, `styling.md`, `accessibility.md`
- Rules — `nuxt_core/`: `nuxt-core.md`, `typescript.md`, `testing.md`, `security.md`, `prisma.md`, `git.md`
- Rules — `nuxt_pages/`: `nuxt-pages.md`, `routing-and-navigation.md`, `data-fetching.md`, `authentication-and-authorization.md`, `page-performance.md`, `accessibility.md`, `testing.md`
- Rules — `nuxt_layers/`: `nuxt-layers.md`, `layer-boundaries.md`, `layer-configuration.md`, `layer-overrides.md`, `layer-security.md`, `layer-testing.md`
- Rules — `server_api/`: `server-api-endpoints.md`, `server-middleware.md`, `server-repository.md`, `server-validation.md`, `authentication-and-authorization.md`, `error-handling.md`, `server-testing.md`
- Rules — `system_design/`: `sass-architecture.md`, `nuxt-ui-integration.md`, `design-tokens.md`, `component-styling.md`, `accessibility-and-theming.md`
- Rules — `es-lint/`: `eslint-policy.md`, `eslint-fixing.md`, `eslint-suppression.md`, `code-quality.md`
- Skills — `base_core/`: `create-feature`, `create-api-endpoint`, `prisma-schema-change`, `debug-nuxt`, `docker-deploy`, `customize-nuxt-ui-theme`
- Skills — `nuxt_ui/`: `create-nuxt-ui-component`, `create-form-component`, `create-data-table`, `create-modal-or-drawer`, `audit-component-accessibility`
- Skills — `nuxt_pages/`: `create-nuxt-page`, `create-crud-page`, `create-authenticated-page`, `create-dashboard-page`, `create-form-page`, `refactor-page`, `audit-page`
- Skills — `nuxt_layers/`: `create-nuxt-layer`, `add-feature-to-layer`, `override-layer-component`, `extend-layer-configuration`, `create-shared-ui-layer`, `create-domain-layer`, `audit-nuxt-layers`
- Skills — `server_api/`: `create-api-endpoint`, `create-auth-endpoint`, `create-server-middleware`, `create-prisma-repository`, `create-server-validator`, `refactor-api-endpoint`, `audit-server-api`
- Skills — `styling/`: `setup-sass-with-nuxt-ui`, `create-scss-design-token`, `create-scss-mixin`, `create-styled-component`, `audit-style-consistency` (theming lives in `base_core/customize-nuxt-ui-theme`)
- Skills — `fix-eslint/`: `fix-eslint-errors`, `fix-eslint-in-file`, `fix-eslint-in-staged-files`, `investigate-eslint-config-error`, `review-eslint-suppression`
