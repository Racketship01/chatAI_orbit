---
name: audit-style-consistency
description: Review this project's styling for consistency and safety — confirm Nuxt UI is used before custom CSS, semantic tokens are used instead of raw palette colors or hex values, no --ui-* variables are redeclared, every --app-* variable is paired across light and dark, scoped blocks are scoped, breakpoints come from the abstract scale, and Sass layers do not import Tailwind or Nuxt UI. Use when the user asks to audit, review, check, or clean up styling, find hard-coded colors, or verify style consistency. Do not use to change a theme (use customize-nuxt-ui-theme) or to restyle one component (use create-styled-component).
---

# Audit Style Consistency

Review styling against the project's rules and report findings with file paths and evidence. Audit only — do not refactor unless the user asks.

## 1. Scope

Identify what to audit from the request: a component, a folder, the whole `app/`, or the Sass layer. If unspecified, audit `app/` and `app/assets/scss/`.

## 2. Checks

Run each check and record the exact file and line for anything that fails.

**Custom CSS before Nuxt UI**
- Any hand-built `<button>`, `<input>`, `<select>`, or fixed-position overlay that a Nuxt UI primitive covers.
- Any replacement for `UButton`, `UInput`, `USelect`, `UModal`, `USlideover`, `UTable`, `UCard`, `UAlert`.

**Hard-coded visual values**
- Raw palette utilities for themed surfaces: `text-gray-500`, `bg-white`, `bg-slate-900`, and similar.
- Hex values (`#fff`, `#0f172a`) in a component or Sass rule for a themed surface.
- Any of the above where a semantic token exists (`text-muted`, `bg-elevated`, `border-default`).

**Token integrity**
- A `--ui-*` variable redeclared in project code (Nuxt UI owns those).
- An `--app-*` variable present in `themes/_light.scss` without a counterpart in `themes/_dark.scss`, or vice versa.

**Sass layer hygiene**
- `abstracts/` emitting actual CSS (it must emit none).
- `main.scss` or any project Sass file importing Tailwind or Nuxt UI.
- A literal `@media (min-width: …)` instead of the `mq()` mixin or a Tailwind prefix.
- A breakpoint, color, or size hard-coded inside a mixin instead of read from a token.
- A `@use` crossing layers the wrong way (`abstracts/` reaching into `base/`, `themes/`, or `components/`).
- A missing `_index.scss` barrel, or a consumer using a deep path instead of the barrel.

**Component style blocks**
- A `<style>` block without `scoped`, or without `lang="scss"`.
- A block over ~20 lines that should be a promoted `app-` class or a component.
- `:deep()` used where a Nuxt UI prop, `ui` key, or slot exists.
- `outline: none` / `outline-none` with no visible `:focus-visible` replacement.
- Animated transitions with no `prefers-reduced-motion` guard.

**Dark mode and responsiveness**
- A `dark:` variant on a surface a semantic token already handles.
- A themed surface checked in only one theme.
- Layout that does not degrade at a narrow viewport or uses desktop-first classes.

**Structure**
- Nuxt UI not registered, or `app/assets/css/main.css` / `app/assets/scss/main.scss` missing from the `css` array in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts), or the two entries out of order.

## 3. Report

Produce a table:

| Severity | File | Line | Issue | Fix |
| --- | --- | --- | --- | --- |

Severity levels:

- **Blocker** — breaks theming, dark mode, or accessibility (unscoped styles, missing focus, red), `--app-*` unpaired, Tailwind imported by Sass.
- **Warning** — inconsistent but working (raw palette color, literal `@media`, oversized style block).
- **Note** — style preference (class order, a token that could be extracted).

Order findings by severity, use clickable `file:///` links, and quote the offending line. Do not invent issues — every row needs evidence.

## 4. Verify the conclusion

Before reporting, confirm the audit itself is correct:

1. `pnpm build` — proves the Sass layer compiles and the `css` order holds.
2. `pnpm lint` and `pnpm typecheck` pass, or list the failures the audit explains.
3. `pnpm test`, if styled components have tests.

Do not claim a pass on a check you did not run.

## 5. Do not

- Do not fix findings unless the user asks; an audit is a report.
- Do not flag a rule the project does not have — cite the rule file for each finding.
- Do not report a styling preference as a blocker.
