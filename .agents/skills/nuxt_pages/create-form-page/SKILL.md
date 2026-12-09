---
name: create-form-page
description: Create a form-driven page — a defined schema and payload, Nuxt UI form components with validation, typed form state, $fetch submission, loading/disabled/validation/API-error/success states, accessible labels and error messages, and an edit mode with pre-filled values. Use when the user asks for a page whose purpose is data entry or editing a record's fields. Do not use for a CRUD screen with a list plus create/update/delete (use create-crud-page), a read-only page (use create-nuxt-page), or the sign-in page when it is part of the auth flow (use create-authenticated-page).
---

# Create a Form Page

Build one page whose purpose is to capture and submit data. Define the schema and payload before writing any input, and validate on the server as well as in the UI.

**Prerequisite:** Nuxt and Nuxt UI must be installed. If the project needs schema validation, Zod is the preferred validator per [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md); confirm before adding a dependency that is not already installed.

## 1. Define the form contract

Write down and confirm before coding:

| Item | Detail |
| --- | --- |
| Fields | Name, type, required/optional, default |
| Validation | Rules per field; which mirror the server rules |
| Payload | The exact shape sent to the API |
| Endpoint | Method and path; existing or to be created |
| Mode | Create, edit, or both |
| After submit | Redirect target or success state |

## 2. Use Nuxt UI form components and validation

- Compose with `UForm`, `UFormField`, `UInput`, `UTextarea`, `USelect`, `UCheckbox`, `URadioGroup`, and `UButton`.
- Attach rules through the form's schema (Zod) so each `UFormField` shows its own error.
- Never hand-roll a label/error pair when `UFormField` provides them.

```vue
<script setup lang="ts">
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(120),
  description: z.string().max(500).optional(),
})

type Form = z.infer<typeof schema>

const state = reactive<Form>({ title: '', description: '' })
</script>

<template>
  <UForm :schema="schema" :state="state" @submit="onSubmit">
    <UFormField label="Title" name="title">
      <UInput v-model="state.title" />
    </UFormField>
    <UFormField label="Description" name="description">
      <UTextarea v-model="state.description" />
    </UFormField>
    <UButton type="submit" :loading="saving">Save</UButton>
  </UForm>
</template>
```

## 3. Type the state and the payload

- Derive the form type from the schema (`z.infer`) so validation and types cannot drift.
- Type the API payload explicitly; never send `any`.

## 4. Submit with $fetch

```ts
const saving = ref(false)
const submitError = ref<string | null>(null)

async function onSubmit() {
  saving.value = true
  submitError.value = null
  try {
    await $fetch('/api/examples', { method: 'POST', body: state })
    await navigateTo('/examples')
  } catch {
    submitError.value = 'Something went wrong. Please try again.'
  } finally {
    saving.value = false
  }
}
```

- Use `$fetch()`, never `useFetch()`, for submission.
- Never surface the raw server error; show a safe generic message and log details server-side.

## 5. Handle every state

| State | Treatment |
| --- | --- |
| Idle | Enabled submit |
| Invalid | Per-field message from the schema; block submit |
| Submitting | `:loading` and `:disabled` on the submit control; prevent double submit |
| API error | A `UAlert` with a safe message and a retry path |
| Success | Redirect, or an inline success state announced to assistive tech |

## 6. Support edit mode

- Pre-fill `state` from the loaded record with `useFetch()` on a detail route, then bind the same form.
- Use `PATCH`/`PUT` for updates and send only the changed fields when the API supports it.
- Handle the not-found case for a stale id with a 404 state.

## 7. Confirm destructive actions

- When a form can delete or irreversibly change data, require confirmation (`UModal`) before submitting.

## 8. Make it accessible

- Every field has a visible label; errors are text tied to the field, not color alone.
- Keep field order in the tab sequence, keep focus on the first invalid field after a failed submit, and keep submit reachable by keyboard. See [accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/accessibility.md).

## 9. Verify and report

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`. Add a page test covering: invalid input blocks submit, a mocked API error renders the alert, and a successful submit navigates. Report the schema, the endpoint, and any follow-up.

## Checklist

- [ ] The schema and payload are written down before coding.
- [ ] Nuxt UI form components are used with a validation schema.
- [ ] Form state and payload are typed from the schema; no `any`.
- [ ] Submission uses `$fetch()`; the raw server error is never shown.
- [ ] Loading, disabled, validation, API-error, and success states render.
- [ ] Edit mode pre-fills values and handles a stale id.
- [ ] Destructive actions require confirmation.
- [ ] All fields are labelled and errors are announced.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
