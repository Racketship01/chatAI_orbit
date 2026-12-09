# Layer Override Rules

Overriding replaces a layer's behaviour for the consumer. It is the last resort: it couples the app to a layer's internals and breaks quietly when the layer changes. Extend and compose first.

## Prefer extending over overriding

Escalate in this order, stopping at the first option that works:

1. **Configuration** — set a layer-provided option.
2. **Props / slots** — pass data or markup the component already accepts.
3. **Composition** — wrap the component or composable and add behaviour.
4. **Override** — replace the file, only when the layer explicitly supports it.

- Prefer component props, slots, composables, and configuration over replacing files.
- Use file replacement only when the layer documents the extension point.

## The allowed ways to override

- **Component override** — a same-named component in a higher-priority layer or the root app replaces the layer's component; Nuxt resolves by priority.
- **Config override** — the root app or a higher-priority layer sets a key a lower layer left open.
- **Route/rule override** — `routeRules` in the root app refine a layer's routes.

## Overriding components

- Never override a layer component with the same name unless intentional — it silently changes every consumer of that name.
- If a genuine override is needed, mirror the original's props, emits, slots, and behavior exactly.
- Document the override, the reason, the affected consumers, and how to remove it.
- Add a regression test that pins the overridden behavior. See [layer-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-testing.md).

## Overriding server routes and API behaviour

- Do not override a layer's server route or API contract without a documented **compatibility plan**: what changes, who consumes it, and how they migrate.
- A changed response shape is a breaking change — version it or add a new route instead of silently altering the old one.
- Preserve status codes, error shapes, and field names unless a breaking change is explicitly approved.

## Preserving public APIs

- Treat a layer's documented public API as a contract: components' props/emits/slots, composables' signatures, server routes' shape.
- Add, don't remove. Deprecate before deleting, and announce the removal.
- Keep backward compatibility where possible; a breaking change needs approval and a migration note.

## Documenting every override

- Record every override with what, where, why, which consumers, and the exit plan.
- Note the override in the consuming app's README or a short `OVERRIDES.md` — an undocumented override is a future bug.

## Checklist

- [ ] Configuration, props/slots, and composition were tried before overriding.
- [ ] The layer documents the extension point being used.
- [ ] Component overrides preserve the original public API and have regression tests.
- [ ] Server-route changes carry a written compatibility plan.
- [ ] Every override and its reason are documented.
