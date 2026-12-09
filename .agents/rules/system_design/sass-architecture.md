# Sass Architecture

Applies to everything under `app/assets/scss/`. This project styles Nuxt UI components with Tailwind utilities first and uses Sass only as an authoring layer for tokens, mixins, and the few component-scoped styles Tailwind cannot express.

## Layer ownership (earlier entries win)

1. **Nuxt UI** — primitives, semantic colors, variants, slots. The default answer.
2. **Tailwind CSS** — the primary utility layer for layout, spacing, typography, and state.
3. **CSS variables** — the runtime design-token layer (`--ui-*` from Nuxt UI, `--app-*` owned here).
4. **Sass** — authoring only: variables, functions, mixins, and component-scoped styles. Emits CSS only when it must.
5. **Component `<style scoped>`** — last resort for a single component.

Never invert this order. A Sass rule that re-implements a Nuxt UI variant or a Tailwind utility is a bug, not a shortcut.

## Two entry points, one importer each

- [main.css](file:///c:/MagandaTeam-Project/chatAI/app/assets/css/main.css) imports Tailwind and Nuxt UI, and nothing else.
- [main.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/main.scss) imports the project Sass layers, and never Tailwind or Nuxt UI.

Tailwind v4 is compiled from `.css` using its own directives (`@layer theme`, `@theme default`, `@custom-variant`, `@source`). Nuxt UI's stylesheet uses `@import "#build/ui.css"`. These are not Sass-safe, so Sass must never parse them. Keeping the two entries separate is what makes the split safe.

[nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) registers both, in that order:

```ts
css: ['~/assets/css/main.css', '~/assets/scss/main.scss'],
```

Order is the cascade. `main.css` must stay first.

## Directory layout

```
app/assets/scss/
  main.scss        Entry point; @use of the layers below, in cascade order.
  abstracts/       No CSS output: variables, functions, mixins, _index barrel.
  base/            Global element styles: reset, typography.
  themes/          App-owned CSS variables, split by .light / .dark.
  components/      Reserved for repeated component classes; empty until then.
```

- Files are partials: `_name.scss`. Only `main.scss` omits the underscore.
- Each folder exposes an `_index.scss` barrel using `@forward`, so consumers write `@use '../base' as *` and never reach into a private file.

## Layer rules

- **`abstracts/` must emit zero CSS.** It holds only `$variables`, `@function`, and `@mixin` definitions. Anything that produces a rule belongs in `base/`, `themes/`, or `components/`.
- **`base/` is for global elements only** (`html`, `body`, `h1`–`h4`, `p`). It consumes Nuxt UI runtime variables; it does not define them.
- **`themes/` owns app variables only.** Nuxt UI already publishes its own tokens; do not redeclare `--ui-*` here. Every variable added to `_light.scss` needs a counterpart in `_dark.scss`.
- **`components/` stays empty until a class is reused.** One-off styling belongs in the component's scoped block, not here. When a pattern repeats, promote it to a class with a `app-` prefix.

## Sass module system

- Use `@use`, never the deprecated `@import`.
- Group `@use` at the top of the file, built-ins first (`sass:map`, `sass:math`), then project modules.
- Read values from maps with `map.get()` behind a lookup function that `@error`s on a bad key — see [_functions.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/abstracts/_functions.scss).
- Never reach across layers: a file in `components/` may `@use '../abstracts'`, but `abstracts/` never uses `base/`, `themes/`, or `components/`.

## Do / Do not

| Do | Do not |
| --- | --- |
| Put compile-time constants in `abstracts/_variables.scss` | Hard-code a breakpoint or color inside a mixin |
| Add runtime values as CSS variables in `themes/` | Add a Sass variable that produces a runtime token |
| Keep `base/` to element selectors | Style a Nuxt UI class from `base/` |
| Author shared patterns in `components/` with an `app-` prefix | Namespace Sass rules to fight Nuxt UI |
| Let Tailwind own layout and spacing | Rebuild a grid or flex helper as a mixin |

## Verify

Run `pnpm build` (Sass compiles through the Vite pipeline), then `pnpm lint` and `pnpm typecheck`. A Sass syntax error fails the build, not lint.
