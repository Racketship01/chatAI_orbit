# Layer Configuration Rules

Nuxt merges configuration from every layer and the root app. Unclear ownership of a config key causes silent conflicts, duplicated modules, and broken builds. These rules decide where each key belongs and how changes are merged.

## Root nuxt.config.ts

Belongs in the root [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts):

- Application identity and deployment inputs: `app.head`, `routeRules`, `nitro` presets, platform env wiring.
- Which layers are extended and in what order (`extends`).
- Modules only the application needs.
- Anything specific to this app's data sources or hosting.

## Layer nuxt.config.ts

Belongs in a layer's `nuxt.config.ts`:

- `modules` the layer's code requires to function (declare the dependency in the layer's `package.json` too).
- `components`, `composables`, and `imports` configuration the layer needs to expose its API.
- `css` the layer contributes, if it is genuinely part of the layer's UI.
- `runtimeConfig` defaults the layer expects (with real values supplied by the root app).

```ts
export default defineNuxtConfig({
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
})
```

## Merge behavior

- Nuxt deep-merges configuration; the highest-priority layer and then the root app win.
- Arrays (e.g. `modules`, `css`, `extends`) generally **concatenate** rather than replace — a duplicated entry runs twice.
- Prefer **additive** changes. A layer should add capability, not overwrite the app's intent.
- Never rely on merge order you did not verify; inspect the effective config when a value surprises you.

## Module configuration

- Register a module **once**, in the layer that owns the capability. Do not re-register `@nuxt/ui` in every layer.
- Module options go in the `modules` array entry or the module's keyed config, not duplicated across layers.
- Confirm versions are compatible across layers before adding a module to a shared layer.

## Environment variables

- Read env through `runtimeConfig` sourced from `process.env`; never hard-code values in a layer.
- `runtimeConfig.public` is browser-visible — nothing secret goes there.
- A layer provides **defaults and the shape**; the root app supplies real values per environment.
- Document every variable a layer reads in its README.

## Avoiding conflicts

- Before adding a config key, grep every layer and the root config for the same key.
- Do not duplicate `css` entries, `modules`, `extends`, aliases, or `nitro` rules across layers.
- Avoid redefining another layer's alias or `runtimeConfig` key; extend the owner instead.

## Documenting configuration changes

- Record what changed, in which layer, and why — in the layer README and the commit message.
- Note any key that affects rendering, deployment, or security in the change report.
- Update the root config only when the change is genuinely application-level.

## Checklist

- [ ] Each config key has exactly one owner (root app or a specific layer).
- [ ] App-identity and deployment keys live in the root config.
- [ ] A module is registered once; arrays are not duplicated.
- [ ] Env values flow through `runtimeConfig`; no secret in `runtimeConfig.public`.
- [ ] Configuration changes are additive and documented in the layer README.
