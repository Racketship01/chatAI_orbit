# Fixing ESLint issues

How to correct an ESLint problem safely. Paired with [eslint-suppression.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-suppression.md) and [code-quality.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/code-quality.md). Commands come from [eslint-policy.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-policy.md).

## Before changing anything

1. Read the **full** ESLint message, the rule name (including its plugin prefix), the file, and the exact line and column.
2. Open the affected code and read enough surrounding context to understand intent — not just the flagged line.
3. Confirm which rule fired and whether it is marked `[fixable]` (visible in `--format json` output or the `[fixable]` tag the wrapper prints) before assuming an automatic fix exists.
4. Classify the issue as **auto-fixable**, **manually fixable**, **configuration-related**, or an **intentional exception** (see the classification in [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md)).

## Prefer the smallest correct fix

- Change the fewest lines that make the rule pass **and** preserve the code's meaning.
- Preserve existing style and intent: naming, structure, comments, and behaviour stay as they were.
- Match the project conventions in [typescript.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/typescript.md), [nuxt-ui-components.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/component/nuxt-ui-components.md), and the system-design rules; do not introduce a new pattern to satisfy one rule.
- Do not reformat unrelated code, and do not "fix" lines the rule did not flag.

## Never change these as a side effect of a lint fix

- Public APIs, exported types, function signatures, component props, emits, or slots.
- Security checks, authentication/authorization logic, or input validation.
- Database queries, Prisma models, migrations, or data shapes.
- Business logic, control flow, or error semantics.

If a genuine fix requires touching any of the above, stop and explain the impact before proceeding.

## Dependencies

- Do not add, swap, or upgrade a dependency to fix a lint error. If a rule seems to demand a library, propose the change and wait for approval.

## Auto-fix rules

- Auto-fix only when ESLint explicitly marks the problem fixable, and only after reading the code.
- Auto-fix is safe for mechanical rewrites (quotes, semicolons, spacing, trailing commas, unused imports); it is unsafe to assume a suggested fix preserves behaviour in logic-bearing code.
- Some fixes only converge after a second pass: re-run `pnpm lint:fix` once, then verify with `pnpm lint`.

## After applying fixes

1. Re-run ESLint **without** `--fix` to verify the result: `pnpm lint` (or `pnpm lint:check`).
2. Run `pnpm typecheck`, and `pnpm test` when tests exist for the touched code.
3. If an issue remains, do **not** suppress it by default. Explain why it cannot be fixed automatically and propose either the manual change or, if the rule is wrong for the project, a configuration change.
