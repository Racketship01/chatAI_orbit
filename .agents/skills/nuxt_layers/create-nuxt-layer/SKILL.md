---
name: create-nuxt-layer
description: Create a new Nuxt layer under layers/<name>/ safely — first confirm a layer is justified, then scaffold nuxt.config.ts, README, and only the directories it needs, and verify with the existing pnpm checks. Use when the user asks to create, add, or scaffold a new Nuxt layer or a shared/extendable layer. Do not use to add a feature to an existing layer (use add-feature-to-layer), to override a layer component (use override-layer-component), to change layer configuration (use extend-layer-configuration), or when a plain single-app structure is enough.
---

# Create a Nuxt Layer

Create one layer with a single responsibility, a documented public API, and no duplicated code. Confirm the layer is justified before creating anything.

**Prerequisite:** Nuxt 4 with `app/` as srcDir. This repository currently has **no** `layers/` directory and no `extends` in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) — you are establishing the first pattern. See [nuxt-layers.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/nuxt-layers.md).

## 1. Gather the contract

Ask for or infer each item and write it down first:

| Input | Detail |
| --- | --- |
| Layer name | Lowercase, hyphenated, describes what it provides (`ui`, `auth`, `core`, `admin`) |
| Purpose | One paragraph, the single responsibility |
| Target consumers | Which apps/app-deps use it |
| Public API | Components, composables, utils, server routes, config it exposes |
| Dependencies | Other layers/packages it needs |
| Needs | Pages, components, composables, server routes, configuration |

If any item is ambiguous, ask rather than guessing.

## 2. Determine whether a layer is justified

- A layer is justified for: a reusable UI design system, shared auth, shared API/server utilities, a domain module, deployment-specific config, or a package shared by multiple apps.
- Do **not** create a layer for a single page, a one-off component, a temporary experiment, code used only by the root app, or config that fits the root `nuxt.config.ts`.
- If no justification exists, stop and say so — recommend keeping the code in the root app.

## 3. Inspect existing layers for overlap

- List `layers/` (empty today) and read the root `nuxt.config.ts` for `extends`.
- Search existing layers and the root app for anything the new layer would duplicate.
- If overlap exists, extend the existing layer instead of creating a parallel one — see [add-feature-to-layer](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/nuxt_layers/add-feature-to-layer/SKILL.md).

## 4. Create the layer directory

Place it at `layers/<layer-name>/` and create **only** the directories it needs. Base template:

```text
layers/example/
├── nuxt.config.ts
├── README.md
├── app/
│   ├── components/
│   ├── composables/
│   └── utils/
└── server/
    └── api/
```

## 5. Create the required nuxt.config.ts

Always create it, even if empty:

```ts
export default defineNuxtConfig({})
```

Add config only for keys the layer owns — see [layer-configuration.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-configuration.md).

## 6. Write the README

Document, per [nuxt-layers.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/nuxt-layers.md):

- Purpose
- Public API
- Dependencies
- Usage examples
- Configuration options
- Testing instructions

## 7. Scaffold only what is needed

- Create directories for the needs identified in step 1; skip the rest.
- Match root conventions: `PascalCase.vue`, `useThing.ts`, `kebab-case.vue`, `resource.method.ts`.

## 8. Add typed components, composables, utils, server routes

- Type every prop, emit, slot, and return value. No `any`; no non-null assertions to silence errors.
- Keep server-only code in `server/`; never import a database client from `app/`.
- Follow [layer-boundaries.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-boundaries.md) for what belongs in the layer.

## 9. Avoid circular dependencies

- Model dependencies as a directed graph; verify the new layer introduces no cycle.
- Depend only on public APIs of lower (more generic) layers.

## 10. Register the layer only if needed

- A folder under `layers/` is auto-registered. Add an `extends` entry only when explicit order/priority is required — first entry wins.

## 11. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Do not report the layer done while a check fails.

## 12. Report

Summarize the layer's public API, its registration/priority, and the integration steps a consumer must take.

## Checklist

- [ ] A layer is genuinely justified; no simpler root-app option works.
- [ ] No overlap with an existing layer.
- [ ] `layers/<name>/nuxt.config.ts` exists (even empty) and is valid.
- [ ] `README.md` documents purpose, API, dependencies, usage, config, testing.
- [ ] Only required directories exist; code follows root naming conventions.
- [ ] Public API is typed; no `any`.
- [ ] No circular dependencies; cross-layer imports use public APIs.
- [ ] Registration is automatic, or explicit when order matters.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass.
