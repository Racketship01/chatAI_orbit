---
name: create-modal-or-drawer
description: Build a modal or drawer workflow with Nuxt UI primitives (UModal, USlideover) in this Nuxt 4 app, including primitive selection, two-way open state, reliance on the primitive's built-in focus trap and dismissal, the four interaction states, and accessible labelling. Use when the user asks to add a modal, dialog, confirmation, slideover, drawer, or a drawer-based edit form. Do not use for a full feature slice that also spans data and API layers (use create-feature), for creating the endpoint a form submits to (use create-api-endpoint), or for restyling Nuxt UI components (use customize-nuxt-ui-theme).
---

# Create a Modal or Drawer

Build overlays with a Nuxt UI primitive and its documented behaviour. Do not hand-roll focus management, overlay, or dismissal.

**Prerequisite:** `@nuxt/ui` must be installed (`pnpm add @nuxt/ui`) and registered in the `modules` array of [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts), and [app/assets/css/main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css) must exist with the Tailwind and Nuxt UI imports. If any of these is missing, stop and report it — never hand-write a substitute dialog or overlay.

## 1. Verify the primitive's API before writing code

Nuxt UI changes prop, slot, and `v-model` names between major versions. Do not guess.

- Read the installed component types under `node_modules/@nuxt/ui/` before writing the template.
- Confirm the open-state contract, the slot names, and the title/description props against that package.
- Choose the primitive by its actual intent, not by habit:

| Intent | Primitive |
| --- | --- |
| Focused decision or confirmation, short content | `UModal` |
| Edge-anchored panel that keeps page context, edit form | `USlideover` |
| Anchored non-modal popover with a trigger | `UPopover` |
| Inline expanded content, no overlay | `UCollapsible` |

- Use `UModal` for confirmations; use `USlideover` when the user edits a record and benefits from seeing the underlying page.
- If the installed package exposes a different name for the dialog or drawer primitive, use that name and update this section.

## 2. Own the open state

Keep one source of truth and expose two-way binding to callers.

- In a wrapper component, declare `const open = defineModel<boolean>('open', { required: true })` and bind `v-model:open="open"`. Callers then use `<MyDialog v-model:open="isOpen" />`.
- Use a wrapper with `defineModel` when a single parent owns the trigger and the state belongs to that component instance. This is the default.
- Use a typed composable backed by `useState` only for a global workflow opened from several unrelated places (a command palette, a shared error handler, multiple pages) where no single parent can own the boolean:

```ts
// app/composables/useConfirm.ts
type ConfirmState = { open: boolean, title: string }

export function useConfirm() {
  const state = useState<ConfirmState>('confirm-dialog', () => ({ open: false, title: '' }))

  function ask(title: string) {
    state.value = { open: true, title }
  }

  return { state, ask }
}
```

- Give the `useState` key a unique, stable string; the same key returns the same state everywhere.
- Do not keep open state in both the component and a composable. Pick one owner.

## 3. Rely on the primitive for focus and dismissal

The primitive already implements this behaviour. Reimplementing any of it is a defect.

- Focus trap, initial focus, focus restoration to the trigger, Escape-to-close, and overlay click-to-close come from the primitive.
- Keep the trigger element mounted and unchanged — it is the source of truth for focus restoration. Do not conditionally render it or move focus manually.
- Do not add `@keydown.esc` handlers, manual `focus()` calls, `tabindex` traps, or your own `aria-modal`.
- Do not render a hand-built overlay element behind the dialog.
- When the workflow must stay open during an in-flight submit, use the primitive's documented option to prevent dismissal (for example a `dismissible` or `persistent` prop) instead of intercepting Escape yourself — verify the exact prop name in step 1.

## 4. Prevent background interaction through the overlay

- The primitive blocks pointer and scroll interaction behind the overlay. Do not disable background controls manually.
- Do not add `inert`, `pointer-events-none`, or scroll locking to page content yourself.
- Ensure the dialog is a direct descendant of the page tree, not inside a `v-if` that unmounts the trigger while open.
- When two overlays must be open at once (a confirmation on top of a drawer), stack primitives; do not nest overlay markup by hand.

## 5. Cover the four interaction states

| State | Requirement |
| --- | --- |
| Cancel | A clearly labelled cancel control closes without side effects; it is never `:loading`. |
| Confirm | A primary confirm control emits an event or runs the action. |
| In-flight submit | Bind `:loading` on the confirm button and disable confirm and cancel controls to prevent double submission; re-enable when the request settles. |
| Destructive | Require an explicit second action (a dedicated confirm) and use the danger/error color so the risky action is not the default-looking one. |

- Disable the confirm control while `loading` is true; disabling prevents duplicate requests.
- Keep the cancel control reachable during a non-critical load so the user is never trapped; disable it only while a destructive action is being committed.
- Never close the dialog optimistically before the request resolves; close on success and surface failure in place.

