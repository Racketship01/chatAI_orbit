# Styling Rules

Applies to all Tailwind and Nuxt UI usage in `app/`. Nuxt UI sits on Tailwind CSS and exposes semantic theme tokens; prefer those tokens so light/dark mode and theming stay consistent without per-component conditionals. Style entry point is [app/assets/css/main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css).

## Prefer theme tokens over hard-coded colors

- Use semantic tokens for anything themable: `text-default`, `text-muted`, `text-dimmed`, `bg-default`, `bg-muted`, `bg-elevated`, `border-default`, `divide-default`.
- Never use raw Tailwind palette colors (`text-gray-500`, `bg-white`, `bg-slate-900`) or hex values for a themable surface.
- Tokens resolve per theme, so dark mode needs no `dark:` branches on themed surfaces.
- Raw utilities are acceptable only for fixed, non-themed needs (for example a brand mark color defined once).

```vue
<template>
  <!-- good: theme-aware tokens -->
  <div class="bg-default text-default border border-default rounded-lg p-4">
    <p class="text-muted">Last updated a moment ago</p>
  </div>
</template>
```

## Global theme changes live in app.config.ts

- Project-wide design changes go in the `ui` block of [app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts), keyed by component name.
- One-off changes do not belong there — a global override leaks to every usage.

```ts
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'green',
      neutral: 'slate',
    },
    button: {
      slots: {
        base: 'font-semibold rounded-full',
      },
    },
  },
})
```

## Local overrides use the ui prop

- Override a single instance with `:ui="{ root: '...' }"`.
- Slot keys (`root`, `base`, `label`, ...) are component-specific. Confirm them against the component's documented API before using them.
- Do not move one-instance styling into `app.config.ts`.

```vue
<template>
  <UCard :ui="{ root: 'shadow-xl border-primary' }">
    Content
  </UCard>
</template>
```

## Slots for structural customization

- When you need different markup rather than different classes, fill the component's slot instead of overriding its classes.
- Reach for slots (`#header`, `#default`, `#footer`) before reaching for CSS.

```vue
<template>
  <UCard>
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

## Variants for intentional visual states

- Express intent with the `color` and `variant` props first (`color="error"`, `variant="outline"`).
- Only pass `class` when no variant expresses the state you need.

```vue
<template>
  <UButton color="error" variant="solid">Delete</UButton>
  <UButton color="neutral" variant="outline">Cancel</UButton>
</template>
```

## Keep custom CSS minimal

- Avoid deeply nested Tailwind selectors and long `@apply` chains; they fight the utility model and hurt readability.
- Write custom CSS in the component's `<style scoped>` only when a utility cannot express it (for example complex `grid-template-areas` or a third-party override).
- Prefer a component or a theme entry over copy-pasting the same multi-class string across pages.

```vue
<style scoped>
.board {
  display: grid;
  grid-template-areas:
    'header header'
    'sidebar content';
}
</style>
```

## Responsive and dark mode

- Style mobile-first: base classes for small screens, breakpoint prefixes (`sm:`, `md:`, `lg:`) to scale up. Test at a narrow width.
- Dark mode works through semantic tokens — do not add `dark:` conditionals for themed surfaces.

```vue
<template>
  <div class="flex flex-col gap-4 md:flex-row md:gap-6">
    <aside class="bg-muted md:w-64">Filters</aside>
    <main class="flex-1">Results</main>
  </div>
</template>
```

## Utility class ordering

- Keep a stable order so diffs stay readable: layout, spacing, typography, color, state.
- Extract repeated multi-class combinations into a component or the theme config rather than repeating them.

## Do / Do not

| Concern | Do | Do not |
| --- | --- | --- |
| Color | `text-default`, `bg-elevated` | `text-gray-500`, `#1f2937` |
| Global theme change | `app.config.ts` `ui` block | Edit every usage by hand |
| Single-instance tweak | `:ui="{ root: '...' }"` | Change `app.config.ts` |
| Structural change | Component slot | Override classes to reshape markup |
| Visual state | `color` / `variant` props | Ad-hoc `class` color overrides |
| Dark mode | Semantic tokens | Per-component `dark:` branches |
