---
name: audit-server-api
description: Audit API endpoints and server middleware for security, consistency, and maintainability — direct Prisma in handlers, business logic in middleware, missing validation or authorization, leaked sensitive fields, inconsistent errors/status codes, and duplicated queries — then produce a prioritized remediation plan. Use when the user asks to review, audit, or assess the server API, endpoints, or middleware. Report first; apply fixes only after presenting findings.
---

# Audit the Server API

Review endpoints, middleware, repositories, and utilities, then report findings before changing anything. This is a read-only audit unless the user approves fixes.

## 1. Read the governing rules

Read all seven rule files under `.agents/rules/server_api/`, plus [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/prisma.md) and [security.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/security.md).

## 2. Inventory the surface

- List every route under `server/api/` (method, path, auth requirement).
- List middleware under `server/middleware/` (order, concern).
- List repositories in `server/repository/` and helpers in `server/utils/`.

## 3. Detect layering violations

- **Prisma accessed directly inside an API handler** — must move to a repository.
- **Business logic in middleware** (ownership, state rules) — must move to a handler/service.
- **HTTP concerns in a repository** (event, body, cookies, status codes) — must be removed.
- Duplicated repository queries that should be one function.

## 4. Detect missing security controls

- Endpoints with no authentication where data is private.
- Missing per-record authorization (fetch-then-compare instead of scoped queries).
- Missing input validation on body/query/params/headers.
- `setUserSession()` called outside a server handler.
- Secrets, connection strings, or `.env` values in code.

## 5. Detect leaked data

- Responses returning sensitive fields (password hashes, tokens, internal metadata).
- Raw database rows returned instead of DTOs.
- Stack traces, Prisma errors, SQL, or file paths in a response.

## 6. Detect inconsistency

- Inconsistent HTTP status codes for the same situation (create not returning `201`, delete not `204`).
- Inconsistent error shapes across endpoints.
- Handlers over the ~150-line threshold that need extraction.
- Non-RESTful file names or `auth/` holding non-auth endpoints.

## 7. Produce a prioritized remediation plan

Report findings first, in this table, before editing anything:

| Priority | Finding | Rule | Fix | Effort |
| --- | --- | --- | --- | --- |
| P0 | e.g. handler queries Prisma directly | server-repository.md | Extract to repository | M |
| P0 | e.g. no authorization on `GET /api/orders/:id` | authentication-and-authorization.md | Scope query to session user | S |
| P1 | e.g. password hash returned by `session.get.ts` | error-handling.md | Select safe fields only | S |
| P2 | e.g. create returns `200` instead of `201` | error-handling.md | `setResponseStatus(event, 201)` | S |

- P0 = security/correctness, P1 = leaked data/consistency, P2 = polish/naming/size.

## 8. Apply fixes only after approval

- Present the plan and wait. Apply only the approved fixes, smallest scope first.
- After approved fixes, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` when relevant.

## Checklist

- [ ] All seven server_api rules (plus prisma.md/security.md) were read first.
- [ ] Routes, middleware, repositories, and utilities are inventoried.
- [ ] Direct Prisma in handlers, business logic in middleware, and duplicated queries are flagged.
- [ ] Missing authentication/authorization and validation are flagged.
- [ ] Leaked sensitive fields or internals are flagged.
- [ ] Inconsistent status codes/error shapes and oversized handlers are flagged.
- [ ] A prioritized remediation table is presented before any change.
- [ ] Fixes are applied only after approval, then verified with pnpm checks.
