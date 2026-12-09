# Layer Boundary Rules

Ownership decides where code lives. Ambiguous ownership is the root cause of duplicated components and conflicting configuration. The ownership model below is the contract.

## Ownership model

| Concern | Belongs in |
| --- | --- |
| Shared design system, primitives, tokens, generic composables | `layers/ui` |
| Shared authentication, session, and authorization helpers | `layers/auth` |
| Shared database access, server utilities, API contracts | `layers/api` or `layers/core` |
| Domain-specific pages, components, composables, server routes | `layers/<domain>` (e.g. `admin`, `billing`, `catalog`) |
| Application-specific routes, layouts, and deployment configuration | Root app |
| Environment-specific overrides | Root app or a dedicated deployment layer |

## What belongs in the root app

- The actual routes and layouts of *this* application, its SEO copy, and its navigation.
- Deployment configuration (Dockerfile, platform settings, runtime env).
- Wiring specific to this app: which layers it uses and in what order.
- Anything consumed by exactly one app and nothing else.

## What must not be in a layer

- A single page, a one-off component, or a temporary experiment.
- Copy, routes, or branding specific to one application.
- Hard-coded environment values, URLs, secrets, or deployment behaviour.
- Anything only the root app consumes.

## Public vs internal API

- **Public API** — the files a layer documents in its README as consumable: exported components, composables, utils, types, and server routes.
- **Internal** — everything else: private helpers, unexported internals, test fixtures.
- Consumers import the public API only; reaching into an internal path is a boundary violation and a future breaking change.

## Allowed cross-layer dependencies

- A domain layer may depend on `ui`, `auth`, and `api`/`core` through their public APIs.
- A layer may depend on a published package by version.
- Dependencies flow "downward" to more generic layers, never "upward" to a specific app.

## Forbidden cross-layer dependencies

- Cycles between layers.
- Importing another layer's internal file by path.
- A shared layer importing a domain layer.
- Any layer importing from the root app.
- Re-declaring or shadowing another layer's public component, composable, or route.

## Shared types, DTOs, and constants

- Shared types and DTOs live in the most generic layer that needs them (`core`/`api`), never duplicated.
- Export them from the public API; consumers import, never copy.
- Constants that encode a contract (status enums, route names) belong with the type they describe.
- Never define the "same" type in two layers — reconcile into one and import it.

## Avoiding duplication

- Before writing a component, composable, util, or server route, search every layer and the root app for an existing equivalent.
- One concept, one home. A near-duplicate is refactored into the shared layer rather than forked.

## Moving code between layers

- Moving code across a boundary changes ownership and can break consumers; require approval first.
- Record the move, then update every affected README and import.

## Checklist

- [ ] Every file has exactly one owning layer or the root app.
- [ ] Consumers import only documented public APIs.
- [ ] Cross-layer imports go downward, are explicit, and contain no cycles.
- [ ] Shared types/DTOs/constants are defined once and imported.
- [ ] No layer contains app-specific routes, copy, secrets, or deployment config.
- [ ] Code moves across boundaries only with approval and a README update.
