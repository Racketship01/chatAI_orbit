---
name: audit-nuxt-layers
description: Audit a Nuxt layer architecture for maintainability and correctness — missing config/READMEs, duplicate code, circular or unclear dependencies, misplaced root-app code, unsafe overrides, config conflicts, secrets, client-side database access, and missing authorization — and produce a prioritized remediation plan. Use when the user asks to review, audit, or assess layer structure, boundaries, or layer health. Report first; apply fixes only after presenting findings.
---

# Audit Nuxt Layers

Review the layer architecture and report findings before changing anything. This is a read-only audit unless the user approves fixes.

## 1. Read the governing rules

Read all six rule files under `.agents/rules/nuxt_layers/` and [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md) before judging anything.

## 2. Inventory the layers

- List every layer under `layers/`, its purpose, and its public API (from its README).
- Record the registration and priority: `extends` order (first wins) and auto `layers/*` (alphabetical, `Z` > `A`).
- Note the root app's role and the root `nuxt.config.ts` overrides.

## 3. Check structural completeness

- Every layer has a valid `nuxt.config.ts`.
- Every layer has a `README.md` documenting purpose, API, dependencies, usage, config, testing.

## 4. Detect duplication

- Same-named or near-duplicate components, composables, utils, and server routes across layers or with the root app.
- Shared types/DTOs/constants defined in more than one place.

## 5. Detect dependency problems

- Circular or unclear cross-layer dependencies.
- Imports of another layer's internal files by path.
- Upward imports (a shared layer importing a domain layer or the root app).

## 6. Detect misplaced code

- Root-app-specific routes, copy, deployment config, or single-use code living in a shared layer.
- Layer code that references a specific app's domain, branding, or routes.

## 7. Detect overrides and configuration issues

- Unsafe or undocumented overrides; same-name component overrides without justification.
- Server-route overrides without a compatibility plan.
- Duplicated/conflicting configuration: `modules`, `css`, `extends`, aliases, `runtimeConfig`, `nitro`.

## 8. Detect security issues

- Secrets or `.env` values committed or hard-coded; secrets in `runtimeConfig.public`.
- Client-side database access (Prisma imported into `app/`).
- Missing per-request/per-record authorization in server routes.
- Broad public APIs exposing admin/privileged operations.

## 9. Produce a prioritized remediation plan

Report findings first, in this table, before editing anything:

| Priority | Finding | Rule | Fix | Effort |
| --- | --- | --- | --- | --- |
| P0 | e.g. Prisma imported into `app/` | layer-security.md | Move to `server/` route | M |
| P1 | e.g. duplicated `UserCard` in two layers | layer-boundaries.md | Reconcile into `ui` | S |
| P2 | e.g. missing layer README | nuxt-layers.md | Add README | S |

- P0 = security/correctness, P1 = maintainability/duplication, P2 = polish/documentation.

## 10. Apply fixes only after approval

- Present the plan and wait. Apply only the fixes the user approves, smallest scope first.
- After approved fixes, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`.

## Checklist

- [ ] All six layer rules and AGENTS.md were read first.
- [ ] Every layer's purpose, API, registration, and priority are inventoried.
- [ ] Missing `nuxt.config.ts` / READMEs are flagged.
- [ ] Duplicate components, composables, utils, and server routes are flagged.
- [ ] Circular/unclear dependencies and misplaced root-app code are flagged.
- [ ] Unsafe overrides and config conflicts are flagged.
- [ ] Secrets, client-side DB access, and missing authorization are flagged.
- [ ] A prioritized remediation table is presented before any change.
- [ ] Fixes are applied only after approval, then verified with pnpm checks.
