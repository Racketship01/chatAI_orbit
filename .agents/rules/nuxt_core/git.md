# Git Rules

This working tree is **not yet a Git repository** — run `git init` before the first commit. Do not commit unless the user explicitly asks.

## Commit message format

```
type(scope): subject
```

- `type` is required and lowercase.
- `scope` is optional; use the area touched (`auth`, `api`, `prisma`, `ui`, `deps`, `docker`, `config`).
- `subject` is imperative, lowercase, no trailing period, under ~72 characters total.

Types:

| Type | Use for |
| --- | --- |
| `feat` | New user-facing capability |
| `fix` | Bug fix |
| `refactor` | Behavior-preserving restructure |
| `perf` | Performance improvement |
| `docs` | Documentation only |
| `test` | Tests only |
| `build` | Build system, dependencies, Docker |
| `ci` | CI configuration |
| `chore` | Maintenance not covered above |
| `style` | Formatting only |

## Examples

```
feat(auth): add session login endpoint
feat(api): add messages list endpoint with pagination
fix(prisma): scope item query to session user
refactor(composables): extract useChatSession from page
docs(agents): document lint command
build(docker): add multi-stage production image
chore(deps): migrate lockfile to pnpm
```

With a body when the change needs justification:

```
fix(api): return 404 instead of 403 for unowned items

Returning 403 confirmed that a row existed, which leaked ids across
accounts. Scoping the query by session user removes the oracle.
```

Use `BREAKING CHANGE:` in the footer for incompatible changes, and reference issues in the footer. Never write vague subjects like `update code`, `fixes`, or `wip` on a commit that will be kept.

## Branch naming

```
<type>/<short-kebab-description>
```

Examples: `feat/session-login`, `fix/item-idor`, `chore/pnpm-migration`, `docs/agent-rules`.

- Branch from the current main branch.
- Keep one concern per branch.
- Never commit directly to `main`; never force-push a shared branch.

## When to create a migration

Create and commit a Prisma migration whenever `prisma/schema.prisma` changes, in the same commit as the schema edit:

```
feat(prisma): add chat message model
```

Do not commit a schema change without its migration, and do not commit a migration without the schema change. `prisma generate` output is not committed. See [prisma.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/prisma.md).

## When to update documentation

- Changing or adding a script in `package.json` → update the command table in [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md).
- Adding a dependency, directory, or convention → update the relevant rule file.
- Changing an endpoint's contract → document the new shape at the call site or in the rule file that covers it.

## Checks before proposing a commit

Run every check that currently exists in `package.json`. Today that is the build only:

```
pnpm build
```

Add to this set as scripts appear: `lint`, `typecheck`, `test`, `db:deploy` (for migration verification). Do not report a commit as ready while a check fails. Never invent a command that is not defined in `package.json`.

## Never commit

- `.env` or any `.env.*` file other than the documented `.env.example`.
- Generated output: `.nuxt/`, `.output/`, `.nitro/`, `.data/`, `dist/`.
- `node_modules/` or any dependency directory.
- Local database files, dumps, or `*.sqlite`.
- Both `package-lock.json` and `pnpm-lock.yaml` — pnpm is canonical; keep one lockfile.
- Credentials, tokens, or keys of any kind.

## Staging

- Stage the specific files the change concerns. Avoid `git add -A` / `git add .`, which can sweep in secrets and large binaries.
- Review `git status` and `git diff` before committing.
- If a forbidden file was staged, unstage it rather than committing and then removing it.
