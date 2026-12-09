# Component Styling

Rules for styling Vue components in `app/components/` and `app/pages/`. Tailwind utilities are the default; a scoped SCSS block is the exception, not the pattern.

## Order of preference

Try each in turn and stop at the first that works:

1. **Nuxt UI props** — `color`, `variant`, `size`. No CSS at all.
2. **Tailwind utilities in the template** — layout, spacing, typography, state.
3. **Semantic tokens in utilities** — `text-muted`, `bg-elevated`, `border-default`.
4. **`:ui` instance override** — when a utility cannot reach an internal slot.
5. **Slot replacement** — when the markup, not the class, must change.
6. **`<style scoped lang="scss">`** — only for what none of the above can express.

If you reach step 6, leave a one-line comment saying why.

## Scoped style blocks

```vue
<style scoped lang="scss">
// grid-template-areas has no Tailwind equivalent for this layout
.board {
  display: grid;
  grid-template-areas:
    'header header'
    'sidebar content';

  @include mq('lg') {
    grid-template-columns: 16rem 1fr;
  }
}
</style>
```

Rules:

- Always `scoped` and always `lang="scss"`. Unscoped component CSS is a review blocker.
- Import shared helpers with `@use '@/assets/scss/abstracts' as *;` — never a deep path into `base/`, `themes/`, or `components/`.
- Use the `mq()` mixin (or Tailwind prefixes) for breakpoints; never a raw `@media (min-width: 768px)`. The scale lives in `abstracts/`.
- Keep it short. If a block exceeds ~20 lines, the pattern is probably reusable — promote it to `app/assets/scss/components/` with an `app-` prefix.
- Use CSS variables (`var(--app-…)`) for anything themable; never a hard-coded hex or a palette variable inside a component block.

## `:deep()` is a last resort

Scoped styles do not reach a child component's internals. Use `:deep()` only when Nuxt UI exposes no prop, `ui` key, or slot for the change:

```vue
<style scoped lang="scss">
:deep(.some-third-party-node) {
  max-block-size: 60vh;
}
</style>
```

Prefer, in order: a Nuxt UI prop → `app.config.ts` slot override → `:ui` → `:deep()`. Document why `:deep()` was needed.

## Class order

Keep a stable order so diffs stay readable: **layout → spacing → typography → color → state**. The same order applies whether the classes are in a template or a promoted component class.

```vue
<template>
  <div class="flex flex-col gap-4 p-6 text-sm text-muted md:flex-row">
```

## Reusable classes

When a class string repeats across three or more templates, promote it:

- Plain Tailwind reuse → extract a component. That is usually the real answer.
- A rule Tailwind cannot express → add a class to `app/assets/scss/components/` with an `app-` prefix, then `@forward` it from that folder's `_index.scss`.

Do not build a shadow design system in `components/`. Nuxt UI owns primitives; `components/` holds only app-level compositions it cannot express.

## Dark mode and responsiveness

- Style mobile-first; scale up with `md:`, `lg:`.
- Themed surfaces use semantic tokens and need no `dark:` variant. Adding `dark:` for a token-backed surface is a smell.
- Anything you add must be checked in both themes and at a narrow viewport.

## Do / Do not

| Do | Do not |
| --- | --- |
| Reach for a Nuxt UI prop first | Style a Nuxt UI component from a parent with `:deep()` before trying `ui` |
| Use `mq()` or Tailwind prefixes | Write a literal `@media` query |
| Scope every component style block | Add a global rule from a component |
| Use `var(--app-…)` / Nuxt UI tokens | Use a hex value or `text-gray-500` for a themed surface |
| Promote a repeated class to a component | Copy the same class string into four templates |

## See also

- [component/styling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/component/styling.md) — Tailwind and Nuxt UI theming baseline.
- [sass-architecture.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/sass-architecture.md) — where a promoted class lives.
- Skill [create-styled-component](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/styling/create-styled-component/SKILL.md).
