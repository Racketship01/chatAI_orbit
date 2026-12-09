---
name: customize-nuxt-ui-theme
description: Change the appearance of Nuxt UI components in this Nuxt 4 app safely by choosing the correct layer (the app.config.ts theme block, CSS variables in main.css, app-owned tokens in the Sass themes layer, an instance ui prop or class, or a slot), aliasing semantic colors instead of hard-coding values, preserving dark mode and accessibility, and documenting the result. Use when the user asks to restyle Nuxt UI, change the primary or brand color, adjust radius or default variants, or fix a component's appearance. Do not use for building a feature or interactive workflow (use create-feature or create-modal-or-drawer) or for a runtime bug unrelated to theming (use debug-nuxt).
---

# Customize the Nuxt UI Theme

Change appearance at the right layer, through documented configuration, without forking component source.

**Prerequisite:** `@nuxt/ui` must be installed (`pnpm add @nuxt/ui`) and registered in the `modules` array of [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts), and [app/assets/css/main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css) must exist with the Tailwind and Nuxt UI imports. If any of these is missing, stop and report it — never hand-write a substitute theme.

**Sass layer (optional but present in this repo):** `sass` is installed and [app/assets/scss/main.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/main.scss) is registered as a second `css` entry after `main.css`. It is the right home for app-owned runtime tokens — [themes/_light.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/themes/_light.scss) and [themes/_dark.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/themes/_dark.scss) — and for shared mixins in [abstracts/](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/abstracts/_index.scss). Sass must never import Tailwind or Nuxt UI ([sass-architecture.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/sass-architecture.md)). If the layer is absent, theming still works with `app.config.ts` and `main.css` alone.

## 1. Reconnaissance first

Read the current state before editing anything, and report what you found.

- Read [app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts) and note the existing `ui` block.
- Read [app/assets/css/main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css) and note existing CSS variables and imports.
- Read [app/assets/scss/themes/_light.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/themes/_light.scss) and [_dark.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/themes/_dark.scss) and note app-owned `--app-*` variables (each must exist in both).
- Read the `ui`, `css`, and `modules` entries in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) and confirm `main.css` precedes `main.scss` in `css`.
- Search `app/` for existing `ui` prop usage and hard-coded color utilities so the change does not fight an override:

```
Grep: ":ui=" across app/
Grep: color utility classes (bg-, text-, border- followed by a palette name) across app/
```

- State what you found: which overrides exist, which layer they live in, and whether the requested change conflicts with one. Do not edit before this report.

## 2. Choose the correct layer

| Change | Layer |
| --- | --- |
| Project-wide color, radius, or default component variant | The `ui` block in [app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts) |
| Brand design tokens, CSS variables, global base styles | [app/assets/css/main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css) |
| App-owned runtime tokens for light/dark, shared Sass helpers | [app/assets/scss/main.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/main.scss) — `themes/` for variables, `abstracts/` for mixins |
| One instance that intentionally differs from the standard | The `ui` prop or `class` on that instance |
| Different DOM structure for a component | A slot on that component |

- Prefer the highest layer that solves the problem: project-wide before instance-level.
- Use an instance-level override only for a deliberate visual exception; if you need it in two or more places, move it up to `app.config.ts`.
- Change structure only through slots, never by copying component source.
- Reach for Sass only for what `app.config.ts` and `main.css` cannot express: an app-owned runtime variable, or a mixin reused in several components. Never use Sass to patch a Nuxt UI rule or to re-implement Tailwind.

## 3. Change colors through semantic aliases

