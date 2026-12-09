---
name: create-crud-page
description: Create a page that creates, reads, updates, and deletes a resource — typed Nitro endpoint, useFetch for the initial list/detail, $fetch for create/update/delete, validation and API error handling, confirmation before destructive actions, and server-side authorization. Use when the user asks to build a CRUD screen, a list/detail/editor for a resource, or an admin table with create and delete. Do not use for a simple read-only page (use create-nuxt-page), a dashboard of metrics (use create-dashboard-page), or a single focused form (use create-form-page).
---

# Create a CRUD Page

Build one resource-management page backed by a typed Nitro endpoint, with explicit validation, error handling, and server-side authorization. Define the resource contract before writing any template.

**Prerequisite:** Nuxt and Nuxt UI must be installed. Prisma and the server layer are **not** installed in this repository yet — if the data must persist, stop and confirm with the user before adding Prisma; the page itself must never import a database client. See [nuxt-pages.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/nuxt-pages.md).

## 1. Define the resource contract

Write these down before coding; ask if any is unclear:

| Item | Detail |
| --- | --- |
| Resource | Singular name and route base, e.g. `example` at `/examples` |
| Fields | Name, type, required/optional |
| Validation | Rules per field (shape, length, range) |
| Permissions | Who may list, read, create, update, delete |
| API contract | Method, path, request body, response shape, error shape |

## 2. Create or reuse the typed endpoint

- Place handlers under `server/api/<resource>/`: `index.get.ts`, `index.post.ts`, `[id].get.ts`, `[id].patch.ts`, `[id].delete.ts`.
- Validate input on the server (Zod is the preferred validator in [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md)); reject with `400` and a safe message.
- Return typed plain objects via `defineEventHandler(async (event) => { … })`; never return raw Prisma models or internal columns. See [data-fetching.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/data-fetching.md).

## 3. Load the initial list or detail

- Use `useFetch()` for the initial list and for a detail record, with a stable `key` and `watch` on the route param.
- Render loading, empty, error, and success states in one `v-if` chain.

```ts
const { data, status, error, refresh } = await useFetch<{ items: ExampleItem[] }>('/api/examples', {
  key: 'examples-list',
})
```

## 4. Perform create, update, and delete with $fetch

```ts
const saving = ref(false)

async function create(payload: ExampleInput) {
  saving.value = true
  try {
    await $fetch('/api/examples', { method: 'POST', body: payload })
    await refresh()
  } finally {
    saving.value = false
  }
}
```

- Use `$fetch()` for mutations, never for the initial read.
- Refresh the list after a successful mutation (`refresh()`), or update local state deliberately.
- Use optimistic updates **only when the user explicitly asks**; otherwise keep the UI consistent with the server response.

## 5. Handle every state

| State | Render |
| --- | --- |
| Loading list/detail | Skeleton matching the final shape |
| Empty list | Explicit empty message with a create action |
| Validation error | Per-field message tied to the field |
| API error | Safe message plus a retry; never raw server text |
| Saving | `:loading` on the control, and disable double-submit |
| Success | A `useToast()` confirmation, or the updated row |

## 6. Confirm destructive actions

- Always require confirmation before delete (a `UModal` confirm dialog), and show the item name in the prompt.
- Never delete on a single stray click; disable the confirm control while the request is in flight.

## 7. Authorize on the server

- Every handler calls `requireUserSession(event)` when the resource is not public, and authorizes the specific record, not just the route. See [authentication-and-authorization.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/authentication-and-authorization.md).
- Never rely on hiding the delete button to protect the endpoint.

## 8. Paginate, filter, and sort only when required

- Add server-side pagination/filtering when the collection can grow; put the state in the query so links are shareable. See [page-performance.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/page-performance.md).
- Do not fetch the whole table and filter in the browser.

## 9. Make it accessible

- Use `UFormField` for labels and errors, `UTable` for tabular data, and `UModal` for dialogs; keep focus trapping and restore from the primitives.
- Announce success and error with a status region; never rely on color alone. See [accessibility.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_pages/accessibility.md).

## 10. Extract and keep the page small

- Move the row, the editor form, and the confirm dialog into `app/components/` once they are self-contained; keep the page under 300 lines.
- Move the resource logic into a composable (`useExamples.ts`) when a second page needs it.

## 11. Verify and report

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`. Add a page test under `tests/pages/` covering the list, the empty state, and a submit error. Report the endpoints created, the page states, and any follow-up.

## Checklist

- [ ] The resource contract is written down before coding.
- [ ] Handlers validate input server-side and return typed DTOs, never raw models.
- [ ] Initial data uses `useFetch()`; mutations use `$fetch()`.
- [ ] Loading, empty, validation, API-error, and success states render.
- [ ] Destructive actions require confirmation.
- [ ] Every handler authorizes the record server-side.
- [ ] Pagination/filtering is server-side when the list can grow.
- [ ] Forms, tables, and dialogs are accessible.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass.
