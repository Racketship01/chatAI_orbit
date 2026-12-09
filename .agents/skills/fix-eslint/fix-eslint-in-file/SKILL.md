---
name: fix-eslint-in-file
description: Fix ESLint problems in one specific file in this Nuxt app, one rule at a time, without touching unrelated code. Use when the user names a single file (or one file's lint output) that must pass ESLint. Not for project-wide fixes (use fix-eslint-errors) or staged-only scope (use fix-eslint-in-staged-files).
---

# Fix ESLint in one file

Scope the work to a single file. Understand it before changing it. Follow [eslint-fixing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-fixing.md).

## Procedure

1. **Lint only the requested file first:** `pnpm exec eslint <path>` (add `--format json` for machine-readable detail). Never start with `--fix`.
2. **Read the file** and understand its purpose before changing anything — is it a page, component, composable, server route, or config?
3. **List each violation** with its rule, line, and severity, and identify the root cause of each (style, type, a Vue/Nuxt rule, or a real defect).
4. **Apply auto-fixes only when safe**: mechanical rewrites ESLint marks fixable, keeping behaviour and structure intact. Prefer targeted edits over running `--fix` on the whole file when that would produce a noisy diff.
5. **Apply manual fixes one rule at a time**, re-checking after each so a change for one rule does not create another violation.
6. **Avoid changing unrelated code**: no reformatting, renaming, or refactoring beyond what the rules require.
7. **Re-run ESLint for the file:** `pnpm exec eslint <path>`. Some fixes need a second pass.
8. **Run supporting checks**: `pnpm typecheck`, and `pnpm test` when the file has related tests.
9. **Summarize** the changes and any remaining issues.

## Decision tree

- The path no longer exists or was renamed → confirm the correct path with the user.
- Several violations share one root cause → fix the cause, not each symptom.
- A violation is a real bug → fix the bug ([code-quality.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/code-quality.md)).
- A violation cannot be fixed without changing behaviour → explain it and propose the manual change; suppress only as a last, justified resort.

## Output format

- **File**: the path.
- **Fixed**: rule → what changed (one line each).
- **Remaining**: rule → why it needs a manual decision.
- **Verification**: ESLint, typecheck, and test results.

## Validation checklist

- [ ] Only the requested file changed.
- [ ] Fixes applied one rule at a time; no new violations introduced.
- [ ] No unrelated reformatting or refactoring.
- [ ] ESLint re-run on the file without `--fix`; result reported.
