---
name: create-nuxt-ui-component
description: Create a new reusable Nuxt UI-based Vue component under app/components/, including typed props, emits, slots and models, composition of Nuxt UI primitives, class and ui passthrough, loading/empty/error/disabled states, a usage example, and component tests. Use when the user asks to add, build, or implement a reusable UI component or widget with Nuxt UI. Do not use for a whole feature spanning data and API (use create-feature), for forms with validation and submission (use create-form-component), or for tabular data display (use create-data-table).
---

# Create a Nuxt UI Component

Create one reusable, typed, accessible component that composes Nuxt UI primitives instead of reimplementing them.

**Prerequisite:** `@nuxt/ui` must be installed (`pnpm add @nuxt/ui`) and registered in `nuxt.config.ts`, with the global stylesheet at `app/assets/css/main.css` importing Tailwind CSS and `@nuxt/ui`. If the module or that stylesheet is missing, stop and tell the user — do not invent components or hand-write CSS equivalents of Nuxt UI primitives.

## 1. Inspect existing components

- Search `app/components/` for a similar component and for reusable patterns before writing anything.
- Read the closest match in full and mirror its naming, prop style, slot usage, and state handling.
- Today `app/components/` is empty and no component exists. This first component establishes the pattern, so confirm placement and naming with the user before creating it.
- If a comparable component exists, extend it rather than starting a parallel pattern.

## 2. Gather the contract before coding

Ask for or infer these inputs and write them down first:

| Input | Detail |
| --- | --- |
| Name | `PascalCase.vue`, describes the thing, not the page |
| Purpose | One sentence of user-visible behavior |
| Required props | Name, type, meaning |
| Optional props | Default value for each |
| Events | Emitted names and payloads |
| Slots | Default and named, plus their scope |
| Nuxt UI parts | Which primitives it composes |
| Accessibility | Label, role, keyboard, announcements |

If any item is ambiguous, ask rather than guessing.

## 3. Create the file

- Place it at `app/components/<PascalCase>.vue`, e.g. `app/components/StatusBadge.vue`.
- Nuxt auto-imports components under `app/components/`; do not import it manually inside app code.
- Use `<script setup lang="ts">` with the Composition API. No Options API.
- Keep it presentational. Data fetching, persistence, and business logic belong in composables or `server/`, per [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md).

## 4. Type the interface

- Props: `const props = defineProps<Props>()` with a `type Props = { ... }`.
- Defaults: `withDefaults(defineProps<Props>(), { ... })`.
- Emits: `defineEmits<{ action: [] }>()`, typing a payload per event.
- Slots: `defineSlots<{ default(props: { itemId: string }): unknown }>()` when a slot carries scope; `unknown` for scope values you do not narrow.
- Two-way binding: `defineModel<T>()` only when binding is genuinely needed, not by default.
- Never use `any`, and never use non-null assertions to silence an error. Narrow or guard instead.

## 5. Compose Nuxt UI primitives

Build from existing primitives — do not recreate them with raw HTML plus Tailwind.

| Need | Primitive |
| --- | --- |
| Container / section | `UCard`, `UCollapsible` |
| Action | `UButton`, `UDropdownMenu` |
| Status / label | `UBadge`, `UChip` |
| Identity | `UAvatar`, `UAvatarGroup` |
| Icon | `UIcon` |
| Feedback | `UAlert`, `UNotification`, `useToast()` |
| Loading placeholder | `USkeleton`, `UProgress` |
| Layout | `UContainer`, `UDivider` |

- Prefer a Nuxt UI component over a hand-rolled equivalent whenever one exists.
- Keep the wrapper's own markup thin; let the primitives own look and behavior.

## 6. Allow consumer customization

- Forward `class` so callers can adjust spacing and layout: declare `inheritAttrs` explicitly, or accept a `class` prop and bind it to the root.
- Expose a typed `ui` prop and pass it through to the single root Nuxt UI component the wrapper renders, when there is exactly one.
- Do not spread arbitrary attrs onto multiple roots; pick the intended target.

