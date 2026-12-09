---
name: fix-eslint-in-staged-files
description: Fix ESLint problems only in Git-staged files, leaving unstaged work and the Git index untouched unless explicitly told otherwise. Use when the user wants staged changes linted or fixed before committing. Not for the whole project (use fix-eslint-errors) or a single named file (use fix-eslint-in-file).
---

# Fix ESLint in staged files

Scope the work to exactly the files in the Git index. Never widen it. Follow [eslint-fixing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-fixing.md).

## Procedure

1. **List staged files safely** with a Bash array — never `for f in $(...)`, which word-splits paths:

   ```bash
   mapfile -t staged < <(git diff --cached --name-only --diff-filter=ACMR)
   ```

   `--diff-filter=ACMR` keeps added, copied, modified, and renamed files and **excludes deleted** ones.
2. **Filter to extensions ESLint can process**: `.js .mjs .cjs .jsx .ts .mts .cts .tsx .vue`. Skip anything else.
3. **Run ESLint only on the filtered files**, check-only first: `pnpm exec eslint "${targets[@]}"`, or use the wrapper `pnpm lint:staged`. If nothing is staged, stop and report that.
4. **Report** the grouped problems before changing any file.
5. **Apply fixes only when the user explicitly asks.** Then fix in place (per [eslint-fixing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-fixing.md)); never run `--fix` on files outside the staged list.
6. **Do not run `git add`, `git commit`, or `git push` automatically.** If — and only if — the user explicitly enables re-staging, re-stage **only** files that were already staged and were modified by the fix:

   ```bash
   git add -- <file>   # only an already-staged file that the fix modified
   ```
7. **Preserve the original staged scope**: never add new files to the index, never stage unstaged changes, never unstage anything.
8. **Report** files changed and issues remaining.

## Decision tree

- No staged files → report and stop; do not fall back to linting the whole tree.
- A staged file is deleted or of an unsupported type → skip it.
- A needed fix lies outside the staged set → say so; do not silently expand scope to fix it.
- The user did not ask to fix → report only, change nothing.

## Output format

- **Staged files considered**: the list, and which of them ESLint can process.
- **Issues found**: rule → file → severity.
- **Changed**: files modified by the fix (or "none — report only").
- **Remaining**: what still needs a manual decision.
- **Git index**: confirm untouched (or state exactly what was re-staged, only if enabled).

## Validation checklist

- [ ] Staged list built with a safe Bash array and the deleted-file filter.
- [ ] ESLint ran only on staged, supported files.
- [ ] No `git add`/`commit`/`push` unless explicitly requested; re-staging limited to already-staged, fix-modified files.
- [ ] Unstaged work and the Git index left untouched.