## 6. Label the dialog accessibly

- Always give the dialog an accessible name: pass the `title` prop or fill the title slot. A dialog with no name is a defect.
- Associate a description: pass the `description` prop or render description text inside the body, so the dialog has both a name and a description.
- If you supply a custom close control, give it an accessible name — an icon-only control needs `aria-label`. Do not rely on the icon name being read.
- Do not use a heading element purely for visual size if it breaks heading order; prefer the primitive's title slot so the name is applied correctly.

## 7. Example: a confirm dialog

Example only — adjust prop and slot names to the installed API after step 1.

```vue
<!-- app/components/ConfirmDialog.vue -->
<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true })

const props = defineProps<{
  title: string
  description: string
  confirmLabel?: string
  loading?: boolean
}>()

const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <UModal
    v-model:open="open"
    :title="props.title"
    :description="props.description"
    :dismissible="!props.loading"
  >
    <template #body>
      <p>{{ props.description }}</p>
    </template>

    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton variant="ghost" :disabled="props.loading" @click="open = false">
          Cancel
        </UButton>
        <UButton :loading="props.loading" @click="emit('confirm')">
          {{ props.confirmLabel ?? 'Confirm' }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>
```

For a destructive action, pass an error/danger color on the confirm button and a distinct label such as `Delete`, and require a second explicit action before it runs.

## 8. Example: a drawer-based edit form

Example only. `server/api/` does not exist yet in this repository; create the endpoint it calls with the `create-api-endpoint` skill.

```vue
<!-- app/components/EditItemDrawer.vue -->
<script setup lang="ts">
type Item = { id: string, title: string }

const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ itemId: string | null }>()

const key = computed(() => `item-${props.itemId}`)
const { data: item, pending, error, refresh } = useAsyncData<Item | null>(
  key,
  () => (props.itemId ? $fetch<Item>(`/api/items/${props.itemId}`) : Promise.resolve(null)),
)

const title = ref('')
watch(item, (value) => { title.value = value?.title ?? '' }, { immediate: true })

const submitting = ref(false)
const submitError = ref<string | null>(null)

async function submit() {
  if (!props.itemId) return
  submitting.value = true
  submitError.value = null
  try {
    await $fetch(`/api/items/${props.itemId}`, {
      method: 'PATCH',
      body: { title: title.value },
    })
    await refresh()
    open.value = false
  }
  catch {
    submitError.value = 'Could not save your changes. Please try again.'
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <USlideover
    v-model:open="open"
    title="Edit item"
    description="Update the title, then save your changes."
    :dismissible="!submitting"
  >
    <template #body>
      <div v-if="pending" aria-busy="true" class="text-muted">
        Loading…
      </div>
      <div v-else-if="error" role="alert" class="text-error">
        Could not load this item.
      </div>
      <UFormField v-else label="Title">
        <UInput v-model="title" :disabled="submitting" />
      </UFormField>

      <p v-if="submitError" role="alert" class="mt-2 text-error">
        {{ submitError }}
      </p>
    </template>

    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton variant="ghost" :disabled="submitting" @click="open = false">
          Cancel
        </UButton>
        <UButton :loading="submitting" :disabled="pending || !!error" @click="submit">
          Save
        </UButton>
      </div>
    </template>
  </USlideover>
</template>
```

- Load the record when the drawer opens; show the loading state with `aria-busy`.
- Submit with `$fetch`, disable the confirm control while in flight, and close only on success.
- Surface a generic, safe failure message; log or report details elsewhere — never render a raw error object.
- Use semantic color tokens (`text-muted`, `text-error`) rather than hard-coded colors; see the `customize-nuxt-ui-theme` skill.

## 9. Validation checklist

- [ ] The primitive's API was read in `node_modules/@nuxt/ui/`, not guessed.
- [ ] Open state is owned once and exposed with `v-model:open` (`defineModel`) or a typed `useState` composable.
- [ ] Focus trap, initial focus, restore-to-trigger, and Escape come from the primitive; none is reimplemented.
- [ ] The overlay handles background blocking; no page content is disabled manually.
- [ ] `:loading` on the confirm control prevents double submission; confirm and cancel are disabled while in flight.
- [ ] Destructive actions require an explicit second action and use an error color.
- [ ] The dialog has an accessible name and a description; any icon-only control has an accessible name.
- [ ] Tests cover the confirm and cancel logic.

## 10. Verify

- Confirm the open/close flow, Escape, overlay click, and focus restoration behave as expected.
- Run `pnpm lint` and `pnpm typecheck`.
- Run `pnpm test` for the confirm/cancel logic.
- Do not report the workflow as done while a check fails.
