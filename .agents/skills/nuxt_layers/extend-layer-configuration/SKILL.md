---
name: extend-layer-configuration
description: Extend or override Nuxt configuration from a layer additively, without duplicating modules, aliases, CSS entries, runtime config, or Nitro settings. Use when the user asks to change nuxt.config.ts in a layered setup, register a module from a layer, or wire runtime/environment configuration across layers. Do not use to add a component or feature (use add-feature-to-layer) or to override a component (use override-layer-component).
---

# Extend Layer Configuration

Change Nuxt configuration for a layered project additively, with exactly one owner per key.

## 1. Read the current configuration

- Read the root [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) and every layer's `nuxt.config.ts`.
- Note what is already set: `modules`, `css`, `extends`, `runtimeConfig`, aliases, `nitro`.
- Confirm which layer owns the key you are about to change.

## 2. Identify the key and its merge behavior

- Nuxt deep-merges; the highest-priority layer then the root app win.
- Arrays (`modules`, `css`, `extends`) generally concatenate — a duplicate entry runs twice.
- Decide the correct owner using [layer-configuration.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-configuration.md).

## 3. Prefer additive changes

- Add capability rather than overwrite the app's intent.
- Do not remove or redefine a key another layer owns; extend the owner instead.

## 4. Avoid duplicates and conflicts

- Do not register the same module twice or repeat `css`, `extends`, aliases, or `nitro` rules across layers.
- Grep every layer and the root config for the key before adding it.

## 5. Handle environment variables correctly

- Read env through `runtimeConfig` sourced from `process.env`; never hard-code values in a layer.
- Keep secrets out of `runtimeConfig.public`.
- A layer provides defaults/shape; the root app supplies real values per environment.

## 6. Document the change

- Record what changed, in which layer, and why — in the layer README and the commit message.
- Flag any key affecting rendering, deployment, or security.

## 7. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm build
```

- Confirm the root app builds **and** runs (`pnpm dev`) with the new configuration.
- Confirm no layer duplicate was introduced.

## 8. Warn before risky changes

- Before changing `nitro`, rendering mode, security headers, or deployment-related config, warn the user and wait for confirmation.

## Checklist

- [ ] The config key has exactly one owner.
- [ ] The change is additive; no layer value was clobbered.
- [ ] No module, `css`, `extends`, alias, or `nitro` entry is duplicated.
- [ ] Env values flow through `runtimeConfig`; nothing secret in `runtimeConfig.public`.
- [ ] The change is documented in the layer README.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm build` pass and `pnpm dev` runs.
- [ ] Deployment/rendering/security changes were flagged and approved first.
