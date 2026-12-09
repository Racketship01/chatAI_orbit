# Accessibility Rules

Applies to every component in `app/`. Accessibility is part of a component being "done", not a follow-up task. Prefer native semantics and Nuxt UI primitives over hand-built accessibility.

## Semantic HTML

- Reach for the native element first. A `div` or `span` that behaves like a control is a defect.
- Actions use `<button>`. Navigation to another URL uses `<a>` / `<NuxtLink>`. Never use either for the other's job.
- Tabular data uses `<table>` with `<thead>`, `<tbody>`, and `<th scope>`. Do not fake a table with a grid of divs.
- Forms use `<form>`; the submit control lives inside it.
- Headings (`<h1>`–`<h6>`) descend in order with no skipped levels; one `<h1>` per page.
- Lists use `<ul>` / `<ol>` / `<li>`, and landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`) wrap their region.

```vue
<!-- good: native element carries the semantics -->
<UButton icon="i-lucide-trash" aria-label="Delete item" />

<!-- bad: a clickable div is not a control -->
<div class="cursor-pointer" @click="remove">Delete</div>
```

## Keyboard interaction

- Every interactive control is reachable with Tab in DOM order. Do not reorder with a positive `tabindex`.
- Enter and Space activate buttons and links. Binding an action only to `@click` on a non-interactive element is not keyboard operable.
- Composite widgets (menus, tabs, radio groups, comboboxes) follow the WAI-ARIA arrow-key patterns. Nuxt UI implements these in its primitives; use the component instead of reimplementing key handling.
- Never bind behavior to `@click` on a `<div>` or `<span>`.
- Visible focus is mandatory. Never set `outline: none` without a replacement focus style.

```vue
<!-- good: the primitive owns arrow-key navigation -->
<UTabs :items="tabs" />

<!-- bad: click-only tabs with no keyboard path -->
<div class="tab" @click="select(0)">First</div>
```

## Focus management

- Modals, drawers, popovers, and menus get focus trapping, focus restoration, and Escape-to-close from Nuxt UI. A custom trap or restore routine is a defect.
- When a dialog opens (by click or programmatically), focus lands inside it — on the first focusable element or the dialog container.
- When it closes, focus returns to the element that opened it.
- Do not steal focus on page load or on unrelated re-renders.

```vue
<template>
  <UModal v-model:open="open">
    <UButton label="Open settings" />
    <template #content>
      <UButton label="Save" @click="open = false" />
    </template>
  </UModal>
</template>
```

## Form control labeling and errors

- Every control has a programmatic label. `<UFormField label="...">` associates the label with its control — use it.
- Bind validation errors through `UFormField`; Nuxt UI renders them with `aria-live` / `role="alert"` semantics so they are announced.
- Mark invalid controls with `aria-invalid`.
- Never communicate an error by color alone; add text or an icon.
- Never use `placeholder` as a substitute for a label.

```vue
<template>
  <UFormField label="Email" :error="error" required>
    <UInput v-model="email" type="email" :aria-invalid="!!error" />
  </UFormField>
</template>
```

## Color contrast and dark mode

- Body text meets WCAG AA (4.5:1); large text and icons meet 3:1.
- Use Nuxt UI semantic tokens (`text-default`, `text-muted`, `bg-elevated`, `border-default`) instead of raw palette values so contrast is maintained per theme. See [styling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/styling.md).
- Verify every component in both light and dark mode.
- Never rely on color alone to convey state (error, success, selected).

```vue
<!-- good: tokens adapt to the active theme -->
<p class="text-muted">Last updated a moment ago</p>
```

## Screen-reader status messages

- Transient success and failure feedback goes through `UToaster` / `useToast()` so it is announced. A visual-only toast is a defect.
- Spinner-only loading states need a text alternative: set `aria-busy` on the region and include visually hidden text.
- Announce async completion (save finished, request failed) with a live region, not only a visual change.

```vue
<script setup lang="ts">
const toast = useToast()
function save() {
  toast.add({ title: 'Saved successfully', color: 'success' })
}
</script>

<template>
  <div aria-busy="true" aria-live="polite">
    <UIcon name="i-lucide-loader-circle" class="animate-spin" />
    <span class="sr-only">Loading results</span>
  </div>
</template>
```

## ARIA usage boundaries

- Do not add ARIA where a native element already carries the semantics. No ARIA is better than bad ARIA.
- Never place `aria-label` on a non-interactive container to paper over a missing label.
- Use `role="presentation"` / `aria-hidden="true"` only for genuinely decorative wrappers.
- Icon-only buttons need an accessible name via `aria-label` or visually hidden text.

```vue
<!-- bad: icon-only button with no accessible name -->
<UButton icon="i-lucide-x" @click="close" />

<!-- good: accessible name provided -->
<UButton icon="i-lucide-x" aria-label="Close dialog" @click="close" />
```

## Common defects

- Inputs without an associated label.
- Icon-only buttons with no accessible name.
- Focus that escapes a modal, or is lost when the modal closes.
- Contrast below AA, or a component that breaks in dark mode.
- State communicated by color only.
- Mouse-only handlers on non-interactive elements.

```vue
<!-- bad: neither of these is operable or announced -->
<div @click="toggle">Menu</div>
<UInput v-model="q" placeholder="Search" />
```
