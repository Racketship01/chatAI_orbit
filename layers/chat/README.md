# Chat layer

This layer serves live DeepInfra replies. Guest transcripts stay in browser
memory. Account messages are saved in Postgres after a successful reply.

## Public API

- `ChatComposer`: takes a string `v-model` and emits `send`.
- `ChatSidebar`: takes `chats` and `activeId`; emits `select`, `example`, and `close`.
- `useOrbitChatState()`: returns a typed Nuxt `useState` ref shared across
  components. Selection, draft, messages, and send status survive layout remounts.
  Changing sessions clears the workspace. `useState` does not persist to disk.
- `useOrbitChat()`: call once in the owning layout for history loading,
  `select(id)`, and `send()`. Components that only need state can call
  `useOrbitChatState()` without fetching history again.
- `starters`: sample prompts that can be edited before sending.
- `POST /api/reply`: accepts a message, plus short guest history or an owned
  conversation UUID. The server loads account history; it rejects client-supplied
  account history. Only recent turns are sent to DeepInfra.
- `GET /api/chats`: IDs and titles of the latest 50 owned conversations.
- `GET /api/chats/:id`: latest 24 messages in chronological order; returns
  404 for missing or unowned conversations. Opened transcripts are cached in
  the current workspace. Follow-ups fetch only eight context messages on the server.

To compare reply latency on the same prompt, inspect `orbit.reply.first_text`
and `orbit.reply.complete` in the browser Performance timeline (milliseconds
from send to first DOM update and to completed turn). The reply response's
`Server-Timing` header separates history and quota time. The server logs
`orbit.provider.first_delta_ms` once per stream that receives text. None of
these timings contain prompts, responses, or account identifiers.

```vue
<script setup lang="ts">
const { draft, send } = useOrbitChat()
</script>

<template>
  <ChatComposer v-model="draft" @send="send" />
</template>
```

Set a rotated server-only `NUXT_DEEPINFRA_API_KEY`, an approved text chat model,
and both budget variables in `.env.example`. Zero disables live calls.
`NUXT_ORBIT_DAILY_MICRO_USD` is shared across all users and instances.
Set `NUXT_ORBIT_MAX_MICRO_USD_PER_TOKEN` to a rounded-up upper bound on the
model's higher input/output rate (USD per million tokens). Use only a model
with token-based pricing, no additional fees and bounded chat-template overhead.
Recheck pricing before enabling a model. Reservations include UTF-8 input bytes,
template allowance and 512 output tokens; failures keep their reservation.
This limits application reservations, not other consumers of the provider key.

Guests get 3 attempts per UTC day per hashed peer IP; accounts get 10 per
account. Behind a reverse proxy guests may share a quota; forwarded IP headers
are intentionally not trusted. Counters store no transcript. Plan periodic
cleanup of expired buckets before operating long term.

From the repository root, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and
`pnpm build`. The test in `tests/pages/chat.test.ts` exercises the components
and composable together through the default layout.
