# Page Accessibility Rules

Applies to every page. Component-level rules live in [component/accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/component/accessibility.md) and [accessibility-and-theming.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/accessibility-and-theming.md); this file covers what a *page* must do.

## Structure

- Give every page exactly one `<h1>` that names the page; keep heading levels in order with none skipped.
- Wrap content in semantic landmarks: a single `<main>`, plus `<header>`, `<nav>`, `<aside>`, and `<footer>` where they apply. Prefer these over `<div>`.
- Use `<ul>` / `<ol>` for collections and `<table>` (or `UTable`) for tabular data; do not fake a table with divs.
- Keep landmarks distinct from the visual chrome so a screen-reader user can jump between regions.

## Titles and metadata

- Set a unique, descriptive title per page with `useSeoMeta({ title, description })`, identifying both the page and the app.
- The document title is announced first; never leave it as the app name alone.
- Provide a description, and canonical/Open Graph data when the page is public and shareable.

## Forms and controls

- Associate every control with a label (`UFormField` / `<label for>`); a placeholder is not a label.
- Group related controls in a `<fieldset>` with `<legend>`, or a `UFormField` group.
- Announce validation errors in text tied to the field (`aria-describedby`), never by color alone.
- Keep the submit control reachable and operable by keyboard.

## Keyboard and focus

- Every interactive element must be reachable by Tab and operable by keyboard.
- Keep a visible `:focus-visible` style on all interactive elements; never remove an outline without an equally visible replacement.
- After a client-side navigation, move focus to the page `<h1>` or a skip target so the change is announced.
- Provide a "skip to content" link as the first focusable element when the page has significant chrome.
- Manage focus when a `UModal` / `USlideover` opens and restore it on close; rely on the Nuxt UI primitive for the focus trap.

## Status and errors

- Announce async results with `role="status"` (polite) or `role="alert"` (assertive); do not rely on a visual-only spinner.
- Pair color with an icon or text for every state: success, warning, error, selected, disabled.
- Give empty and error states real text describing what happened and what to do next.

## Contrast and theming

- Meet WCAG AA: 4.5:1 for body text and 3:1 for large text and UI boundaries, in **both** light and dark themes.
- Use Nuxt UI semantic tokens (`text-default`, `text-muted`, `bg-elevated`, `border-default`), never a raw hex, so theming holds.
- Verify the page at mobile, tablet, and desktop widths, in both themes.
- Guard page animation behind `prefers-reduced-motion`, and keep targets at least 24×24 CSS px (44×44 on touch).

## Checklist

- [ ] Exactly one `<h1>`; heading levels in order.
- [ ] Semantic landmarks (`main`, `nav`, `header`, `footer`) are used.
- [ ] Unique `title` and a `description` set via `useSeoMeta()`.
- [ ] Every control has a programmatic label.
- [ ] Full keyboard operability with a visible focus style.
- [ ] Async results and errors are announced; color is never the only signal.
- [ ] WCAG AA contrast verified in light and dark.
- [ ] Verified at mobile, tablet, and desktop widths.
