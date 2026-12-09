# ESLint policy

Stable rules for how this repository uses ESLint. Read alongside [eslint-fixing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-fixing.md), [eslint-suppression.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-suppression.md), and [code-quality.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/code-quality.md). Repo-wide entry point: [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md).

Detected setup: ESLint **10.15.0** with a **flat config** provided by `@nuxt/eslint` **1.17.0** — [eslint.config.mjs](file:///c:/MagandaTeam-Project/chatAI/eslint.config.mjs) wraps the generated [.nuxt/eslint.config.mjs](file:///c:/MagandaTeam-Project/chatAI/.nuxt/eslint.config.mjs). Plugins and parsers are transitive (`@typescript-eslint`, `eslint-plugin-vue`, `@stylistic`, `eslint-plugin-unicorn`, `eslint-plugin-import-x`, `eslint-plugin-jsdoc`, `eslint-plugin-regexp`; `vue-eslint-parser` + `@typescript-eslint/parser`). Prettier is configured separately and is **not** chained to ESLint.

## Canonical commands

Always use the project's own scripts; never invent a command and never invoke a global ESLint.

- **Check-only (never writes a file):** `pnpm lint` (`eslint .`) or `pnpm lint:check` (safe wrapper that groups issues by category).
- **Auto-fix:** `pnpm lint:fix` (`eslint . --fix`) or `pnpm lint:autofix` (wrapper: fixes, then re-verifies without `--fix`).
- **Staged scope:** `pnpm lint:staged`.
- **Formatting (separate concern):** `pnpm format` / `pnpm format:check`.
- **Supporting checks:** `pnpm typecheck`, `pnpm test`; `pnpm build` only for build-affecting changes.
- To lint one file or folder, call the project-local binary directly: `pnpm exec eslint <path>` (the same binary `scripts/lint-autofix.sh` resolves).

## Error vs warning policy

- **Errors are blockers.** Do not report a task done while an ESLint error remains.
- **Warnings do not block a push in this repo** (see CI policy), but they must be justified: do not add new warnings, and fix warnings in code you touch.
- Neither severity ever justifies disabling a rule to make the message disappear.

## CI failure policy

- There is **no CI lint gate today**: `.github/workflows/` does not exist, and no script passes `--max-warnings`. A warning alone does not fail a build, and neither does an ESLint error — which is exactly why local discipline matters.
- When CI is added, it must run `pnpm lint:check` (or `pnpm lint`) and treat ESLint errors as failures. If the team decides warnings must fail CI, encode `--max-warnings` in the checked-in script, not an ad-hoc flag, and update this file.
- Never make a local run pass with a looser command than CI uses.

## File and directory scope

- Lint the whole project with `eslint .`; the flat config already ignores generated output (`.nuxt`, `.output`, `.data`, `.nitro`, `.cache`, `dist`, `node_modules`) through the gitignore integration. Do not pass those directories explicitly.
- Never create or hand-edit an ignore list to hide a real problem. Adding an ignore entry needs the same approval as a rule change.
- Processed extensions: `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, `.tsx`, `.vue`. Do not lint generated or vendored files.

## Rule-change approval

- Changing a rule's severity, removing a rule, or relaxing a rule is a **configuration decision**, not a fix. Propose it and get approval before editing [eslint.config.mjs](file:///c:/MagandaTeam-Project/chatAI/eslint.config.mjs).
- A rule change must name the rule, give the reason, list the affected files, and state the risk. Prefer the smallest change; never blanket-disable a whole rule set.
- If a rule repeatedly conflicts with a project requirement, propose a config change rather than accumulating suppressions (see [code-quality.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/code-quality.md)).

## Adding, upgrading, or removing plugins

- Adding, upgrading, or removing an ESLint plugin, parser, or config is a dependency change: get approval, update `package.json`, run `pnpm install`, and confirm `pnpm lint` still runs (exit `0`/`1`, never `2`).
- Plugins arrive through `@nuxt/eslint` / `@nuxt/eslint-config`; prefer upgrading those over adding a parallel plugin.
- After any plugin or ESLint upgrade, run `pnpm lint` and fix newly surfaced errors — never downgrade to hide them.

## ESLint, Prettier, and TypeScript stay complementary

- ESLint owns code-quality rules; Prettier owns formatting. `eslint-config-prettier` and `eslint-plugin-format` are **not** installed, so run `pnpm format` for formatting and `pnpm lint` for rules — do not ask one to do the other's job.
- Do not re-enable stylistic rules in ESLint that duplicate Prettier, and do not add Prettier plugins that duplicate ESLint rules.
- TypeScript owns types via `pnpm typecheck`. Do not use an ESLint rule as a substitute for a type check, or `@ts-ignore` to silence one.

## Avoid duplicate or conflicting rules

- Do not let two rules own the same construct (for example a stylistic rule and a core formatting rule). Keep a single owner per concern.
- If ESLint reports **circular fixes**, two fixable rules are fighting: identify both and reconfigure or remove one instead of re-running `--fix`.
