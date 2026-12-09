---
name: override-layer-component
description: Override a component or behavior provided by a Nuxt layer, preferring extension through props, slots, composition, or configuration before replacing the file. Use when the user asks to override, replace, customize, or change how a layer component behaves in this app. Do not use to add a new component (use add-feature-to-layer) or to change Nuxt configuration (use extend-layer-configuration).
---

# Override a Layer Component

Change a layer component's behaviour with the smallest intervention that works, and document it.

## 1. Identify the original component

- Locate the component in its layer and read it in full.
- Record its public contract: props, emits, slots, models, and observable behavior.
- Note who else consumes it — an override with the same name affects every consumer of that name.

## 2. Determine whether an override is necessary

Escalate in this order, stopping at the first option that works:

1. **Configuration** — set a layer-provided option.
2. **Props / slots** — pass data or markup the component already accepts.
3. **Composition** — wrap the component and add behaviour.
4. **Override** — replace the file, only if the layer supports it.

- If configuration, props/slots, or composition solves it, do that instead and stop.
- Record why an override is required. See [layer-overrides.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-overrides.md).

## 3. Create the override in the correct place

- Place the same-named component in the **root app** (`app/components/`) or a higher-priority layer so Nuxt resolves it over the layer's version.
- Confirm priority: the root app always overrides layers; for `extends`, the first entry wins.

## 4. Preserve the public API

- Mirror the original's props, emits, slots, and default behavior exactly.
- Do not change the component's name, expected props, or emitted events without explicit approval — that is a breaking change.

## 5. Document the override

- Record what was overridden, where, why, which consumers are affected, and how to remove it.
- Add it to the consuming app's README or a short `OVERRIDES.md`.

## 6. Add regression tests

- Pin the overridden behavior and confirm the public API is intact.
- Mock dependencies; assert on user-visible output, not internals.

## 7. Verify in the root app

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

- Confirm the override renders correctly in the running app (`pnpm dev`) where applicable.

## 8. Report

Summarize the override, its reason, affected consumers, and the documented exit plan.

## Checklist

- [ ] Configuration, props/slots, and composition were tried first.
- [ ] The layer supports the extension point being used.
- [ ] The override lives in the root app or a higher-priority layer.
- [ ] The original public API (props/emits/slots) is preserved.
- [ ] The override and its reason are documented.
- [ ] Regression tests cover the overridden behavior.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass.
