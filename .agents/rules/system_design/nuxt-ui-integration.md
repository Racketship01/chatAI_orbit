# Nuxt UI Integration

How Sass and Tailwind layers coexist with Nuxt UI without forking it. Nuxt UI is the source of truth for primitives, semantic colors, variants, and slots — Sass and Tailwind adapt to it, never the reverse.

## Nuxt UI first

Use a Nuxt UI component when one exists. Write custom markup only when no primitive fits, then wrap it — do not restyle from scratch.

| Need | Use | Do not |
| --- | --- | --- |
| Action | `UButton` | `<button>` with a hand-built class |
| Text entry | `UInput`, `UTextarea` | A raw input plus a Sass style block |
| Selection | `USelect`, `UCheckbox`, `URadioGroup`, `USwitch` | A hand-built dropdown |
| Overlay | `UModal`, `USlideover` | A fixed-position `div` |
| Data | `UTable`, `UCard`, `UBadge` | A grid of `div`s |
| Feedback | `UAlert`, `useToast()` | `alert()` or an inline styled span |

Confirm a component's real props, slot names, and variants against the installed package (`node_modules/@nuxt/ui/`) before styling it. The API changes between major versions.

## Four customization layers, in order of preference

Pick the narrowest layer that solves the problem. Escalate only when the layer below cannot express it.

1. **Component props** — `color`, `variant`, `size`, `orientation`. Express intent here first. `color="error"`, not a red class.
2. **Global theme** — the `ui` block in [app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts), keyed by component name. For project-wide design decisions (brand color, base radius, default variants). One-off changes never belong here.
3. **Instance override** — `:ui="{ root: '…' }"` on a single usage, or `class` passthrough. Slot keys (`root`, `base`, `label`, …) are component-specific.
4. **Slot replacement** — when the markup itself must change, fill the slot (`#header`, `#default`, `#footer`) instead of overriding classes.

Sass sits **beside** this chain, not inside it. Reach for Sass only for compile-time authoring (a mixin, a breakpoint lookup) or an app-owned token — never to patch a Nuxt UI rule.

## Where each kind of change goes

| Change | Layer |
| --- | --- |
| Brand / primary hue, neutral hue | `ui.colors` in [app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts) |
| Default radius, base container width | `:root` overrides via CSS variables |
| One component's spacing everywhere | `ui.<component>.slots` in `app.config.ts` |
| A single instance's padding | `:ui="{ … }"` on that instance |
| Different header markup | The component's slot |
| A new app-wide runtime value | A CSS variable in `themes/` |
| A responsive helper reused in 3+ places | An `abstracts/` mixin |

## Wrapping Nuxt UI without breaking it

When a wrapper composes a single primitive:

- Forward `class` and `ui` to the primitive. Use `inheritAttrs: false` with `v-bind="$attrs"` only when the real target differs from the wrapper's root element.
- Pass props through unchanged: if the wrapper accepts `color`, forward it verbatim. Do not rename or reinterpret.
- Never silently drop `disabled`, `loading`, or `readonly`.
- Expose the primitive's slot when the wrapper cannot express something the primitive can, instead of adding a boolean prop.

```vue
<script setup lang="ts">
type Props = { label: string; loading?: boolean }
const props = withDefaults(defineProps<Props>(), { loading: false })
</script>

<template>
  <UButton :loading="props.loading" v-bind="$attrs">
    {{ props.label }}
  </UButton>
</template>
```

## Theme strategy

Nuxt UI switches themes with a `.light` / `.dark` class on the root element (`@custom-variant light (&:where(.light, .light *))`). Consequences for this project:

- Semantic tokens (`text-default`, `bg-elevated`, `border-default`) resolve per theme — no `dark:` branches needed on themed surfaces.
- App-owned variables must be defined for both scopes in `themes/_light.scss` and `themes/_dark.scss`.
- Never key a Sass rule on `.dark &` when a semantic token already covers it.

## Never

- Redeclare a `--ui-*` variable that Nuxt UI already publishes.
- Copy a Nuxt UI component's source into `app/components/` to tweak its classes.
- Name a local component the same as a Nuxt UI one (`Button.vue`, `Modal.vue`).
- Use `!important` to beat a Nuxt UI rule — widen the correct layer instead.

See [customize-nuxt-ui-theme](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/base_core/customize-nuxt-ui-theme/SKILL.md) for the end-to-end procedure.