## 7. Cover the states

When the component can be in a state, render it deliberately:

| State | Treatment |
| --- | --- |
| Loading | `USkeleton` matching the final shape, or a `UButton` `:loading` for actions |
| Empty | Short message plus an optional action |
| Error | `UAlert` with a safe, generic message — never raw provider or server text |
| Disabled | `:disabled` on the controls that trigger the action, not just a visual dim |

- Never render a blank or broken layout while loading or after a failure.
- Use one `v-if` chain, not nested ternaries.

## 8. Add a usage example

- The repository has no pages and no Storybook, so put the example in a fenced `vue` code block in the skill output instead of a file.
- Offer to create a page under `app/pages/` only if the user asks; do not add one unprompted.

## 9. Add tests when there is logic

- Only when the component has behavior worth asserting, add `tests/components/<Name>.test.ts`, mirroring the component path.
- Mount with `mountSuspended` from `@nuxt/test-utils/runtime`.
- Assert: props render, defaults apply, events fire with the right payload, slots render, and the loading, empty, and error branches appear. Skip pure-styling components.
- Run `pnpm test`.

## 10. Verify

Run, in order:

```
pnpm lint
pnpm typecheck
pnpm test
```

For a build-affecting change also run `pnpm build`. Do not report the component as done while a check fails, and never invent a command.

## 11. Report

Summarize the contract in a short block:

- Props — name, type, default.
- Emits — name, payload.
- Slots — name, scope.
- Models — name, type.
- A usage snippet.

## Base template

A minimal wrapper with a required `title`, optional `description` and `loading` (defaults via `withDefaults`), an `action` emit with no payload, `UCard` `#header` / `#footer` slots, a default slot, and a `UButton` bound to `:loading`:

```vue
<script setup lang="ts">
type Props = {
  title: string
  description?: string
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  description: '',
  loading: false,
})

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <UCard>
    <template #header>
      <h3 class="font-semibold">
        {{ props.title }}
      </h3>
      <p v-if="props.description" class="text-sm text-muted">
        {{ props.description }}
      </p>
    </template>

    <slot />

    <template #footer>
      <UButton :loading="props.loading" @click="emit('action')">
        Continue
      </UButton>
    </template>
  </UCard>
</template>
```

## Restylable wrapper

The same wrapper with a typed `ui` prop passed to the single root `UCard` and a `class` passthrough, so consumers can restyle it without reaching inside:

```vue
<script setup lang="ts">
import type { CardProps } from '@nuxt/ui'

type Props = {
  title: string
  description?: string
  loading?: boolean
  ui?: CardProps['ui']
}

const props = withDefaults(defineProps<Props>(), {
  description: '',
  loading: false,
})

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <UCard :ui="props.ui" class="my-4">
    <template #header>
      <h3 class="font-semibold">
        {{ props.title }}
      </h3>
      <p v-if="props.description" class="text-sm text-muted">
        {{ props.description }}
      </p>
    </template>

    <slot />

    <template #footer>
      <UButton :loading="props.loading" @click="emit('action')">
        Continue
      </UButton>
    </template>
  </UCard>
</template>
```

If the installed Nuxt UI version exports the root primitive's props type under another name, adjust the import so `pnpm typecheck` stays green.

## Checklist

- [ ] Props, emits, and slots are typed; no `any` and no non-null assertions.
- [ ] Loading, empty, error, and disabled states handled where applicable.
- [ ] Composes Nuxt UI primitives rather than raw HTML.
- [ ] `class` and `ui` passthrough work for consumers.
- [ ] Accessible name, role, heading level, and keyboard behavior are correct.
- [ ] Colors come from Nuxt UI tokens, so dark mode works without extra CSS.
- [ ] Test added when there is logic to test.
- [ ] `pnpm lint` and `pnpm typecheck` pass.
