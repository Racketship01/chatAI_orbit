# How a message travels through Orbit

## 1. Big picture

Orbit is a chat app: you type a question and see an answer appear a little at a time. Think of the screen, built with Vue and Nuxt, as a restaurant counter where you place an order. The server, the part of Orbit that handles requests, checks your order and asks an outside artificial intelligence (AI) service called DeepInfra to prepare the answer. For signed-in users, the server also records the finished exchange in PostgreSQL, a database that keeps information after you close the page.

## 2. Map of the app

This chart follows a signed-in user asking a follow-up question. An arrow means "passes information to"; a chat ID is the label Orbit uses to find one conversation.

```text
You type a follow-up and press Send
                  |
                  v
Chat box -> send() -> Orbit server: check the question and who sent it
                          |
                          +--> PostgreSQL: read up to 8 messages from your chat
                          |<-- Previous messages, oldest first
                          |
                          +--> Check and reserve today's usage allowance
                          |
                          v
                      DeepInfra
                          |
                          v
                Orbit receives answer pieces
                          |
                          +--> Browser shows each piece as a temporary preview
                          |
                   Did DeepInfra finish
                   with a nonblank answer?
                      /              \
                    No                Yes
                    |                  |
            No message pair saved      Save question + answer in PostgreSQL
            Preview disappears         |
            Draft stays                v
                                Send chat ID to browser
                                       |
                                       v
                                Show finished exchange;
                                clear preview and draft
```

Read the chart in two passes: first follow the answer pieces to the screen, then follow the finished answer to storage. The visible preview is not proof that a message was saved.

## 3. One real action

Imagine your last question was about the sky. You ask **"Why not violet?"** in that same chat. The example uses `chat A` as a readable stand-in for its actual ID.

| Step | What happens | File or function | In → out |
|---|---|---|---|
| 1 | You type, then press Send. | `ChatComposer.vue`; `default.vue` connects its send signal to `send()` | Keystrokes → draft `"Why not violet?"` and a send signal |
| 2 | Orbit trims spaces, marks the screen busy, and sends a request. | `send()` in `useOrbitChat.ts` | Draft + selected chat → text + chat ID sent to `/api/reply`, the server address for replies |
| 3 | The server checks the input and sign-in record, then loads only your chat's recent messages. | `reply.post.ts` → `recentMessages()` | Text + chat ID + account identity → up to eight earlier messages, followed by the new question |
| 4 | The server reserves room under the daily limits before asking for an answer. | `reply.post.ts` → `reserveOrbitUsage()` | Usage estimate + daily counters → permission to continue, or an error |
| 5 | DeepInfra sends text in pieces, called a **stream**. Orbit forwards each piece. | `reply.post.ts` → `send()` | Answer piece → more text in the browser's temporary preview |
| 6 | When DeepInfra signals completion, Orbit saves both messages together. | `saveTurn()` in `conversations.ts` | Account + chat ID + question + full answer → two stored messages and the chat ID |
| 7 | The browser sees the chat ID and finishes updating the screen. | `send()` in `useOrbitChat.ts` | Chat ID + preview → finished messages in the chat, empty input box |

Two lines from `send()`, with the code between them omitted:

```ts
const text = draft.value.trim() // Read the draft without outer spaces. The input box still holds it.
// ... send the question, collect the answer, and check for completion ...
draft.value = '' // Only now clear the box. An earlier error skips this line.
```

## 4. Function glossary

A **function** is a named piece of code that does a job. "Called by" means the part that asks it to do that job.

| Function/File | What it does (one sentence) | Receives | Returns/Changes | Called by |
|---|---|---|---|---|
| `ChatComposer.vue` | Shows the input box and signals when you submit it. | Draft and busy flag | Updates draft; signals Send | `app/layouts/default.vue` |
| `send()` | Carries the question out and brings the answer back to the screen. | Send signal; reads current draft and chat | Changes preview, messages, draft, or error | `default.vue` |
| `reply.post.ts` | Handles requests at `/api/reply`. | Question, chat ID, sign-in record | Sends answer pieces, then chat ID on success | Browser's `send()` |
| `recentMessages()` | Finds recent messages for one chat owned by one account. | Chat ID, account ID, maximum count | Messages in reading order, or no result | Reply handler for follow-ups; also used when opening a chat |
| `reserveOrbitUsage()` | Reserves part of the daily allowance. | Counter names, amounts, limits | Updates usage counters or stops the request | Reply handler |
| `saveTurn()` | Saves a question and its answer together. | Owner, optional chat ID, question, answer | Updates or creates a conversation; returns its ID | Reply handler after a complete answer |

## 5. Where data is stored and changed

| Place | What lives there | What changes it |
|---|---|---|
| Browser memory | **State** means values the screen remembers, such as the draft, preview, and open chat. | Typing changes the draft; `send()` grows the preview and adds finished messages. Refreshing resets this memory. |
| Server memory | A **variable** is a named place for a value; `answer` holds the reply being assembled for this request. | Each answer piece adds text. This variable is not a saved conversation. |
| PostgreSQL | Saved account conversations, messages, and separate daily usage counters. | `saveTurn()` writes signed-in exchanges; `reserveOrbitUsage()` changes counters even for guests. |
| Browser local storage | Local storage is browser space that survives a refresh. Orbit does not use it for chat transcripts. | Guest messages stay in browser memory and disappear on refresh; signed-in messages can be loaded again from PostgreSQL. |

## 6. Common mistakes and debugging tips

- **Clicking Send does nothing.** Check `ChatComposer.vue` and the first lines of `send()`: a blank draft or a reply already in progress prevents another send.
- **The screen says the reply is unavailable.** Open the browser's developer tools, choose **Network** (the list of requests), and inspect `/api/reply`. A `503` means live chat is not configured; a `502` here means Orbit could not get a usable reply from DeepInfra.
- **You see a daily-limit message.** Look for `429` on `/api/reply`. Check the usage allowance before looking for a missing chat message; the service checks limits before asking DeepInfra.
- **Words appear, then disappear.** Look for the final chat ID in the response. Without that confirmation, `send()` clears the preview and keeps the draft; reopen the chat to check what actually reached storage.

## 7. Quick quiz

1. You can see the first words of an answer. Does that mean the exchange is already in PostgreSQL?
2. When you ask "Why not violet?", where does the server get the earlier messages for your signed-in chat?
3. If DeepInfra stops halfway through its answer, what happens to your draft and to the preview?
