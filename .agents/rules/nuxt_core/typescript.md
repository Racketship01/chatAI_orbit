# TypeScript Rules

The project targets strict TypeScript. `tsconfig.json` references Nuxt's generated configs, so strictness is inherited from Nuxt's defaults plus any overrides added later. Do not weaken it to make a type error disappear.

`vue-tsc` is installed as a dev dependency, and `pnpm typecheck` runs `nuxt typecheck` against it. Run that script before proposing a commit.

## Core conventions

- No `any`. Use `unknown` at boundaries and narrow before use.
- No `@ts-ignore`. Use `@ts-expect-error` only with a comment explaining why, and only when no better option exists.
- No non-null assertion (`!`) to silence a nullability error. Handle the null case.
- Prefer `type` for data shapes and unions; `interface` only when declaration merging is genuinely needed.
- Prefer `readonly` and `as const` for fixed data; derive unions from arrays rather than retyping them.
- Type function parameters and return values explicitly when they are part of a module's public surface.
- Let inference work for locals and short-lived values. Annotating every line adds noise, not safety.

## Where types live

- Shared app types and DTOs: `app/types/`. This directory is **not** auto-imported — import explicitly.
- Server-only types: alongside the code in `server/utils/` or declared in the route file when used only there.
- Prisma-derived types: import from `@prisma/client` once Prisma is installed. Never redeclare a model shape by hand.

If the project later grows a `shared/` directory consumed by both app and server, move cross-boundary types there and update imports; do not duplicate them.

## Public API and boundary typing

- Server handler input: validate, then type from the validator's inferred output.

```ts
import { z } from 'zod'

const Body = z.object({
  title: z.string().min(1).max(200),
  visibility: z.enum(['private', 'public']).default('private'),
})

export default defineEventHandler(async (event) => {
  const body = Body.parse(await readBody(event))
  // body: { title: string; visibility: 'private' | 'public' }
})
```

- Prefer Zod or Valibot at the boundary so runtime validation and static types come from one definition. Pick one library and stay consistent — do not mix.
- Composable return values are public API. Give them an explicit return type or a named result type so callers get completion and refactors surface breakage.
- Prisma results: do not cast. Select the fields you need and let Prisma generate the exact type.

```ts
const items = await prisma.item.findMany({
  select: { id: true, title: true },
})
// items: { id: string; title: string }[]
```

## Avoid duplicating Prisma types

- Do not hand-write `Item` interfaces mirroring a Prisma model.
- For a subset of fields, use `Prisma.ItemGetPayload<{ select: { id: true; title: true } }>` or `Pick<Item, 'id' | 'title'>`.
- For "model plus relations", use `Prisma.ItemGetPayload<{ include: { owner: true } }>`.
- If a DTO must differ from the model (e.g. omit a secret), define it explicitly as a deliberate API contract and add a mapping function — that is a real boundary, not duplication.

## Generics and utilities

- Reach for a generic only when at least two concrete uses exist. Otherwise write the concrete type.
- Constrain generics: `<T extends Record<string, unknown>>`, not bare `<T>`.
- Prefer built-in utilities (`Pick`, `Omit`, `Partial`, `Awaited`, `ReturnType`) over hand-rolled equivalents.

## Vue components

`<script setup lang="ts">` in every component. No Options API. Type the component's public surface — props, emits, models, slots — explicitly; leave locals inferred.

```vue
<script setup lang="ts">
import type { VNode } from 'vue'

type Props = {
  items: readonly Item[]
  selectedId?: string
}
type Emits = {
  select: [id: string]
  cancel: []
}

const props = withDefaults(defineProps<Props>(), { selectedId: undefined })
const emit = defineEmits<Emits>()
const slots = defineSlots<{ empty: () => VNode[] }>()

const model = defineModel<string>({ required: true })
</script>
```

- Props: `defineProps<Props>()` with a locally declared `type Props`; export the type only when another module needs it. Defaults belong in `withDefaults(...)`, never in manual runtime branching.
- Emits: tuple syntax with named payloads — `defineEmits<{ select: [id: string]; cancel: [] }>()`. Untyped `defineEmits(['select'])` is not acceptable.
- Two-way binding: `defineModel<T>()` when the value is genuinely controlled by the parent. Do not emulate `v-model` with a prop plus a same-named emit.
- Slots: `defineSlots<{ default: (props: { item: Item }) => VNode[] }>()` so slot props are typed at the call site. Import `VNode` as a type.
- Expose: `defineExpose` only for imperative APIs a parent must call (focus, reset, scroll). Prefer props and events; a typed expose object, never an untyped bag of refs.
- State: `ref` for primitives, `computed` for derived values. Do not mirror one ref into another with `watch` — derive it. `watchEffect` is for side effects only.
- Shared state: a composable in `app/composables/` returning an explicit result type, or `useState` when it must survive navigation within the app.
- Async data: `useFetch()` / `useAsyncData()` inside `setup` with a stable `key`; always consume `pending`, `error`, and `data` so every state renders. Never leave a blank screen on error.
- Mutations: `$fetch()` inside event handlers only, never at the top level of `setup`. Reconcile cached SSR data with `refresh()` or `refreshNuxtData(key)`.
- Errors and loading: type local state explicitly (`const error = ref<string | null>(null)`) and surface user-safe messages. If a parent already holds the data, pass it down instead of letting the child fetch it again.
- Naming: PascalCase for types without an `I`/`T` prefix (`Props`, `TableColumn`, `UserDto`); camelCase props and emits in code, kebab-case in templates. Shared DTOs live in `app/types/`, which is not auto-imported — import them explicitly.
- Do not drill props more than one level. Lift the state into a composable, or use `provide`/`inject` with a typed `InjectionKey<T>` and note in the code why injection is warranted. The same applies to `defineExpose`: reaching two levels down is a design signal, not a shortcut.

## Verification

Run `pnpm typecheck` before proposing a commit, alongside `pnpm lint`. Treat type errors as build failures, not warnings.
