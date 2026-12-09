# Nuxt Layer Rules

Nuxt layers let one Nuxt project extend another: components, composables, layouts, middleware, pages, plugins, utils, app config, server endpoints, and Nuxt configuration are all inherited. **This repository is a single-layer application today** — there is no `layers/` directory and no `extends` entry in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts). Create a layer only when a real reuse, domain, deployment, or team-boundary need exists — never for a single page, a one-off component, a temporary experiment, or code used only by the root app.

## Directory structure

A layer is a folder under `layers/<name>/` that mirrors the Nuxt app structure:

```text
layers/<name>/
├── nuxt.config.ts        Required, even if empty
├── README.md             Required: purpose, API, deps, usage
├── app/                  Layer-scoped application code (Nuxt 4 srcDir)
│   ├── components/
│   ├── composables/
│   ├── utils/
│   ├── layouts/
│   ├── middleware/
│   └── pages/
└── server/               Server-only code
    ├── api/
    ├── middleware/
    └── utils/
```

- Create only the directories the layer actually needs; an unused folder is dead weight.
- Match the root app's conventions inside the layer: `PascalCase.vue` components, `useThing.ts` composables, `kebab-case.vue` pages, `resource.method.ts` server routes.

## Required nuxt.config.ts

- Every layer must contain a `nuxt.config.ts`, even if it configures nothing — its absence makes the layer ambiguous to tooling and readers.

```ts
export default defineNuxtConfig({})
```

- Keep the layer's configuration additive and self-contained. See [layer-configuration.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-configuration.md).

## Registration and priority

Two mechanisms register a layer; know which one is in play before relying on precedence.

- **Automatic registration** — every folder under `layers/` is extended automatically; no `extends` entry is needed.
- **Explicit `extends`** — list layers (local paths, packages, or a git repo) in the root [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts).

```ts
export default defineNuxtConfig({
  extends: ['../base', '@org/shared-ui'],
})
```

- **Priority** — the **first** entry in `extends` has the **highest** priority and wins conflicts.
- **Automatic `layers/` order** — folders are applied **alphabetically**, and a later letter has higher priority: `layers/Z` overrides `layers/A`.

| Mechanism | Order | Highest priority |
| --- | --- | --- |
| `extends: [...]` | As written | First entry |
| Auto `layers/*` | Alphabetical | Last letter (`Z` > `A`) |
| Root app | Always last | The root app itself |

- The root app always overrides every layer; a layer cannot force a value onto the root app.
- Do not depend on alphabetical order by accident — when order matters, register explicitly with `extends`.

## Naming conventions

- Lowercase, hyphenated folder names that describe the responsibility: `ui`, `auth`, `api`, `admin`, `billing`.
- One responsibility per layer. If you cannot name it in two words, it is doing too much.
- Never name a layer after a consumer (`app-a-layer`); name it after what it provides.

## README requirements

Every layer's `README.md` documents:

- **Purpose** — one paragraph, the single responsibility.
- **Public API** — the components, composables, utils, server routes, and config it exposes.
- **Dependencies** — the other layers or packages it relies on.
- **Usage** — a minimal example of consuming the layer.
- **Configuration** — the options it reads and their defaults.
- **Testing** — how to run its tests.

## Dependency rules

- Depend on a layer's **public API only**; never import its private files by path.
- Keep cross-layer dependencies explicit and minimal; model them as a directed graph with no cycles.
- Prefer a shared `core`/`api` layer over layers importing each other sideways.

## Circular dependencies

- Forbid cycles: `A → B → A` is never allowed, directly or transitively.
- When two layers need each other, extract the shared part into a third layer both depend on.
- Before adding a cross-layer import, check that it does not close a loop — see [audit-nuxt-layers](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/nuxt_layers/audit-nuxt-layers/SKILL.md).

## Keeping root-app code out of layers

- Root-app-specific routes, layouts, page copy, deployment configuration, and single-use code stay in the root app.
- Moving root-app code into a shared layer requires explicit approval — see [layer-boundaries.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-boundaries.md).
- A layer must never reference a specific application's routes, domain models, or branding.

## Checklist

- [ ] The layer exists only for a real reuse, domain, deployment, or team boundary.
- [ ] The layer has a `nuxt.config.ts` (even empty) and a `README.md`.
- [ ] The layer has one clear responsibility and a predictable public API.
- [ ] Registration is explicit when order matters; auto `layers/` order is otherwise understood.
- [ ] No circular dependencies; cross-layer imports are explicit and go through public APIs.
- [ ] No root-app-specific code, secrets, or environment values live in the layer.
