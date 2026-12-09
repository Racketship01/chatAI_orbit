---
name: create-scss-mixin
description: Write a reusable SCSS mixin in app/assets/scss/abstracts/_mixins.scss that consumes the project's token maps, follows the naming convention, and is @forwarded through the abstracts barrel — for patterns Tailwind utilities cannot express. Use when the user asks for a mixin, a reusable style snippet, a media-query helper, a visually-hidden utility, or a shared pattern that repeats across components. Do not use for a one-off component rule (use create-styled-component) or for a value that only needs a token (use create-scss-design-token).
---

# Create an SCSS Mixin

A mixin is for a pattern Tailwind cannot express and that repeats. If Tailwind or a Nuxt UI variant already covers it, do not write one.

## 1. Check it is warranted

- Can Tailwind express it (`flex`, `gap-4`, `md:`)? Use Tailwind; skip the mixin.
- Can a Nuxt UI prop or variant express it? Use the prop.
- Will it be used in fewer than two places? Inline it in the component.

Only a reusable pattern that neither layer expresses becomes a mixin.

## 2. Write it in `abstracts/_mixins.scss`

Add to [abstracts/_mixins.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/abstracts/_mixins.scss). Built-in modules first, then project modules:

```scss
@use 'sass:map';
@use 'functions' as fn;

@mixin visually-hidden {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
```

Rules:

- Take values from `abstracts/_variables.scss`, read through a lookup function — never hard-code a breakpoint, color, or size.
- A mixin may `@use` other `abstracts/` files (its siblings). It must not `@use` `base/`, `themes/`, or `components/`.
- Take `@content` when the caller supplies the body — the media-query pattern:

```scss
@mixin mq($name) {
  @media (min-width: fn.bp($name)) {
    @content;
  }
}
```

- One responsibility per mixin. Do not add boolean flags that switch behavior; write a second mixin instead.

## 3. Naming

- Verb or condition: `mq`, `visually-hidden`, `truncate-lines`, `focus-ring`.
- Kebab-case, lowercase, no `app-` prefix (that prefix is for CSS classes, not mixins).

## 4. Export it

Mixin files are already re-exported by [abstracts/_index.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/abstracts/_index.scss) via `@forward 'mixins';`. If you add a new partial, add its `@forward` there too.

Consumers import the barrel, never a deep path:

```scss
@use '@/assets/scss/abstracts' as *;
```

## 5. Verify

1. `pnpm build` — confirms the mixin compiles and every `@use` resolves.
2. Confirm at least one real call site exists, or the mixin is dead code.
3. `pnpm lint` and `pnpm typecheck` pass.

## 6. Report

State: the mixin name and signature, what it replaces, where it is used, and the checks that passed.

## Guardrails

- No mixin that re-implements a Tailwind utility or a Nuxt UI variant.
- No hard-coded literal inside a mixin body.
- No `@use` of a non-`abstracts/` layer from `abstracts/`.
