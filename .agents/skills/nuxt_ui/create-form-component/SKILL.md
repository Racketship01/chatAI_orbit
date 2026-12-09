---
name: create-form-component
description: Create accessible, validated forms with Nuxt UI form primitives, including UForm with a typed schema, a typed form state and payload, labels and descriptions, a safe submission lifecycle with loading and disabled states, error surfacing through useToast or UAlert, keyboard and focus behavior, and create/edit examples. Use when the user asks to add or change a form, a create or edit screen, or validated user input. Do not use for a generic reusable display component (use create-nuxt-ui-component), a data table with row editing (use create-data-table), or the server side of the submit endpoint (use create-api-endpoint).
---

# Create a Form Component

Build one accessible, validated form with Nuxt UI form primitives, a typed schema, and a submission path that never leaks server internals.

**Prerequisite:** `@nuxt/ui` must be installed (`pnpm add @nuxt/ui`) and registered in `nuxt.config.ts`, with the global stylesheet at `app/assets/css/main.css` importing Tailwind CSS and `@nuxt/ui`. If the module or that stylesheet is missing, stop and tell the user — do not invent components or hand-write CSS equivalents of Nuxt UI primitives.

## 1. Inspect existing forms

- Search `app/components/` and `app/pages/` for an existing form and read it in full.
- Match its schema library, field layout, error style, and submit flow.
- Today no form exists; this one establishes the convention, so confirm field set and placement with the user first.
- Validation uses Zod, the repository's stated preference in [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md).

## 2. Define state, schema, and payload types

- Put the form component at `app/components/<PascalCase>Form.vue` (auto-imported), and any shared payload type in `app/types/` (imported explicitly — auto-import is not enabled there).
- Define a Zod schema as the single source of truth and derive the state type from it.

```ts
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  body: z.string().max(5000).optional(),
})

type FormState = z.infer<typeof schema>
```

- Derive the request payload from the schema, and keep it free of UI-only fields (open flags, search boxes, confirmation checkboxes used only for display).

```ts
type CreatePayload = {
  title: string
  body?: string
}
```

- Declare `const state = reactive<FormState>({ ... })` (or `ref`) and seed defaults deliberately.

## 3. Build the controls

- Wrap every field in `UFormField` and use Nuxt UI controls — never raw `<input>`, `<select>`, or `<textarea>`.
- `UForm` owns the schema and state, and runs validation on submit.

| Field need | Control |
| --- | --- |
| Short text | `UInput` |
| Long text | `UTextarea` |
| Choice from a list | `USelect` |
| Single boolean | `UCheckbox` |
| Choice from few options | `URadioGroup` |
| On/off toggle | `USwitch` |
| Wrapper in all cases | `UFormField` |

- Always pass `label`. Add `description`, `placeholder`, `required`, and `hint` where they help, and `name` matching the schema key.

```vue
<UForm :schema="schema" :state="state" @submit="onSubmit">
  <UFormField label="Title" name="title" required description="Shown in listings">
    <UInput v-model="state.title" placeholder="e.g. Release notes" class="w-full" />
  </UFormField>

  <UButton type="submit" :loading="loading" :disabled="loading">Save</UButton>
</UForm>
```

- Error text must be visible text under the field, not a colored border alone; `UFormField` renders the schema message this way, so rely on it rather than inventing indicators.

## 4. Submission lifecycle

- Submit with `$fetch` inside the submit handler only. Never call `$fetch` at the top level of `setup`.
- Keep a `loading` ref that drives both `:loading` and `:disabled` on the submit button, and return early when a submit is already in flight so double submission is impossible.
- Handle HTTP errors (`$fetch` throws) and network failures in one place, and surface a safe, generic message through `useToast()` or a `UAlert`. Never render raw server errors, stack traces, or status codes to the user.
- Show a distinct success signal (toast or alert), then reset or refresh as appropriate.

```ts
const loading = ref(false)
const submitError = ref<string | null>(null)
const toast = useToast()

async function onSubmit() {
  if (loading.value) return
  loading.value = true
  submitError.value = null
  try {
    await $fetch('/api/items', { method: 'POST', body: toPayload(state) })
    state.title = ''
    state.body = ''
    toast.add({ title: 'Saved', color: 'success' })
  } catch {
    submitError.value = 'Could not save your changes. Please try again.'
  } finally {
    loading.value = false
  }
}
```

- Map the form state to the payload with an explicit function (`toPayload`), not by spreading `state`, so UI-only fields never reach the API.

## 5. Server-side validation is authoritative

- Validate the same payload again on the server. A passing client schema is a convenience, not a security control — the browser is untrusted.
- Do not leak database internals, SQL, or provider messages in responses. Return a safe message and the correct status code.
- Build the endpoint with the `create-api-endpoint` skill; it does not exist yet.

## 6. Accessibility and keyboard behavior

