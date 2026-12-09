---
name: audit-page
description: Review an existing Nuxt page for structure, data fetching, states, authentication and authorization, SEO, accessibility, responsiveness, and performance, then produce a prioritized remediation plan and apply fixes only after presenting the findings. Use when the user asks to review, audit, check, or assess a page's quality, or asks why a page is slow, inaccessible, or insecure. Do not use to restructure a page for its own sake (use refactor-page) or to create a new page (use create-nuxt-page).
---

# Audit a Page

Review one page against the project's rules and return a prioritized remediation plan. **Report first, change later** — never edit code before presenting findings and getting approval.

**Prerequisite:** Read the page in full and the rules it must satisfy: [nuxt-pages.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/nuxt-pages.md), [routing-and-navigation.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/routing-and-navigation.md), [data-fetching.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/data-fetching.md), [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/authentication-and-authorization.md), [page-performance.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/page-performance.md), [accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/accessibility.md), and [testing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/testing.md).

## 1. Structure and responsibilities

- Measure the page's line count; flag anything over 300 (and note 200 as the extraction signal).
- List its responsibilities; flag any that belong in a component, composable, or server route.
- Check for a single `<h1>`, a clear purpose, and no dead or commented-out code.

## 2. Data fetching

- Confirm initial data uses `useFetch()` / `useAsyncData()`, never bare `$fetch()` in `setup`.
- Check every `useAsyncData()` has a stable, unique `key` and a correct `watch` for reactive inputs.
- Flag duplicate requests for the same data, missing types, and `any` payloads.
- Confirm no Prisma, database client, or secret is imported into the page.

## 3. States

- Verify loading, empty, error, and success are all rendered, in one `v-if` chain.
- Flag any path that can render a blank page, a raw error string, or an infinite spinner.

## 4. Authentication and authorization

- If the page is protected, confirm middleware is attached via `definePageMeta()` and that the API re-authorizes server-side.
- Flag any protected endpoint that trusts a client-supplied id, role, or owner.
- Flag sensitive data (tokens, emails, unrendered roles) in the client payload.
- Check the unauthenticated and forbidden states, and direct URL access after refresh.

## 5. SEO metadata

- Confirm `useSeoMeta()` sets a unique `title` and a `description`; flag a missing or duplicated title.
- Note whether canonical/Open Graph data is needed for a public page.

## 6. Accessibility

- Check heading order, landmark structure, labelled controls, visible focus, keyboard operability, and announced async/error states.
- Check contrast assumptions and that color is never the only signal. See [accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/accessibility.md).

## 7. Responsiveness and theming

- Check the page at mobile, tablet, and desktop widths, in light and dark.
- Flag literal `@media` queries, fixed widths that break small screens, and hard-coded colors that break dark mode.

## 8. Performance

- Flag unbounded lists, client-side aggregation, non-lazy heavy imports, unsized images, and duplicate fetches.
- Note any page-level bundle risk from a heavy dependency. See [page-performance.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/page-performance.md).

## 9. Tests

- Check whether the page's behavior is covered under `tests/pages/`; flag missing loading/empty/error/redirect coverage.

## 10. Produce the remediation plan

Present findings as a prioritized table before changing anything:

| Priority | Finding | Rule | Fix | Effort |
| --- | --- | --- | --- | --- |
| P0 | e.g. DB client imported into the page | security.md | Move to a server route | M |
| P1 | e.g. no error state | data-fetching.md | Add an error branch with retry | S |
| P2 | e.g. hard-coded hex color | accessibility.md | Use a semantic token | S |

- Order by severity: security and correctness first, then accessibility, then performance, then polish.
- Cite the specific line or block for each finding.
- **Apply fixes only after the user approves the plan.** Apply one priority band at a time, re-running `pnpm lint`, `pnpm typecheck`, and `pnpm test` after each.

## Checklist

- [ ] The page and its governing rules were read before reporting.
- [ ] Findings cover structure, data fetching, states, auth, SEO, a11y, responsiveness, performance, and tests.
- [ ] Each finding cites a rule and a specific location.
- [ ] Findings are prioritized in a table.
- [ ] No code was changed before the plan was presented.
- [ ] Approved fixes were applied in priority order, with checks re-run after each.
