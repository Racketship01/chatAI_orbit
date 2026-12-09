# Design Tokens

Tokens are the shared vocabulary between Nuxt UI, Tailwind, Sass, and the browser. Two kinds exist here and they are not interchangeable: **runtime tokens** (CSS variables) and **compile-time values** (Sass variables).

## The one rule

> If a value must change at runtime — per theme, per user, per viewport — it is a **CSS variable**. If a value only exists while Sass is compiling — a breakpoint, a math constant, a lookup key — it is a **Sass variable**.

Mixing these is the most common mistake. A Sass variable cannot respond to `.dark`; a CSS variable cannot be read by a mixin at compile time.

## Runtime tokens (CSS variables)

### Nuxt UI owns `--ui-*`

Nuxt UI publishes its tokens to the root: `--ui-text`, `--ui-text-muted`, `--ui-text-highlighted`, `--ui-bg`, `--ui-bg-muted`, `--ui-bg-elevated`, `--ui-border`, `--ui-radius`, `--ui-container`, and per-color scales. **Never redeclare these** — override the Nuxt UI theme layer instead ([app.config.ts](file:///c:/MagandaTeam-Project/chatAI/app.config.ts) or the documented CSS-variable entry point).

Prefer the Tailwind utilities that read them (`text-default`, `text-muted`, `bg-elevated`, `border-default`) over `var(--ui-…)` in raw CSS.

### This project owns `--app-*`

App-specific runtime values that Nuxt UI has no token for use an `--app-` prefix and live in `themes/`:

- `themes/_light.scss` → the `.light` scope
- `themes/_dark.scss` → the `.dark` scope

Every variable added to one file must be added to the other, or dark mode silently falls back to the light value.

```scss
// app/assets/scss/themes/_light.scss
.light {
  --app-overlay-scrim: rgb(15 23 42 / 40%);
}
```

```scss
// app/assets/scss/themes/_dark.scss
.dark {
  --app-overlay-scrim: rgb(0 0 0 / 60%);
}
```

Consume it as `bg-[var(--app-overlay-scrim)]` or inside a scoped style block. Record the pair in the token table below when you add one.

## Compile-time values (Sass variables)

Live in [_variables.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/abstracts/_variables.scss) as maps, so a lookup function can validate the key.

```scss
$breakpoints: (
  'sm': 40rem,
  'md': 48rem,
  'lg': 64rem,
  'xl': 80rem,
  '2xl': 96rem,
);
```

The breakpoint scale mirrors Tailwind v4. Add a key only when Tailwind lacks it; otherwise use Tailwind's prefix (`md:`) directly.

Rules for compile-time values:

- Group them in a map, never as loose `$a`, `$b`, `$c` siblings.
- Access them through a function ([_functions.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/abstracts/_functions.scss)) that `@error`s on an unknown key, so a typo fails the build instead of emitting a broken rule.
- Never put a color, font size, or radius here. Those are either a Nuxt UI token or an `--app-` variable.

## Naming

- App CSS variables: `--app-<group>-<role>` (`--app-overlay-scrim`, `--app-chart-grid`).
- Sass maps: plural noun (`$breakpoints`, `$z-layers`).
- Mixins: verb or condition (`mq`, `visually-hidden`).

## Token check

Before adding a token, answer all four:

1. Does Nuxt UI already publish one? Use it instead.
2. Must it change between light and dark, or at runtime? → `--app-*` CSS variable, in **both** theme files.
3. Is it a compile-time constant? → Sass map + lookup function.
4. Does the value appear in more than one file? If yes, it is a token. If no, inline it.

## See also

- [component-styling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/component-styling.md) — consuming tokens in a component.
- [accessibility-and-theming.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/accessibility-and-theming.md) — contrast requirements for token pairs.
- Skill [create-scss-design-token](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/styling/create-scss-design-token/SKILL.md).
