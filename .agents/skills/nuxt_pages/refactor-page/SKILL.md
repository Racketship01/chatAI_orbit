---
name: refactor-page
description: Restructure an existing Nuxt page without changing its behavior — extract repeated UI into app/components/, reusable logic into app/composables/, move data access into server/, and preserve route paths, props, emits, URLs, and user-visible behavior while re-running lint, typecheck, and tests. Use when the user asks to clean up, split, simplify, or reorganize an existing page. Do not use to add a new route (use create-nuxt-page) or to review a page for problems without changing it (use audit-page).
---

# Refactor a Page

Improve a page's structure while keeping its behavior identical. This is a behavior-preserving change: if a user cannot tell the difference, the refactor is correct.

**Prerequisite:** Read [nuxt-pages.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/nuxt-pages.md) first. This repository has no `app/pages/` yet; if the target page does not exist, stop and report rather than inventing one.

## 1. Read the page and list its responsibilities

- Read the page in full, then write down every responsibility it holds: routing, layout, data fetching, state, rendering sections, side effects, formatting.
- Note its current size (lines) and which responsibilities belong in another layer.

## 2. Identify extraction candidates

| Smell | Target layer |
| --- | --- |
| Repeated markup, or a self-contained section | `app/components/` (`PascalCase.vue`, typed props/emits/slots) |
| Reusable reactive logic, or a second `useFetch` orchestration | `app/composables/` (`useThing.ts`) |
| Prisma, a database client, or a secret | `server/` |
| Formatting helpers used in more than one place | `app/utils/` or a composable |
| Inline constants, magic numbers | a named constant at module scope |

- Do not extract trivial one-off markup; that adds indirection without benefit.

## 3. Extract components

- Move a section into `app/components/<Name>.vue`; type its props, emits, and slots.
- Forward `class` and a `ui` prop so the caller can still restyle it; keep the wrapper thin. See [nuxt-ui-components.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/component/nuxt-ui-components.md).
- Pass data down via props; do not let the child re-fetch what the page already has.

## 4. Extract composables

- Move reusable reactive logic into `app/composables/use<Thing>.ts` and return a typed object.
- Keep page-specific logic inline; promote only what a second caller needs, per [nuxt-pages.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/nuxt-pages.md).

## 5. Move data access to the server

- If the page reaches a database, a secret, or a privileged call, move it into a `server/api/` route and call that route from the page. See [data-fetching.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/data-fetching.md).
- Never leave Prisma or secret access in client code after the refactor.

## 6. Preserve behavior

- Do not change the route path, the file's route-resolving name, or any URL.
- Preserve props, emits, slots, and the user-visible output exactly, including loading, empty, and error states.
- Do not change copy, ordering, or styling as part of a structural refactor; raise those separately.
- Keep the same data-fetching keys, so caching behavior does not shift.

## 7. Add or update tests

- If the page has tests, they must still pass unchanged — that is the proof the behavior is preserved.
- If it has none and carries real behavior, add focused tests under `tests/pages/` before or immediately after the change. See [testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/testing.md).

## 8. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
```

- Keep the page under 300 lines after the refactor.
- If any check fails, fix the refactor — do not weaken the check or disable a rule.

## 9. Report

Summarize: what moved and where, the page's line count before and after, the tests that prove behavior is unchanged, and any behavioral difference (there should be none — flag it explicitly if there is).

## Checklist

- [ ] Every responsibility of the page is identified and placed in the right layer.
- [ ] Reusable UI moved to `app/components/` with typed props/emits/slots.
- [ ] Reusable logic moved to `app/composables/`.
- [ ] Data access moved to `server/`; no Prisma or secret in client code.
- [ ] Route path, props, emits, slots, and user-visible behavior are unchanged.
- [ ] Existing tests still pass; new tests added where behavior was untested.
- [ ] The page is under 300 lines after the refactor.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
