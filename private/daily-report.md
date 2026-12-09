📋 Daily Progress Report - **chatAI - Orbit**
Date: November 25, 2026 (Wednesday)

✅ Summary - **AI Replies + Account Sign-In + Saved Chat History**
🚀 **Headline: Orbit can now request an AI reply to a user's own question.** The chat screen sends the question and recent messages to DeepInfra through Orbit's server. If the service is unavailable, the draft stays in the message box.

📊 **Second landing: users have two ways to sign in.** The new sign-in page supports Google accounts and email/password registration and login.

🧹 **Third landing: guests and account holders have different chat histories.** Guest chats disappear on refresh. Signed-in users can reopen conversations saved to their account after a successful reply.

⚡ **Fourth landing: AI requests have daily limits.** Orbit checks both the visitor's allowance and a shared spending budget before sending a request to the provider.

🧼 **Fifth landing: automated tests cover the guest experience.** The new checks cover reopening a chat, keeping an unfinished draft, and denying guests access to saved account history.

📐 Task Completed
1️⃣ **Chat Replies — Follow-Up Questions Have Context**
• Connected the message box to the [reply endpoint]((https://git.next1.ph/imelda/chatai/-/blob/main/layers/chat/server/api/reply.post.ts?ref_type=heads)). Orbit includes up to eight recent messages so a user can ask a follow-up without repeating the whole conversation.

2️⃣ **Sign-In — Google or Email and Password**
• Added a [sign-in page](https://git.next1.ph/imelda/chatai/-/blob/main/layers/auth/app/pages/sign-in.vue?ref_type=heads) for both options. Passwords are stored as hashes. A Google login and a password login stay separate even when they share an email address.


3️⃣ **Database — A Place for Accounts and Conversations**
• Added the PostgreSQL schema and the first migration for accounts, conversations, messages, and daily usage counters. Each saved conversation belongs to one account.
🔗 [Database schema](https://git.next1.ph/imelda/chatai/-/blob/main/prisma/schema.prisma?ref_type=heads) · [Migration files](../prisma/migrations/)

4️⃣ **Saved History — Return to an Earlier Chat**
• The [history endpoint](https://git.next1.ph/imelda/chatai/-/blob/main/layers/chat/server/api/chats.get.ts?ref_type=heads) requires sign-in. It returns the user's 50 most recent conversations, with up to 24 messages per conversation.

5️⃣ **Guest Chats — Try Orbit Without an Account**
• Guests can start a new chat and return to an earlier one in the same browser session. Orbit keeps the transcript in memory rather than saving it to an account, and the interface explains that refreshing clears it.
🔗 [Chat workspace](https://git.next1.ph/imelda/chatai/-/blob/main/layers/chat/app/composables/useOrbitChat.ts?ref_type=heads)

6️⃣ **Usage Limits — Check the Budget Before Each Request**
• Added daily allowances of five attempts per guest IP address and 50 per signed-in account. Orbit also reserves part of the shared daily budget before each provider call and does not automatically retry a failed call.

7️⃣ **Message Box — Keep Unsent Work**
• The selected chat and draft survive when Orbit redraws the workspace. If a send fails, the user sees whether the daily limit was reached or the reply service is unavailable, without having to retype the message.
🔗 [Workspace state](https://git.next1.ph/imelda/chatai/-/blob/main/layers/chat/app/composables/useOrbitChatState.ts?ref_type=heads)

8️⃣ **Setup — Document What Live Chat Needs**
• Added a [settings template](../.env.example) and documented how to configure Google sign-in, PostgreSQL, the AI model, and its budget. Live calls are disabled until the required provider and budget settings are supplied.

9️⃣ **Tests — Guest Chats and History Access**
• Added a [history-access test](../tests/history-access.test.ts) that checks a guest is rejected before the database is queried. Updated the [chat workspace test](../tests/pages/chat.test.ts) to send a prompt with a simulated reply, reopen the conversation, and check that an unfinished draft is preserved.

🚀 Next Steps / Remaining Work
💡 **Verify account history on a test database** — Apply the migration to a disposable PostgreSQL database. Sign in, complete a chat, then sign out and back in to confirm it reopens. Check that a second account cannot see it.

💡 **Verify a live reply before enabling public access** — Review the tracked Google OAuth configuration and rotate any exposed secret. Configure the callback, AI model, and daily budget in a test environment, then send a real prompt and follow-up. The automated chat test uses a simulated reply.
