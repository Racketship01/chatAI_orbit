---
name: create-scss-design-token
description: Add a design token to this project at the correct layer — a runtime CSS variable in app/assets/scss/themes (paired across _light.scss and _dark.scss) or a compile-time Sass map entry in app/assets/scss/abstracts with a validating lookup function. Use when the user asks to add a design token, introduce a themeable value, define a new color or spacing scale, or make a value configurable across light and dark mode. Do not use to change the Nuxt UI primary color (use customize-nuxt-ui-theme) or to write a mixin (use create-scss-mixin).
---

# Create an SCSS Design Token

Add a token at the right layer, and only when a token is actually warranted.

## 1. Decide whether a token is needed

Check, in order:

1. **Does Nuxt UI already publish it?** Tokens like `--ui-text`, `--ui-bg-elevated`, `--ui-border`, `--ui-radius`, `--ui-primary` exist. Use them; do not redeclare `--ui-*`. Prefer the Tailwind utilities that read them (`text-muted`, `bg-elevated`, `border-default`).
2. **Does it change at runtime** (per theme, per user, per viewport)? → a CSS variable.
3. **Is it a compile-time constant** (breakpoint, math value, lookup key)? → a Sass map entry.
4. **Does it appear in more than one file?** If not, inline it.

If none apply, stop — inlining is the right answer.

## 2a. Runtime token → `--app-*` CSS variable

App-specific runtime values use an `--app-` prefix and live in the theme scope.

Add to [themes/_light.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/themes/_light.scss):

```scss
.light {
  --app-overlay-scrim: rgb(15 23 42 / 40%);
}
```

Add the counterpart to [themes/_dark.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/themes/_dark.scss):

```scss
.dark {
  --app-overlay-scrim: rgb(0 0 0 / 60%);
}
```

**Both files or neither.** A variable with only a light value renders the light value in dark mode.

Consume it with a Tailwind arbitrary value (`bg-[var(--app-overlay-scrim)]`) or inside a scoped style block.

## 2b. Compile-time value → Sass map + lookup

Group values in a map in [_variables.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/abstracts/_variables.scss):

```scss
$z-layers: (
  'base': 0,
  'dropdown': 1000,
  'modal': 2000,
  'toast': 3000,
);
```

Expose a lookup in [_functions.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/abstracts/_functions.scss) that fails loudly on a typo:

```scss
@use 'sass:map';
@use 'variables' as vars;

@function z($name) {
  @if not map.has-key(vars.$z-layers, $name) {
    @error "Unknown z-layer `#{$name}`. Expected one of: #{map.keys(vars.$z-layers)}.";
  }

  @return map.get(vars.$z-layers, $name);
}
```

Never export a loose `$scalar` as a sibling of the map, and never read a map with bare `map.get()` outside its function.

## 3. Naming

- CSS variables: `--app-<group>-<role>` (`--app-overlay-scrim`, `--app-chart-grid`).
- Sass maps: plural noun (`$breakpoints`, `$z-layers`).
- Lookup functions: short and lowercase (`bp`, `z`).

## 4. Verify

1. `pnpm build` — a bad map key throws at compile time, so this is the real check.
2. Confirm both theme files carry the new variable when it is runtime.
3. Confirm the value is reachable where it is used (grep for the token name).
4. `pnpm lint` and `pnpm typecheck` pass.

## 5. Report

State: the token name, which layer it landed in, the light/dark pair (if runtime), and the check that passed.

## Guardrails

- Never redeclare a `--ui-*` variable.
- Never store a runtime value in a Sass variable — it cannot respond to `.dark`.
- Never hard-code a breakpoint or color inside a mixin; read it from a token.