- Alias Nuxt UI's semantic colors (`primary`, `secondary`, `success`, `warning`, `error`, `neutral`) to available Tailwind palettes in the `ui.colors` block of `app.config.ts`. Do not hard-code hex values in components.
- After aliasing, consume semantic tokens in markup: `text-default`, `text-muted`, `text-inverted`, `bg-elevated`, `bg-muted`, `border-default`, `text-primary`, `text-error`.
- Use Nuxt UI's semantic tokens instead of palette utilities such as `bg-gray-900` or `text-blue-500`.
- Keep brand-level values that must apply outside component classes (logos, meta theme color, plain HTML) as CSS variables in `main.css`.
- Put app-owned runtime values that need a real light/dark pair in the Sass `themes/` files as `--app-*` variables and add both scopes. Never redeclare a `--ui-*` variable anywhere.
- Verify the exact token and block names against the installed package before writing them.

## 4. Use variants before arbitrary classes

- Prefer the documented `color`, `variant`, and `size` props to express intentional state-based styling.
- Reach for an arbitrary class or the `ui` prop only when no variant expresses the intent.
- Keep variant usage consistent: the same semantic meaning uses the same color across the app.
- Do not invent new variants; override an existing variant's slots in `app.config.ts` only when the built-in set does not fit.

## 5. Preserve accessibility and dark mode

- Check contrast for the changed colors in both light and dark mode; meet WCAG AA for text (4.5:1 body, 3:1 large text) and 3:1 for UI boundaries.
- Never encode meaning in color alone — pair state colors with an icon or text.
- Confirm the override did not remove focus-visible styling or hover/focus states; tab through the affected components.
- Confirm interactive targets keep an adequate size and a visible boundary in both themes.

## 6. Do not fork or vendor Nuxt UI

- Do not copy Nuxt UI component source into `app/components/`.
- Do not patch files under `node_modules/`.
- Do not shadow a Nuxt UI component name with a local component of the same name.
- If a requirement cannot be met through configuration, slots, or supported props, report it as a limitation instead of forking.

## 7. Document the change

Record, for the review:

- Files changed, with paths.
- Components affected.
- The variants and tokens that are now the project standard.
- Any visual regression the reviewer must check by hand.

## 8. Example: app.config.ts theme block

Example only — verify names against the installed package.

```ts
// app.config.ts
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'emerald',
      secondary: 'violet',
      success: 'green',
      warning: 'amber',
      error: 'red',
      neutral: 'slate',
    },
    button: {
      defaultVariants: {
        size: 'md',
      },
    },
  },
})
```

## 9. Example: replacing hard-coded utilities with semantic tokens

Before — palette utilities and manual dark-mode variants:

```vue
<!-- app/components/EmptyState.vue -->
<template>
  <div class="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
    <p class="text-gray-500 dark:text-gray-400">No items yet.</p>
  </div>
</template>
```

After — semantic tokens that follow the theme and dark mode automatically:

```vue
<!-- app/components/EmptyState.vue -->
<template>
  <div class="rounded-lg border border-default bg-elevated p-4">
    <p class="text-muted">No items yet.</p>
  </div>
</template>
```

- The second version has no light/dark duplication and no hard-coded palette; changing `primary` or `neutral` in `app.config.ts` restyles it.

## 10. Validation checklist

- [ ] The correct layer was chosen (config, CSS variables, Sass `themes/` tokens, instance `ui` prop/class, or slot).
- [ ] No hard-coded color utilities or hex values remain in the changed components.
- [ ] Any `--app-*` variable added is paired in both `_light.scss` and `_dark.scss`, and no `--ui-*` variable was redeclared.
- [ ] Both light and dark mode were checked.
- [ ] Contrast was verified for the changed colors.
- [ ] Focus, hover, and disabled states are intact.
- [ ] No file under `node_modules/` was edited; no component was forked.
- [ ] The change is documented (files, components, new standard variants/tokens, regressions to check).

## 11. Verify

- Run `pnpm lint`, `pnpm typecheck`, and `pnpm test`.
- Run `pnpm build` — theme changes can break the Tailwind/CSS build, the Sass layer, or the generated theme types. This is the check that proves `main.scss` still compiles after a token edit.
- Do not report the change as done while a check fails.
