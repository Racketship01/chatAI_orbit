---
name: review-eslint-suppression
description: Find, audit, narrow, or remove existing ESLint suppression comments before or while modifying a file in this Nuxt app. Use when a file contains `eslint-disable*` comments, or when asked whether existing suppressions are still needed. Not for fixing lint errors generally (use fix-eslint-errors); it never adds a broad suppression.
---

# Review ESLint suppressions

Suppressions rot. Re-check them whenever you touch a file, and keep only what is still justified. See [eslint-suppression.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-suppression.md).

## Procedure

1. **Find every suppression** in the target file(s): search for `eslint-disable`, `eslint-disable-line`, and `eslint-disable-next-line`, plus the non-inline `/* eslint-disable */` / `/* eslint-enable */` pair.
2. **For each suppression, record**:
   - the **rule name** it disables (a bare disable is a red flag),
   - its **scope** (line, block, or file),
   - the stated **reason** (a missing reason is itself a problem),
   - its **age** (use `git blame` when useful),
   - whether the **underlying issue still exists**,
   - whether it can be **removed** now.
3. **Remove suppressions that are no longer needed** and confirm the file still lints.
4. **Narrow suppressions that are too broad** — file-wide → block → single line; a bare disable → the exact rule.
5. **Add a reason and an issue/TODO reference** when a suppression is genuinely necessary.
6. **Never introduce a new broad suppression.** A new file-wide disable requires an exceptional, documented reason and approval.
7. **Report every suppression change.**

## Decision tree

- The surrounding code already fixed the issue → **remove** the suppression.
- The issue is still real but the scope is excessive → **narrow** it to the smallest scope and name the rule.
- Genuinely unavoidable and already correctly scoped → **keep**, and ensure rule + reason + TODO/expiry are present.
- The suppression hides an import/type/config error or a real bug → **fix the cause** and remove the suppression.
- Tempted to add a new file-wide disable → stop and propose a code or configuration fix instead.

## Output format

| File:line | Rule | Old scope | Action | New state |
|---|---|---|---|---|
| `app/pages/settings.vue:42` | `@typescript-eslint/no-explicit-any` | file-wide | narrowed | `disable-next-line` + reason + TODO |

Then list: suppressions **removed**, **narrowed**, **kept**, and any that still need the user's attention.

## Validation checklist

- [ ] Every `eslint-disable*` in the file reviewed.
- [ ] Stale suppressions removed; broad ones narrowed; rule names made explicit.
- [ ] Kept suppressions carry rule + reason + TODO/expiry.
- [ ] No new broad suppression added; the file re-linted to confirm.
