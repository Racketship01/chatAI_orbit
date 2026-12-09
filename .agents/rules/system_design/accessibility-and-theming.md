# Accessibility and Theming

Styling decisions must survive both themes and assistive technology. This file covers what color, motion, and focus choices cost when they go wrong.

## Light and dark are both first-class

Nuxt UI switches with a `.light` / `.dark` class on the root element. Consequences:

- Every themed surface uses semantic tokens, which resolve per theme. Do not add `dark:` for a token-backed surface.
- Every `--app-*` variable gets a value in **both** [themes/_light.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/themes/_light.scss) and [themes/_dark.scss](file:///c:/MagandaTeam-Project/chatAI/app/assets/scss/themes/_dark.scss). A missing counterpart means dark mode silently renders the light value.
- Verify a change in both themes before calling it done. Use the color-mode toggle in the dev server.

## Contrast

- Body text on its surface must meet **WCAG AA**: 4.5:1 for normal text, 3:1 for large text and UI boundaries.
- Prefer a token pair that already passes over a hand-tuned pair. `text-default` on `bg-default`, `text-muted` on `bg-elevated` are the safe defaults.
- Do not encode meaning in color alone. An error is text plus an icon, not a red border; a status is a label, not a hue. Color-blind users and forced-colors mode both break color-only cues.
- When you introduce an `--app-*` color, state its contrast ratio and the surface it sits on in the pull request.

## Never remove focus

- Do not write `outline: none` without a replacement. If a design calls for a custom ring, keep a visible `:focus-visible` style of at least 2px at 3:1 contrast.
- Tailwind's `outline-none` / `focus:outline-none` carries the same requirement.
- Nuxt UI primitives already manage focus rings — prefer them over custom focus CSS.

```scss
// good: a visible replacement, not a removal
.app-link {
  &:focus-visible {
    outline: 2px solid var(--ui-primary);
    outline-offset: 2px;
  }
}
```

## Motion

Respect the user's motion preference. Any non-trivial transition or animation must degrade:

```scss
.app-panel {
  transition: transform 200ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}
```

`base/_reset.scss` already disables smooth scrolling under `prefers-reduced-motion`. Extend that rule rather than adding a competing one.

## Targets and readability

- Interactive targets are at least 24×24 CSS pixels, ideally 44×44 on touch.
- Never set a font size below `0.875rem` for body copy.
- Body text starts at `1rem`; `base/_typography.scss` scales it up at `md`. Do not fight that scale in a component block.

## Forced colors and high contrast

Avoid `background-image` tricks and boxes drawn with shadows for anything meaningful — forced-colors mode drops both. Use real borders and real text, which keep their meaning when the OS overrides the palette.

## Do / Do not

| Do | Do not |
| --- | --- |
| Pair every `--app-*` variable in both theme files | Add a light-only variable |
| Keep a visible `:focus-visible` style | Remove outlines to match a mockup |
| Guard motion behind `prefers-reduced-motion` | Animate unconditionally |
| Pair color with text or an icon | Signal state by color alone |
| Use semantic tokens for themed surfaces | Add `dark:` variants for token-backed surfaces |

## See also

- [component/accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/component/accessibility.md) — markup and ARIA baseline.
- [design-tokens.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/design-tokens.md) — how tokens are defined.
- Skill [audit-style-consistency](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/styling/audit-style-consistency/SKILL.md).
