# Nuxt UI Component Rules

Rules for every Vue component in this project. Applies to anything under `app/components/`.

Prerequisite: `@nuxt/ui` must be installed (`pnpm add @nuxt/ui`) and registered in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts), with the stylesheet registered at [main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css). If the module, `app.config.ts`, or the stylesheet is missing, stop and report it — do not hand-roll a substitute for a Nuxt UI primitive.

## Nuxt UI first

Use a Nuxt UI component when one exists. Write a custom component only when the primitive cannot express the requirement or the same composition is reused in more than one place.

| Need | Use | Do not |
| --- | --- | --- |
| Action | `UButton` | `<button class="rounded bg-green-600 …">` |
| Text entry | `UInput`, `UTextarea` | Raw `<input>` with Tailwind |
| Selection | `USelect`, `UCheckbox`, `URadioGroup`, `USwitch` | Hand-built dropdowns |
| Overlay | `UModal`, `USlideover` | `div` with `position: fixed` |
| Data display | `UTable`, `UCard`, `UBadge` | Grids of `div`s for tabular data |
| Feedback | `UAlert`, `useToast()` | `alert()` or inline styled spans |
| Chrome | `UContainer`, `UNavigationMenu`, `UDropdownMenu` | Bespoke layout wrappers |

Before using a component, confirm its real API against the installed package — read `node_modules/@nuxt/ui/` types or its docs. Props, slot names, and defaults change between major versions; do not code from memory.

## Naming and placement

- Reusable components: `app/components/`, `PascalCase.vue` (`UserCard.vue`, `ProductFilters.vue`, `StatusBadge.vue`).
- Nuxt auto-imports them; never write a manual import for a local component inside the app.
- One-off page markup stays in the page. If it is not reused, it is not a component.
- Group by domain only once a domain directory already exists — do not invent a folder hierarchy for a single file.
- Never name a local component the same as a Nuxt UI component (`Button.vue`, `Modal.vue`).

## Props, emits, slots, models

- `defineProps<Props>()` with a locally declared `type Props`; defaults via `withDefaults`, not runtime branches.
- `defineEmits<{ select: [id: string]; close: [] }>()`. Payloads are typed, no untyped arrays.
- `defineModel<T>()` only for genuine parent-controlled two-way binding; never mirror it with a prop plus a same-named emit.
- `defineSlots<{ default: (props: { item: Item }) => VNode[] }>()` so consumers get typed slot props. Import `VNode` as a type.
- `defineExpose` only for imperative APIs a parent must call (`focus`, `reset`). Prefer props and events.
- A component that needs both a value and its own fallback keeps that logic in one place — do not split a default between the parent and the child.

## Wrapping Nuxt UI without breaking it

When a wrapper forwards to a single Nuxt UI component:

- Forward `class` and `ui` to the root primitive. Use `inheritAttrs: false` plus `v-bind="$attrs"` only when the target differs from the wrapper's root element.
- Do not rename or reinterpret the primitive's props. If you accept `color`, pass it through unchanged.
- Do not silently drop `disabled`, `loading`, or `readonly`. If the wrapper forwards an event, forward the primitive's own payload.
- Keep an escape hatch: if the wrapper cannot express something the primitive can, expose the primitive's slot instead of adding a boolean.

```vue
<script setup lang="ts">
type Props = {
  label: string
  color?: 'primary' | 'neutral'
  loading?: boolean
}
const props = withDefaults(defineProps<Props>(), { color: 'primary', loading: false })
const emit = defineEmits<{ click: [] }>()
</script>

<template>
  <UButton
    :color="props.color"
    :loading="props.loading"
    v-bind="$attrs"
    @click="emit('click')"
  >
    {{ props.label }}
  </UButton>
</template>
```

- Exposing customization: a typed `ui` prop forwarded to the root, plus `class` passthrough, is the supported surface. Consumers must not need to fork the component to restyle it.
- Theming belongs in [app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts), not in per-instance overrides — see [styling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/styling.md).

## Slots

- Map a wrapper slot to a real primitive slot when the consumer needs different markup (`#header`, `#footer`, `#cell-…`). Keep the slot names the primitive uses unless the wrapper genuinely renames the concept.
- Pass slot props through (`<slot name="item" v-bind="{ item }" />`) so the consumer keeps access to the primitive's context.
- Do not rebuild primitive internals when a slot exists. Needing a new class is `ui`; needing new markup is a slot.

## Decoupling UI from data

- Components take props and emit events. They do not know about Prisma models, endpoint paths, or database column names.
- Accept the narrowest shape you need (`{ id: string; name: string }`), not the whole entity. Do not import a Prisma type into `app/`.
- DTOs shared with the server live in `app/types/` and are imported explicitly (that directory is not auto-imported).
- Fetching and mutation belong in a composable or the page, never inside a presentational component. A container component may use `useFetch()`, but it passes plain data down.
- Error text shown to users is written for users. Never bind a raw server message or stack trace into the UI.

## Composition patterns

| Pattern | Responsibility | Rules |
| --- | --- | --- |
| Presentational | Renders props, emits events | No fetching, no stores, no route access |
| Container | Owns data and orchestration | `useFetch`/`$fetch`, then renders a presentational child |
| Form field | One control plus label and error | `UFormField` provides label/description/error; do not re-implement it |
| Layout | Places children, no domain knowledge | Slots only; no data props |

Prefer composition over a configurable mega-component. Two props that always change together usually mean two components.

## Verification

- `pnpm lint` and `pnpm typecheck` pass.
- The component renders in light and dark mode, at a small viewport width, and in its loading, empty, and error states where those apply.
- Icon-only controls have an accessible name — see [accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/accessibility.md).
- `pnpm test` passes, with a test for any behavior worth guarding.
