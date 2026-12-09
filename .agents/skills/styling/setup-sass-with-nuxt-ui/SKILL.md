---
name: setup-sass-with-nuxt-ui
description: Set up or verify the Sass authoring layer alongside Nuxt UI and Tailwind CSS in this Nuxt 4 app — install sass, register app/assets/scss/main.scss as a second css entry in nuxt.config.ts, scaffold the abstracts/base/themes/components folders, and confirm the build compiles both entries in the right order. Use when the user asks to add SCSS support, wire Sass into Nuxt, restructure the styles folder, or verify the styling pipeline. Do not use to change a theme color or the primary hue (use customize-nuxt-ui-theme) or to build a single styled component (use create-styled-component).
---

# Set Up Sass with Nuxt UI

Wire Sass as an authoring layer on top of Nuxt UI and Tailwind, without making Sass parse Tailwind's or Nuxt UI's own stylesheets.

**Prerequisite:** [@nuxt/ui](file:///c:/MagandaTeam-Project/chatAI/package.json) is installed and registered in the `modules` array of [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts), and [app/assets/css/main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css) exists with `@import 'tailwindcss';` and `@import '@nuxt/ui';`. If any of these is missing, stop and report it.

**Why two entries:** Tailwind v4 is compiled from `.css` with its own directives (`@layer theme`, `@theme default`, `@custom-variant`, `@source`), and Nuxt UI's stylesheet uses `@import "#build/ui.css"`. These are not Sass-safe. Sass must own a separate file. See [sass-architecture.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/sass-architecture.md).

## 1. Reconcile the current state

Read before changing anything:

- [package.json](file:///c:/MagandaTeam-Project/chatAI/package.json) — is `sass` already in `devDependencies`?
- [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) — what does the `css` array contain today?
- `app/assets/scss/` — does the folder tree exist, and which layers are present?

Report what you found and what is missing before editing.

## 2. Install Sass

```
pnpm add -D sass
```

Use the repo's pnpm settings (hoisted linker, in-repo store/cache) if the default install hits permission errors. Never add a second lockfile.

## 3. Scaffold the layers

Create only the files that are missing. The target tree:

```
app/assets/scss/
  main.scss        Entry; @use of the layers below, in cascade order.
  abstracts/
    _variables.scss   Compile-time maps.
    _functions.scss   Map lookups that @error on a bad key.
    _mixins.scss      Reusable mixins.
    _index.scss       @forward each of the above.
  base/
    _reset.scss       Global element reset.
    _typography.scss  Element typography.
    _index.scss
  themes/
    _light.scss       App CSS variables for .light.
    _dark.scss        App CSS variables for .dark.
    _index.scss
  components/
    _index.scss       Empty until a class is reused.
```

`main.scss` contains `@use` statements only:

```scss
@use 'base';
@use 'themes';
@use 'components';
```

It must **not** `@use 'tailwindcss'` or `@use '@nuxt/ui'`.

## 4. Register the second entry

The `css` array in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) must list `main.css` first and `main.scss` second. Order is the cascade:

```ts
css: ['~/assets/css/main.css', '~/assets/scss/main.scss'],
```

Do not reorder and do not merge the two entries.

## 5. Verify

1. `pnpm build` — this is the real test. A Sass syntax error surfaces here, because Nuxt pipes both `css` entries through Vite.
2. Confirm the emitted bundle contains a rule from `base/_typography.scss` (for example the `body` color from `var(--ui-text)`), proving the Sass layer compiled and landed after Tailwind.
3. `pnpm lint` and `pnpm typecheck` pass.

## 6. Report

State: the resulting file tree, the two `css` entries and their order, the `sass` version, and the build result.

## Guardrails

- Never add a second stylesheet entry beyond the two above.
- Never let a `main.scss` layer import Tailwind or Nuxt UI.
- Never edit generated output (`.nuxt/`, `.output/`).
