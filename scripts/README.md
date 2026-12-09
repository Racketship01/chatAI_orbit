# `lint-autofix.sh` — safe ESLint fix & report helper

[scripts/lint-autofix.sh](file:///c:/MagandaTeam-Project/chatAI/scripts/lint-autofix.sh) runs this project's
ESLint, applies **only** the fixes ESLint can make safely, and then tells you plainly what still
needs a human. It is safe to run at any time.

## What it does

- Detects the package manager from the lockfile (`pnpm-lock.yaml` → `pnpm`, `package-lock.json` →
  `npm`, `yarn.lock` → `yarn`) and uses the project-local ESLint — never a global install.
- Runs from the repository root no matter which directory you invoke it from.
- Defaults to **check mode**: it reports problems and never touches a file.
- Writes reports to a temporary directory (`mktemp -d`) that is deleted on exit.
- Exits with ESLint's own status code (`0` / `1` / `2`) so CI can use it directly.

## The four modes

| Command | Modifies files? | What it answers |
|---|---|---|
| `--check` (default) | No | "What is wrong right now?" |
| `--fix-dry-run` (`--dry-run`) | No | "Which of these problems could ESLint fix for me?" |
| `--fix` | Yes — only ESLint-fixable issues | "Fix everything safe, then show me what is left." |
| `--staged` | Depends on the mode above | "Only look at files I have staged." |

`--staged` is a **scope**, not a mode: combine it with `--check`, `--fix`, or `--dry-run`.

## How to run

```bash
# Report everything, change nothing (default)
./scripts/lint-autofix.sh --check

# Only the files currently staged in Git
./scripts/lint-autofix.sh --staged

# Show what is auto-fixable without writing anything
./scripts/lint-autofix.sh --dry-run

# Apply safe fixes to the whole project, then verify what remains
./scripts/lint-autofix.sh --fix

# Fix staged files but leave the Git index alone
./scripts/lint-autofix.sh --staged --fix

# Fix staged files and re-stage only the ones ESLint actually changed
./scripts/lint-autofix.sh --staged --fix --restage

# Fail the run if any warning remains
./scripts/lint-autofix.sh --check --max-warnings=0

# Keep the human-readable report for later reading
./scripts/lint-autofix.sh --check --report ./lint-report.txt
```

The same commands are available through `package.json`:

```bash
pnpm lint:check     # bash scripts/lint-autofix.sh --check
pnpm lint:autofix   # bash scripts/lint-autofix.sh --fix
pnpm lint:staged    # bash scripts/lint-autofix.sh --staged
```

## What ESLint can and cannot fix automatically

**Can auto-fix** (safe, mechanical, no behaviour change): missing/extra semicolons, quote style,
indentation, trailing commas, unused imports, some unused variables, `var` → `let`/`const`, simple
prefer-const cases, spacing, `Object.assign`-style rewrites, redundant boolean comparisons, and
other rules marked fixable in the config.

**Cannot auto-fix** (needs a human decision): unused variables that must be deleted versus used,
`any` types that need a real type, missing return types, complex conditionals, unreachable code,
rules whose "fix" would change behaviour, and most `vue/*` template-logic issues.

## Why some problems need manual changes

A fix is only automatic when there is exactly one correct rewrite. When two valid rewrites exist —
rename a variable, or delete it? — ESLint refuses to guess and reports it instead. Those errors are
the ones that need your judgement, which is why this script never hides or silences them.

## Inspecting remaining errors

After any run, the script prints each remaining problem as
`line:column  severity  message  (rule)` with `[fixable]` appended when ESLint could still fix it.
To see the same list with the familiar ESLint layout, run `pnpm lint` directly.

## CI integration

The script is CI-ready: it prints no colours when output is not a terminal, never prompts, and
preserves ESLint's exit code.

```yaml
- run: pnpm install --frozen-lockfile
- run: bash scripts/lint-autofix.sh --check --max-warnings=0
```

## Safety rules

- **No automatic Git writes.** The script never runs `git add`, `git commit`, or `git push`, never
  amends, and never discards your staged or unstaged changes. The only `git add` it can run is a
  single staged, already-staged file when you explicitly pass `--restage`.
- **No rule disabling.** It never edits your ESLint config or adds `eslint-disable` comments to make
  errors disappear. If a rule genuinely needs an exception, a person must decide, keep the scope as
  small as possible, add a reason plus a TODO or issue reference, and get it reviewed.
- **Nothing leaves the repository.** Reports go to a temp directory that is removed on exit; a report
  is only written permanently if you pass `--report`.
- **No secrets, no stack traces.** Only paths, rule names, and ESLint's own messages are printed.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `ESLint is not runnable through 'pnpm exec eslint'` | Dependencies are not installed | `pnpm install` |
| `No supported package manager detected` | No lockfile in the repository root | Install with your package manager so a lockfile is created |
| Exit code `2` | ESLint could not start — bad config, missing plugin, or parser error | Read the first diagnostic lines the script prints; run `pnpm lint` for the full output |
| `--staged` says no files | Nothing staged, or only files ESLint cannot process | `git add` a `.ts` / `.vue` / `.js` file and retry |
| Fixes look incomplete | Some fixes only apply after a second pass | Re-run `./scripts/lint-autofix.sh --fix` |
| Prettier and ESLint disagree | Prettier is configured separately (`eslint-config-prettier` is not installed) | Run `pnpm format` for formatting, and this script for lint rules |

## Optional `--report PATH` reference

- JSON is always produced in the temp directory as ESLint's machine-readable `--format json` output.
- `--report PATH` copies only the human-readable text report; the directory must already exist.
