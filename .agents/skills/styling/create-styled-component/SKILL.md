---
name: create-styled-component
description: Style a Vue component in this project by escalating through the correct layers — Nuxt UI props and variants, Tailwind utilities with semantic tokens, a ui instance override or slot, and only then a scoped SCSS block for what none of those can express. Use when the user asks to style, restyle, or lay out a component, add custom CSS to a component, or fix a component's appearance that a Nuxt UI prop cannot cover. Do not use to change project-wide theming (use customize-nuxt-ui-theme) or to add a reusable SCSS mixin (use create-scss-mixin).
---

# Create a Styled Component

Style at the narrowest layer that works. A scoped SCSS block is the last resort, not the first tool.

## 1. Read before writing

- Read the component file in `app/components/`.
- If it wraps a Nuxt UI component, read that component's real props, slots, and variants in `node_modules/@nuxt/ui/`. Do not code from memory — the API changes between versions.
- Read [component-styling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/component-styling.md).

## 2. Escalate through the layers

Stop at the first layer that expresses the change:

1. **Nuxt UI props** — `color="error"`, `variant="outline"`, `size="lg"`. Express intent here.
2. **Tailwind utilities in the template** — layout, spacing, typography, state. Order: layout → spacing → typography → color → state.
3. **Semantic tokens** — `text-default`, `text-muted`, `bg-elevated`, `border-default`. Never a raw palette color or hex for a themed surface.
4. **`:ui` instance override** — `:ui="{ root: 'shadow-xl' }"` when a utility cannot reach an internal slot. Confirm the slot key against the component's docs first.
5. **Slot replacement** — when the markup, not the class, must change.
6. **`<style scoped lang="scss">`** — only for what none of the above can express.

```vue
<template>
  <UCard :ui="{ root: 'shadow-xl' }">
    <template #header>
      <div class="flex items-center gap-2">
        <UIcon name="i-lucide-info" />
        <span class="font-semibold">Details</span>
      </div>
    </template>
    Body content
  </UCard>
</template>
```

## 3. Scoped SCSS when it is genuinely needed

```vue
<style scoped lang="scss">
@use '@/assets/scss/abstracts' as *;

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

- Always `scoped` and `lang="scss"`.
- Import the abstracts barrel, never a deep path.
- Use `mq()` (or Tailwind prefixes) for breakpoints — never a literal `@media (min-width: …)`.
- Use CSS variables (`var(--app-…)`) for anything themable.
- If the block exceeds ~20 lines, the pattern is reusable — promote it to `app/assets/scss/components/` with an `app-` prefix.
- Leave a one-line comment saying why a style block was needed.

## 4. `:deep()`

Use it only when Nuxt UI exposes no prop, `ui` key, or slot. Prefer, in order: a prop → `app.config.ts` slot override → `:ui` → `:deep()`. Comment the reason.

## 5. Verify

1. The component renders in **both** light and dark mode — no `dark:` variant is needed for token-backed surfaces.
2. It holds up at a narrow viewport; style mobile-first and scale up with `md:` / `lg:`.
3. Interactive controls keep a visible `:focus-visible` style.
4. `pnpm lint`, `pnpm typecheck`, and `pnpm build` pass; run `pnpm test` if the component has tests.

## 6. Report

State: which layer the change used and why, the tokens or tokens involved, and the verification result.

## Guardrails

- No unscoped component style blocks.
- No `!important` to beat a Nuxt UI rule — widen the layer instead.
- No `dark:` variant for a surface that a semantic token already handles.
- No copying a Nuxt UI component's source into `app/components/`.
