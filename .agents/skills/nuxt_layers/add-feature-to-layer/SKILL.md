---
name: add-feature-to-layer
description: Add a component, composable, util, server route, or configuration to an existing Nuxt layer without breaking its boundaries or duplicating functionality. Use when the user asks to extend, add to, or implement a feature inside an existing layer. Do not use to create a brand-new layer (use create-nuxt-layer), to override a layer component (use override-layer-component), or to change layer configuration (use extend-layer-configuration).
---

# Add a Feature to a Layer

Add one feature to the correct layer, in the correct directory, without duplicating what exists or crossing a boundary.

## 1. Identify the target layer

- Use the ownership model in [layer-boundaries.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-boundaries.md) to pick the owning layer: `ui` for generic UI, `auth` for session/authz, `api`/`core` for shared server/data, `<domain>` for domain features.
- Decide explicitly whether the feature belongs in the layer or the **root app**. App-specific routes, copy, and deployment concerns stay in the root app.
- If no layer owns the concern and a layer is not justified, keep it in the root app.

## 2. Inspect existing conventions

- Read the target layer in full: directory layout, naming, typing style, README, and public API.
- Search the layer and the root app for an existing equivalent — reuse or extend it instead of adding a near-duplicate.

## 3. Create the feature in the correct directory

| Feature | Location |
| --- | --- |
| Component | `layers/<name>/app/components/<PascalCase>.vue` |
| Composable | `layers/<name>/app/composables/useThing.ts` |
| Util | `layers/<name>/app/utils/<thing>.ts` |
| Server route | `layers/<name>/server/api/<resource>.<method>.ts` |

- Type components (props/emits/slots) and composables fully. No `any`.

## 4. Use explicit imports across layers

- Import only another layer's public API.
- When auto-import ambiguity is possible, import explicitly rather than relying on the resolver.

## 5. Keep boundaries intact

- No import of another layer's internal files; no upward import to a domain layer or the root app.
- Keep server-only code in `server/`; never expose a database client to `app/`.
- Do not re-declare or shadow another layer's public component/composable/route.

## 6. Update the layer README and public API docs

- Add the new component/composable/util/route to the layer's public API list, with a usage note.
- Document any new configuration option or environment variable the feature reads.

## 7. Add or update tests

- Cover the new public API: behavior, not internals. Mock the database and external APIs.
- Follow [layer-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-testing.md).

## 8. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Never report the feature done while a root check fails.

## 9. Report

State the affected layer(s), the public API added, and the integration impact for consumers.

## Checklist

- [ ] The feature lives in the layer that owns the concern (or the root app).
- [ ] No equivalent already exists; nothing was duplicated.
- [ ] Naming, typing, and structure match the layer's conventions.
- [ ] Cross-layer imports are explicit and use public APIs only.
- [ ] The layer README and public API docs are updated.
- [ ] Tests cover the new public behavior; the database is mocked.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass.
