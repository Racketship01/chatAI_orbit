---
name: create-shared-ui-layer
description: Create or extend a reusable UI layer containing only generic, design-system components and composables built on Nuxt UI, with no domain logic. Use when the user asks to build or extend a shared UI/design-system layer or move generic components into a reusable layer. Do not use for a single one-off component (keep it in the root app), for domain-specific UI (use create-domain-layer), or to create a brand-new layer's scaffolding (use create-nuxt-layer).
---

# Create a Shared UI Layer

Build reusable, generic, accessible UI on top of Nuxt UI. A UI layer knows nothing about any application's domain, routes, copy, or data.

**Prerequisite:** `@nuxt/ui` is installed and wired into the cascade — see [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md) and [nuxt-ui-integration.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/nuxt-ui-integration.md). If the layer does not exist yet, scaffold it first with [create-nuxt-layer](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/nuxt_layers/create-nuxt-layer/SKILL.md).

## 1. Confirm the component is generic

- Include only components that are reusable across apps and free of domain meaning (buttons, badges, layout, fields, empties).
- If it references a specific entity, route, or copy, it does not belong here — use [create-domain-layer](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/nuxt_layers/create-domain-layer/SKILL.md) or the root app.

## 2. Compose Nuxt UI primitives

- Build from `UButton`, `UInput`, `UCard`, `UModal`, `UTable`, `UBadge`, `UAlert`, `useToast()`, and friends.
- Do not re-implement a primitive with raw HTML plus Tailwind.

## 3. Type the interface fully

- Type props, emits, slots, and `defineModel` usage. Use `withDefaults` for defaults.
- No `any`; no non-null assertions to silence errors.

## 4. Use design tokens and theming

- Use semantic tokens (`text-default`, `text-muted`, `bg-elevated`, `border-default`) and Nuxt UI theme config.
- Never hard-code brand colors, hex values, or text where a token or prop exists. Theming belongs in `app.config.ts`'s `ui` block — see [design-tokens.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/design-tokens.md).

## 5. Keep it domain-free

- No hard-coded routes, API calls, data fetching, business rules, or application copy.
- Pass data and labels in via props/slots; let consumers supply domain specifics.

## 6. Support accessibility, dark mode, and responsiveness

- One purpose per component; labelled controls, visible focus, semantic markup.
- Verify in light and dark and at mobile/tablet/desktop widths; meet WCAG AA contrast.
- See [accessibility-and-theming.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/accessibility-and-theming.md).

## 7. Document usage and customization

- Add the component to the layer README's public API with a usage example and its props/slots.

## 8. Add examples and tests

- Provide a usage example; add component tests asserting rendered output, props, and emitted events.
- Mock any dependency; see [layer-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-testing.md).

## 9. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Checklist

- [ ] The component is generic; no domain logic, routes, or API calls.
- [ ] Built from Nuxt UI primitives, not hand-rolled equivalents.
- [ ] Props, emits, slots, and models are fully typed.
- [ ] Semantic tokens/theming used; no hard-coded colors or copy.
- [ ] Accessible, dark-mode, and responsive behavior verified.
- [ ] Documented in the layer README with a usage example.
- [ ] Tests cover rendered output and interaction.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass.
