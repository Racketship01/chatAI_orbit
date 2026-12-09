# ESLint suppression rules

Suppression is the last resort, never the first fix. Read alongside [eslint-fixing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-fixing.md). ESLint supports targeted disabling through `eslint-disable-next-line` and related comments, but broad disables are exceptional, not routine.

## Order of preference (strictest scope wins)

1. **Fix the code** so the rule passes — this is almost always the correct answer.
2. If a single line is a genuine, unavoidable exception: `// eslint-disable-next-line <rule-name>`.
3. Only if a contiguous block truly cannot be fixed: a block-level `/* eslint-disable <rule-name> */ … /* eslint-enable <rule-name> */`, scoped as tightly as possible.
4. A file-wide `/* eslint-disable */` — or a file-wide disable of one rule — is **exempt by default** and requires an exceptional, documented reason plus reviewer approval.

Notes: `eslint-disable-line` disables only the line it sits on; `eslint-disable-next-line` disables the following line. Always name the exact rule — a bare disable silences everything and is never acceptable.

## Every suppression must include

- The exact **rule name** (e.g. `@typescript-eslint/no-explicit-any`, never the bare plugin prefix).
- A short, concrete **reason** explaining why the code cannot satisfy the rule.
- A **TODO or issue reference** when the suppression is temporary (e.g. `// TODO(#142): remove once the typed API lands`).
- An **expiry or review plan** when the exception is time-bound.
- The **smallest possible scope** (line > block > file).

## Never suppress these

- Errors caused by wrong or missing imports.
- Missing or wrong types — fix the type, do not silence it.
- Invalid ESLint, TypeScript, or Nuxt configuration — fix the config.
- Real bugs — a rule that caught a defect is a success, not an obstacle.

## While editing an existing file

- Search the file for `eslint-disable`, `eslint-disable-line`, and `eslint-disable-next-line`.
- Re-check each existing suppression: does the problem still exist, is the scope still minimal, is the reason still accurate? Remove stale ones, narrow broad ones, and update reasons as part of your change.
- Never add a new broad suppression, and never widen one that already exists. See the `review-eslint-suppression` skill for the audit procedure.
