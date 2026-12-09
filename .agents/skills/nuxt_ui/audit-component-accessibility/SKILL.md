---
name: audit-component-accessibility
description: Audit a Nuxt UI component or page in this Nuxt 4 app for accessibility and usability against fixed check groups (semantics, focus and keyboard, visual, states, async and live regions), report findings by file and line, then apply minimal fixes. Use when the user asks to audit, review, or improve the accessibility of a component or page, or when a component is suspected of keyboard, contrast, or screen-reader problems. Do not use to build a new component or interactive workflow (use create-feature or create-modal-or-drawer) or for restyling with no accessibility concern (use customize-nuxt-ui-theme).
---

# Audit Component Accessibility

Review the target against fixed check groups, report findings with evidence, then fix only what was found — smallest surface first.

**Prerequisite:** `@nuxt/ui` must be installed (`pnpm add @nuxt/ui`) and registered in the `modules` array of [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts), and [app/assets/css/main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css) must exist. If any of these is missing, stop and report it — the audit assumes the primitives, not replacements for them.

## 1. Establish scope

- Confirm the file or component list under audit. Name each path explicitly.
- Confirm whether the audit is static review only, or also runs the app with `pnpm dev` to exercise interaction.
- If the scope is a page, include every component it renders; if it is a component, include the consumers of its slots.
- Do not silently expand scope. Ask before including unrelated components.

## 2. Group 1 — semantics and naming

| Check | How to verify | Severity |
| --- | --- | --- |
| Semantic elements used for their purpose | Read markup: `button`/`a`/`ul` via Nuxt UI components instead of `div` with a click handler | Major |
| Heading order is sequential | Inspect the rendered tree: `h1` → `h2` → `h3`, no skipped levels | Major |
| Icon-only controls have accessible names | Every icon-only control carries an accessible name (`aria-label` or visible text) | Blocker |
| Inputs have associated labels | Each field is wrapped by `UFormField` or otherwise labelled | Blocker |
| Images have `alt` text | `alt` present; empty `alt` only for decorative images | Major |
| Lists, tables, and groups use correct roles | Use `ul`/`ol`/`table` or Nuxt UI equivalents, not styled `div`s | Minor |

## 3. Group 2 — focus and keyboard

| Check | How to verify | Severity |
| --- | --- | --- |
| Logical tab order | Tab through the target; the order matches the visual order | Major |
| No keyboard traps | Tab and Shift+Tab always leave the target | Blocker |
| Visible focus indicator | Focus ring is visible against both themes | Major |
| Escape closes overlays | Open any overlay and press Escape | Major |
| Arrow-key behaviour provided by primitives | Menus, selects, and tabs respond to arrow keys through the primitive | Minor |
| No `@click` on non-interactive elements | Search for `@click` on `div`/`span`; use a `UButton` or add the correct role and key handling | Blocker |

- Do not add keyboard handlers to elements the primitive already makes interactive; use the primitive.

## 4. Group 3 — visual

| Check | How to verify | Severity |
| --- | --- | --- |
| Contrast ratios (body text) | Measure against WCAG AA 4.5:1 in light and dark mode | Major |
| Contrast ratios (large text and UI) | Measure against 3:1 in light and dark mode | Major |
| State not communicated by color alone | Pair color with an icon or text | Major |
| Text scales without clipping | Zoom to 200%; no clipping or overlap | Minor |
| Responsive at small widths | Resize to a narrow viewport; no horizontal scroll or hidden controls | Minor |
| Touch target size | Interactive targets at least 24x24 CSS px (44x44 preferred) | Minor |

## 5. Group 4 — states

| Check | How to verify | Severity |
| --- | --- | --- |
| Loading state exists | Force the pending path; a loading indicator renders | Major |
| Empty state exists | Render with no data; an empty message renders | Major |
| Error state exists | Force a failure; a safe message renders and is announced | Major |
| Disabled state is correct | Disabled controls are non-interactive and styled | Minor |
| Success state is announced | Complete an action; the result is announced | Major |
| `aria-busy` on pending regions | Pending containers set `aria-busy` | Minor |
| Spinner-only states have a text alternative | Any spinner has adjacent or `sr-only` text | Major |

## 6. Group 5 — async and live regions

| Check | How to verify | Severity |
| --- | --- | --- |
| Save completion announced | Complete a save; a Nuxt UI toast or live region reports it | Major |
| Delete completion announced | Complete a delete; the removal is announced | Major |
| Load completion announced | A slow load announces readiness | Minor |
| No duplicate announcements | One event produces one announcement, not both a toast and a live region | Minor |

- Prefer Nuxt UI toast/notification primitives for async feedback.
- Use a single polite live region per message; do not double-report.

## 7. Report findings before fixing

Produce a table and share it before editing:

| File | Line | Severity | Requirement violated | Recommended fix |
| --- | --- | --- | --- | --- |
| `app/components/IconButton.vue` | 4 | Blocker | Icon-only control has no accessible name | Add `aria-label="Close"` |
| `app/components/ItemForm.vue` | 12 | Blocker | Input has no associated label | Wrap the input in a `UFormField` |

- Wait for the user's confirmation before applying fixes, unless the user already asked for the fixes in the same request.
- Report blockers first; do not bury them under minor findings.

## 8. Apply minimal fixes

- Change the smallest possible surface — one control, one wrapper, one prop.
- Prefer Nuxt UI components and their documented props and slots over hand-rolled ARIA.
- Add ARIA only where native semantics cannot express the intent; native beats ARIA.
- Do not restyle unrelated areas while fixing accessibility.
- Re-run the check groups on every file you changed.

## 9. Limits of this audit

- This is a rule-based review. It is not a substitute for automated axe or Lighthouse runs, and it is not a substitute for manual testing with a real screen reader.
- Findings that need human verification: contrast measured on real rendered pixels, screen-reader announcement wording, and focus behaviour in specific browser and assistive-technology combinations. Mark these as requiring manual confirmation rather than asserting them as fixed.
- Do not claim WCAG conformance from this audit alone.

## 10. Example: before and after

Two representative findings fixed. Example only.

Before — an icon-only button with no name and an input with no label:

```vue
<template>
  <div>
    <UButton icon="i-lucide-x" @click="close" />
    <UInput v-model="title" />
  </div>
</template>
```

After — a named icon-only button and a labelled field:

```vue
<template>
  <div>
    <UButton icon="i-lucide-x" aria-label="Close dialog" @click="close" />
    <UFormField label="Title">
      <UInput v-model="title" />
    </UFormField>
  </div>
</template>
```

Regression test that guards the accessible name, using the repository's `mountSuspended` convention:

```ts
// tests/components/IconOnlyButton.test.ts
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { within } from '@testing-library/vue'
import IconOnlyButton from '~/components/IconOnlyButton.vue'

describe('IconOnlyButton', () => {
  it('exposes an accessible name for the icon-only control', async () => {
    const wrapper = await mountSuspended(IconOnlyButton)
    const { getByRole } = within(wrapper.element as HTMLElement)
    expect(getByRole('button', { name: 'Close dialog' })).toBeTruthy()
  })
})
```

## 11. Validation checklist

- [ ] Every finding has a file path and a line number.
- [ ] Findings are grouped by severity, blockers first.
- [ ] Fixes are minimal and confined to the audited files.
- [ ] No ARIA was added where native semantics suffice.
- [ ] Light and dark mode were both checked.
- [ ] Tests were added for the accessible-name regression.

## 12. Verify

- Run `pnpm lint` and `pnpm typecheck`.
- Run `pnpm test`, including the new accessible-name test.
- Do not report the audit as complete while a check fails.
