---
name: debug-nuxt
description: Diagnose Nuxt build, SSR, hydration, API, Prisma, Docker, and runtime errors in this Nuxt 4 app, from reproduction through root cause to the smallest safe fix. Use when the user reports an error, crash, blank page, hydration warning, 500 response, or a build or container that fails. Do not use for adding features (use create-feature) or when the user has already identified an exact code change to make.
---

# Debug Nuxt

Find the cause before changing code. One hypothesis at a time, verified by evidence.

## 1. Reproduce

- Get the exact command and the exact error text. Do not work from a paraphrase.
- Reproduce it yourself when possible. A bug you cannot reproduce is a bug you will fix by guessing.
- Record the environment: dev or production build, `pnpm dev` or `pnpm preview`, Node version, and whether Docker is involved.
- Note whether it is deterministic. Intermittent failures point at races, caching, or environment differences.

If it cannot be reproduced, say so and ask for the failing command, the full stack trace, and the environment.

## 2. Classify

| Class | Signals | Where to look |
| --- | --- | --- |
| Build-time | Fails at `pnpm build`; module, resolver, or transform errors | `nuxt.config.ts`, module compatibility, imports |
| Server / SSR | `500` responses, terminal stack traces, blank SSR HTML | `server/`, Nitro output, `runtimeConfig` |
| Hydration | Console warnings about mismatched content | Template branches on client-only values |
| Client runtime | Errors only in the browser console after load | `app/`, lifecycle hooks, `window` usage |
| API | Wrong status, malformed payload, CORS | `server/api/`, validation, auth |
| Prisma | `P1xxx` / `P2xxx` codes, connection errors | `schema.prisma`, `DATABASE_URL`, client generation |
| Docker | Runs locally but not in the container | Dockerfile, env passing, `.output/` |

State the class before investigating. It decides where to look and prevents unrelated edits.

## 3. Gather evidence

Read the actual error, in full, in the terminal or browser console. Then:

- **Server / SSR** — the terminal running `pnpm dev`. Nitro logs the server-side stack trace there, not in the browser.
- **Hydration** — the browser console, plus the rendered HTML source versus the hydrated DOM.
- **Build** — run `pnpm build` directly to get the failing module and line rather than the dev-overlay summary.
- **Environment** — confirm which variables are actually set. Compare against `.env.example` if one exists (it does not yet). A missing `DATABASE_URL` or session password produces misleading downstream errors.
- **Prisma** — was the client regenerated after the last schema change? A stale client produces type and runtime mismatches that look like schema bugs.
- **Nuxt config** — check [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) for module registration, `runtimeConfig`, and `compatibilityDate`. Config changes are not reliably hot-reloaded; restart the dev server before concluding anything.
- **Docker** — inspect container logs, then check whether env vars and `.output/` are actually present in the image.

Change one variable at a time and re-test. If you cannot gather evidence for a hypothesis, that hypothesis is not ready to act on.

## 4. Common causes in this stack

- **Hydration mismatch** — `Date.now()`, `Math.random()`, locale or timezone formatting, or a template branching on `import.meta.client`. Render a stable value, then update after mount.
- **`window` / `localStorage` during SSR** — move access into `onMounted`, a `.client.ts` plugin, or `<ClientOnly>`.
- **Double request on load** — `$fetch()` or `useAsyncData()` called in a way that runs on both server and client without a stable `key`.
- **Auto-import not resolving** — the file is not in `app/components/`, `app/composables/`, or `app/utils/`, or the filename does not follow the convention.
- **Env var undefined in production** — a value read from `process.env` that is not declared in `runtimeConfig`, so it is absent from the built server bundle.
- **Secret reaching the client** — a secret placed under `runtimeConfig.public`. Treat as a security bug, not a display bug.
- **Prisma client not generated** — `@prisma/client` was not regenerated after a schema change, or `postinstall` did not run in the container.
- **Prisma connection failure** — wrong or quoted `DATABASE_URL`, the database unreachable from the container network, or connection exhaustion from a client instantiated per request.
- **Module incompatibility** — an older module against Nuxt 4. Check its Nuxt 4 support before assuming your own code is at fault.
- **Docker env missing** — `.env` was relied on but never passed at runtime; the image should receive configuration only via runtime env.
- **Stale build artifacts** — `.nuxt/`, `.output/`, or `.nitro/` out of date. Regenerate rather than editing them.

## 5. Propose the smallest fix

- Fix the root cause, not the symptom. Do not widen a type, add `try/catch`, or disable a check to silence an error.
- Change as little as possible. Do not refactor while debugging.
- If several fixes are plausible, explain the trade-offs and let the user choose.
- If the real fix requires a larger change, say so explicitly instead of applying a workaround that hides the problem.
- If the root cause is a missing dependency or an unconfigured environment, report that rather than coding around it.

## 6. Verify

- Re-run the original reproduction and confirm the actual symptom is gone.
- Run the checks that exist in `package.json` — today `pnpm build`.
- For SSR or hydration issues, verify in a production build with `pnpm preview`; dev-mode behavior differs.
- For environment issues, verify the failure mode is fixed, not just masked.
- Confirm no new warnings appeared in the terminal or browser console.

## 7. Report

- The symptom as reported.
- The classification and the evidence that established the root cause.
- The fix, with file paths.
- How it was verified.
- Any related risk left unaddressed.

## Rules

- Do not edit generated directories: `.nuxt/`, `.output/`, `.nitro/`.
- Do not disable a lint, type, or validation check to make an error disappear.
- Do not guess. If evidence is insufficient, gather more or ask.
- Do not make unrelated changes while debugging.
