---
name: fix-eslint-errors
description: Diagnose and fix ESLint problems across a requested scope in this Nuxt app, then verify and report. Use when asked to fix lint/ESLint errors for the project, a directory, or a change set, or when `pnpm lint` fails and the user wants it resolved. Not for a single file (use fix-eslint-in-file), only Git-staged files (use fix-eslint-in-staged-files), a broken ESLint config (use investigate-eslint-config-error), or auditing existing suppressions (use review-eslint-suppression).
---

# Fix ESLint errors

Resolve ESLint problems in a requested scope with the smallest safe changes, then prove the result. Follow [eslint-fixing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-fixing.md), [eslint-suppression.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-suppression.md), and [code-quality.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/code-quality.md).

## Procedure

1. **Lint in check-only mode.** Run `pnpm lint` (or `pnpm lint:check`) — never start with `--fix`. If it exits `2`, ESLint could not run: stop and use the `investigate-eslint-config-error` skill.
2. **Parse and group the output.** For every problem record the rule, file, line/column, severity, and whether it is fixable. Group by rule, by file, by severity, by fixability, and by likely root cause — one misconfiguration can produce dozens of messages.
3. **Classify each group** as a real code defect, a style/formatting issue, a type-safety issue, a Nuxt/Vue-specific issue, an ESLint configuration issue, or an intentional exception requiring suppression.
4. **Auto-fixable issues:** apply the smallest safe fix (or run `pnpm lint:fix`) only for problems ESLint marks fixable, after reading the code. Avoid behaviour changes and unrelated formatting.
5. **Manual issues:** for each, state the rule's requirement, show the affected code, propose a minimal fix, and apply it only when confident behaviour is preserved.
6. **Configuration issues:** identify the missing plugin, parser, option, or version mismatch and propose a targeted config fix. Do not disable the rule as a workaround.
7. **Re-run ESLint without `--fix`:** `pnpm lint`.
8. **Run supporting checks that exist:** `pnpm typecheck`, then `pnpm test`. Run `pnpm build` only if build behaviour changed.
9. **Report** using the format below.

## Decision tree

- ESLint exits `2` (could not run) → use `investigate-eslint-config-error`.
- Problem is `[fixable]` and the rewrite is mechanical → auto-fix.
- Problem needs a human decision (unused variable, `any`, logic) → fix manually; if unfixable as-is, explain and propose a manual change.
- The rule is wrong for the project → propose a configuration change ([eslint-policy.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-policy.md)); do not suppress it repeatedly.
- Genuine, unavoidable single-line exception → narrowest suppression with rule + reason + TODO ([eslint-suppression.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-suppression.md)).

## Output format

```md
## ESLint remediation report

### Fixed automatically
- `app/components/UserCard.vue`
  - `vue/multi-word-component-names`: renamed component to `UserCard`

### Fixed manually
- `server/api/users.get.ts`
  - `@typescript-eslint/no-explicit-any`: replaced `any` with a typed Prisma result

### Remaining issues
- `app/pages/settings.vue`
  - `vue/no-unused-components`: requires manual removal of an unused component import

### Configuration issues
- None

### Verification
- ESLint: passed
- Typecheck: passed
- Tests: passed
```

## Validation checklist

- [ ] Started in check-only mode and finished by re-running without `--fix`.
- [ ] Only files relevant to the task changed; no unrelated reformatting.
- [ ] No rule disabled, no broad suppression added, no `any`/cast introduced to silence a rule.
- [ ] Configuration problems fixed in config, not hidden by disabling rules.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm test` results reported honestly.