- The form must submit with Enter; use a native `<form>` via `UForm` and a `type="submit"` button rather than a click-only handler.
- On a failed submit, focus moves to the first invalid field automatically — do not disable that behavior.
- Errors are announced, not only shown: keep the field's `label` and `name` wired so the message is associated with the control.
- Every control is reachable by keyboard and has a programmatic label. Do not use placeholder text as the only label.

## 7. Example — create form (POST)

An example of the target pattern. The repository has no `server/api/` directory today, so the endpoint this calls must be created with the `create-api-endpoint` skill before the call succeeds.

```vue
<script setup lang="ts">
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  body: z.string().max(5000).optional(),
})

type FormState = z.infer<typeof schema>
type CreatePayload = { title: string, body?: string }

const state = reactive<FormState>({ title: '', body: '' })
const loading = ref(false)
const toast = useToast()

function toPayload(value: FormState): CreatePayload {
  return { title: value.title, body: value.body || undefined }
}

async function onSubmit() {
  if (loading.value) return
  loading.value = true
  try {
    await $fetch('/api/items', { method: 'POST', body: toPayload(state) })
    state.title = ''
    state.body = ''
    toast.add({ title: 'Created', color: 'success' })
  } catch {
    toast.add({ title: 'Could not create the item.', color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UForm :schema="schema" :state="state" @submit="onSubmit">
    <UFormField label="Title" name="title" required>
      <UInput v-model="state.title" class="w-full" />
    </UFormField>
    <UFormField label="Body" name="body">
      <UTextarea v-model="state.body" class="w-full" />
    </UFormField>
    <UButton type="submit" :loading="loading" :disabled="loading">Create</UButton>
  </UForm>
</template>
```

Expected call shape: `$fetch('/api/items', { method: 'POST', body })` → the endpoint returns the created record.

## 8. Example — edit form (PATCH)

Seeded from loaded data, patched with PATCH, and distinguishing "no changes" from "saved". Also an example of the target pattern; the endpoint must be created with `create-api-endpoint`.

```vue
<script setup lang="ts">
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  body: z.string().max(5000).optional(),
})

type FormState = z.infer<typeof schema>

const props = defineProps<{ item: { id: string } & FormState }>()

const state = reactive<FormState>({ title: props.item.title, body: props.item.body })
const initial = JSON.stringify({ title: props.item.title, body: props.item.body })
const isDirty = computed(() => JSON.stringify({ title: state.title, body: state.body }) !== initial)

const loading = ref(false)
const toast = useToast()

async function onSubmit() {
  if (loading.value || !isDirty.value) return
  loading.value = true
  try {
    await $fetch(`/api/items/${props.item.id}`, { method: 'PATCH', body: { title: state.title, body: state.body || undefined } })
    toast.add({ title: 'Saved', color: 'success' })
  } catch {
    toast.add({ title: 'Could not save your changes.', color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UForm :schema="schema" :state="state" @submit="onSubmit">
    <UFormField label="Title" name="title" required>
      <UInput v-model="state.title" class="w-full" />
    </UFormField>
    <div class="flex items-center gap-3">
      <UButton type="submit" :loading="loading" :disabled="loading || !isDirty">
        Save
      </UButton>
      <span v-if="!isDirty" class="text-sm text-muted">No changes</span>
    </div>
  </UForm>
</template>
```

Expected call shape: `$fetch(\`/api/items/${id}\`, { method: 'PATCH', body })`.

## 9. Tests when a form has logic

- Add `tests/components/<Name>Form.test.ts` (mirroring the component path) only when there is logic worth asserting — payload mapping, dirty tracking, failed-submit handling.
- Mount with `mountSuspended` from `@nuxt/test-utils/runtime`; mock `$fetch`.
- Assert: invalid input blocks submit, a valid submit calls the endpoint with the mapped payload, the button is disabled while loading, and an API failure shows the generic message and hides the raw error.
- Run `pnpm test`.

## 10. Verify

Run, in order:

```
pnpm lint
pnpm typecheck
pnpm test
```

For a build-affecting change also run `pnpm build`. Do not report the form as done while a check fails, and never invent a command.

## Checklist

- [ ] Schema and payload are typed; payload excludes UI-only fields.
- [ ] Every control is a Nuxt UI primitive inside `UFormField` with a `label`.
- [ ] Submit uses `$fetch` in a handler, never at top level.
- [ ] `loading` drives both `:loading` and `:disabled`; double submission is blocked.
- [ ] Errors surface as a safe, generic message via `useToast()` or `UAlert`.
- [ ] The form submits with Enter and focus lands on the first invalid field.
- [ ] Errors are announced and associated with their control.
- [ ] Server re-validates the payload and leaks nothing internal.
- [ ] Tests added when the form has logic.
- [ ] `pnpm lint` and `pnpm typecheck` pass.
