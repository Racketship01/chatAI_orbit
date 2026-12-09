# Code quality

Lint fixes must raise quality, not merely satisfy a rule. Read alongside [eslint-fixing.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-fixing.md) and the project's TypeScript, Vue, Nuxt, and Nuxt UI rules.

## Stay aligned with project conventions

- Match [typescript.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/nuxt_core/typescript.md): strict types, typed props/emits/slots, `<script setup lang="ts">`, no Options API.
- Match [nuxt-ui-components.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/component/nuxt-ui-components.md) and [nuxt-ui-integration.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/nuxt-ui-integration.md): prefer Nuxt UI primitives, keep wrappers thin, never fork component source.
- Match the styling rules ([component-styling.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/component-styling.md), [design-tokens.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/system_design/design-tokens.md)) when a fix touches markup or classes.

## Do not trade type safety for a clean lint run

- Never introduce `any`, unsafe casts, non-null assertions, or `@ts-ignore` / `@ts-expect-error` merely to satisfy ESLint.
- Never replace a real type with `Record<string, any>` or loosen a generic to silence a rule.
- If a rule and a type conflict, fix the type properly or propose a configuration change — do not paper over it.

## Preserve what matters

- **Accessibility**: focus handling, labels, ARIA, alt text, contrast, keyboard behaviour.
- **Security**: server-side validation, per-record authorization, no secret exposure.
- **Error handling**: pending/error/empty states, no swallowed exceptions, no silent failures.
- **Test coverage**: do not reduce it to make a lint run pass.

## When a rule reveals a real defect

- Fix the defect, not just the symptom. A rule that exposes a bug is doing its job; silencing it hides the bug.
- If the flagged code is correct and the rule is wrong for this project, propose the configuration change (see [eslint-policy.md](file:///c:/MagandaTeam-Project/chatAI/.agents/rules/es-lint/eslint-policy.md)) rather than suppressing the rule repeatedly.
