# Testing Rules

Applies to component tests under `tests/`. The project uses Vitest with `@nuxt/test-utils` (Nuxt environment), `@vue/test-utils`, and happy-dom, configured in [vitest.config.ts](file:///c:/MagandaTeam-Project/chatAI/vitest.config.ts). Run tests with `pnpm test` and watch them with `pnpm test:watch`.

## Use the existing framework

- Write tests for the installed runner. Do not add Jest, Mocha, or any other runner without explicit approval.
- If [vitest.config.ts](file:///c:/MagandaTeam-Project/chatAI/vitest.config.ts) or the `test` script is missing, stop and report instead of scaffolding an alternative runner.

## Where tests live

- Tests live in `tests/` at the repository root and are named `*.test.ts`.
- Mirror the component's path: `tests/components/StatusBadge.test.ts` for `app/components/StatusBadge.vue`.
- Import the component under test by explicit path (`~/components/StatusBadge.vue`); do not rely on auto-import resolution in tests.
- Mount with `mountSuspended` from `@nuxt/test-utils/runtime` so Nuxt auto-imports, plugins, and app context resolve.

```ts
import { mountSuspended } from '@nuxt/test-utils/runtime'
import StatusBadge from '~/components/StatusBadge.vue'

const wrapper = await mountSuspended(StatusBadge)
```

## Test behavior, not implementation

- Assert on user-visible output: rendered text, roles (`getByRole`), labels, and emitted events.
- Never assert on internal refs, private state, or component-instance method names.
- A refactor that preserves behavior must not break the test.

## What to cover

- Required props render as expected.
- Optional-prop defaults apply when the prop is omitted.
- Each emitted event fires with its payload.
- Slot content is injected and rendered.
- Loading, empty, and error states.
- Disabled state prevents interaction.
- Accessibility basics: accessible name via `getByRole('button', { name: ... })`, and label association for inputs.

## Keyboard interactions

- Trigger the interactions the component implements itself: `await wrapper.trigger('keydown.enter')`, `keydown.space`, and Tab-order assertions.
- Do not re-test Nuxt UI's internal focus trap or Escape handling — that is the library's test surface.

```ts
await wrapper.get('input').trigger('keydown.enter')
expect(wrapper.emitted('submit')).toHaveLength(1)
```

## Mock API calls

- Never call a real database or a real HTTP endpoint.
- Stub `useFetch` / `$fetch` with `vi.stubGlobal('$fetch', vi.fn())` or `mockNuxtImport` from `@nuxt/test-utils/runtime`.
- Assert that the component renders the mocked success payload and the mocked error payload.

```ts
import { mockNuxtImport } from '@nuxt/test-utils/runtime'

const fetchMock = vi.fn()
mockNuxtImport('useFetch', () => {
  return () => ({ data: ref(null), pending: ref(false), error: ref(new Error('fail')) })
})
```

## Async and determinism

- Await async flows: `await wrapper.find(...)`, `await nextTick()`, and `flushPromises()`.
- Do not use arbitrary `setTimeout` sleeps.
- Do not rely on the current time, locale, or network. Use fake timers (`vi.useFakeTimers()`) when date formatting is involved.

## Example

`StatusBadge` does not exist in this repository yet; the block below is an illustrative example.

```ts
import { describe, it, expect, vi } from 'vitest'
import { mountSuspended, mockNuxtImport } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import StatusBadge from '~/components/StatusBadge.vue'

const fetchMock = vi.fn()
mockNuxtImport('useFetch', () => {
  return () => ({
    data: ref({ label: 'Online' }),
    pending: ref(false),
    error: ref(null),
    refresh: fetchMock,
  })
})

describe('StatusBadge', () => {
  it('renders the mocked success payload', async () => {
    const wrapper = await mountSuspended(StatusBadge, { props: { id: '42' } })
    await flushPromises()

    expect(wrapper.text()).toContain('Online')
    expect(wrapper.getByRole('status')).toBeTruthy()
  })

  it('shows a loading state and emits refresh with the id', async () => {
    const wrapper = await mountSuspended(StatusBadge, {
      props: { id: '42', loading: true },
    })

    expect(wrapper.get('[aria-busy="true"]').exists()).toBe(true)

    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('refresh')).toHaveLength(1)
    expect(wrapper.emitted('refresh')?.[0]).toEqual(['42'])
  })
})
```

## Checklist

- A regression in the behavior makes the test fail.
- The test asserts user-visible behavior, not internals.
- Loading, empty, and error states are covered.
- Network calls are mocked; no real endpoint is hit.
- `pnpm test` passes.
