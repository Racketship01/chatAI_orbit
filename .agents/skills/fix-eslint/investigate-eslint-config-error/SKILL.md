---
name: investigate-eslint-config-error
description: Diagnose and fix ESLint configuration, plugin, parser, or version errors in this Nuxt app so ESLint runs again. Use when ESLint exits with code 2, throws a config or parse error, or cannot load a plugin. Not for fixing rule violations in code (use fix-eslint-errors) or auditing suppressions (use review-eslint-suppression).
---

# Investigate an ESLint configuration error

A configuration error is not a rule violation. Restore a working ESLint; never hide the problem by disabling rules.

## Procedure

1. **Capture the exact error and stack trace.** Run `pnpm lint` and read the first diagnostics — `lint-autofix.sh` prints the first lines of ESLint stderr when it exits with code `2`.
2. **Classify the cause**: missing dependency, incorrect plugin registration, incompatible ESLint version, invalid parser configuration, invalid rule configuration, missing TypeScript project service, or circular/conflicting fixable rules.
3. **Check installed versions and compatibility**: `pnpm exec eslint --version`, and inspect the plugin/parser versions under `node_modules`. This repo runs ESLint 10 with `@nuxt/eslint` 1.17.0 (flat config generated at `.nuxt/eslint.config.mjs`).
4. **Regenerate the generated config when needed:** [eslint.config.mjs](file:///c:/MagandaTeam-Project/chatAI/eslint.config.mjs) imports `./.nuxt/eslint.config.mjs`, produced by `nuxt prepare`. If it is missing or stale, run `pnpm postinstall` and retry.
5. **Propose the smallest configuration correction** — add the missing plugin/parser, fix the option, or align versions. Prefer upgrading `@nuxt/eslint` over adding parallel plugins.
6. **Do not disable rules to hide a configuration error.**
7. **Verify by running ESLint again**: `pnpm lint` must run and exit `0` or `1` (violations), never `2`.
8. **Document the root cause and the permanent fix** so it is not re-introduced.

## Decision tree

| Symptom | Likely cause | Action |
|---|---|---|
| `Cannot find module` / plugin not found | Missing dependency | `pnpm install`; add the plugin only with approval |
| `Cannot read config` / unknown option | Invalid config or stale `.nuxt` | Run `pnpm postinstall`, then fix the option |
| Parser error on `.ts` / `.vue` | Parser or project-service misconfiguration | Fix parser options; ensure the TS project service is configured |
| Version / compatibility error | ESLint ↔ plugin mismatch | Align versions; upgrade `@nuxt/eslint` |
| **Circular fixes** reported | Two fixable rules fighting | Identify both rules and reconfigure or remove one — do not re-run `--fix` |

## Output format

- **Error**: the exact message/stack (first lines).
- **Root cause**: the classified cause.
- **Fix**: the configuration change made (files and what changed).
- **Verification**: `pnpm lint` exit code after the fix.
- **Prevention**: how to keep it from recurring.

## Validation checklist

- [ ] Exact error captured before changing anything.
- [ ] Cause classified; installed versions checked.
- [ ] The smallest configuration correction applied — no rules disabled as a workaround.
- [ ] `pnpm lint` runs again (exit `0`/`1`, not `2`); root cause documented.
