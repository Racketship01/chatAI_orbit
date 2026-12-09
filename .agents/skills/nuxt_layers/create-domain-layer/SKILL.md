---
name: create-domain-layer
description: Create or extend a domain-specific Nuxt layer (for example admin, billing, or catalog) with a clear boundary, public API, and server-side data access and authorization. Use when the user asks to build or extend a domain module or feature layer, or to group a domain's pages, components, composables, and server routes into a layer. Do not use for generic UI (use create-shared-ui-layer) or to scaffold an empty layer (use create-nuxt-layer).
---

# Create a Domain Layer

Group one domain's pages, components, composables, types, and server routes behind a documented boundary, consuming shared layers through their public APIs.

**Prerequisite:** If the layer does not exist yet, scaffold it with [create-nuxt-layer](file:///c:/MagandaTeam-Project/chatAI/.agents/skills/nuxt_layers/create-nuxt-layer/SKILL.md) first.

## 1. Define the domain boundary and public API

- State what the domain owns and what it exposes: routes, components, composables, server routes.
- Write it in the layer README before coding — see [layer-boundaries.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-boundaries.md).

## 2. Keep the domain's code together

- Place pages (`app/pages/`), components (`app/components/`), composables (`app/composables/`), types, and server routes (`server/api/`) in the layer when they belong to this domain.
- Match root naming conventions.

## 3. Don't reach into other domains

- Never import implementation details from another domain layer.
- Use shared `ui`, `auth`, and `api`/`core` layers through their public APIs only.

## 4. Keep data access server-side

- Put database access in `server/`; never import a database client into `app/` or browser code.
- Follow [layer-security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-security.md).

## 5. Apply authorization in server routes

- Require the session and authorize per record inside server handlers, scoping the query to the caller.
- Use route middleware only as a UX guard — the server is the boundary.
- Nuxt Auth Utils is the intended auth layer but is **not installed yet**; do not ship endpoints that assume an authenticated user until it is.

## 6. Document routes, contracts, permissions, dependencies

- In the README: the routes it adds, its API contracts, required permissions, and its dependencies on other layers.

## 7. Add tests for public behavior and server routes

- Cover components/composables' public behavior and server routes' status codes, shape, validation, and authorization.
- Mock the database and external APIs; see [layer-testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_layers/layer-testing.md).

## 8. Verify

Run, in order, using only existing commands:

```
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Checklist

- [ ] The domain boundary and public API are documented.
- [ ] Domain code (pages, components, composables, types, server routes) is grouped in the layer.
- [ ] No imports from another domain layer's internals.
- [ ] Shared layers are used only through their public APIs.
- [ ] Database access is server-side only.
- [ ] Authorization is enforced per request and per record in server routes.
- [ ] Routes, contracts, permissions, and dependencies are documented.
- [ ] Tests cover public behavior and server routes.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass.
