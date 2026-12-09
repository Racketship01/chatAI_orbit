📋 Daily Progress Report - **chatAI - Orbit**
Date: December 4, 2026 (Friday)

✅ **Summary** - ***Daily Chat Limit Notice + Saved Chat Recovery Tests***
🚀 **Headline: Orbit now tells people when they can send their next message.** When a guest or signed-in user reaches the daily chat limit, a dialog gives the reset time: midnight UTC. The daily allowances themselves have not changed.

📊 **Second landing: dismissing the notice keeps the question.** The dialog explains that the draft is still in the message box. Choosing “Got it” closes the notice without clearing or resending the text.

🧹 **Third landing: a service problem no longer looks like a reason to wait until midnight.** Only a limit response opens the dialog. Other send failures keep the separate “Live reply unavailable” message.

⚡ **Fourth landing: the same notice is covered for guests and account holders.** A new test exercises both kinds of session, including what happens when the next send fails for a different reason.

🧼 **Fifth landing: yesterday's saved-chat retry scenario now has an automated test.** It interrupts a conversation while its messages are loading, retries that conversation, and checks that the user can write a follow-up once it reopens.

📐 **Task Completed**
1️⃣ **Daily Limit — Explain the Reset Time**
• Replaced the inline “Try again tomorrow” notice with a [chat limit dialog](https://git.next1.ph/imelda/chatai/-/blob/chat/app/layouts/default.vue?ref_type=heads) titled “Daily chat limit reached.” It specifies midnight UTC so users do not have to guess which time zone applies.

2️⃣ **Drafts — Dismiss Without Losing the Question**
• Added a “Got it” button that closes the notice. The question stays in the message box for the user to send later.

3️⃣ **Reply Errors — Distinguish a Limit from an Outage**
• The [chat workspace](https://git.next1.ph/imelda/chatai/-/blob/chat/layers/chat/app/composables/useOrbitChat.ts?ref_type=heads) opens the dialog only when the server returns a usage-limit response (`429`). Other errors still tell the user that the reply is unavailable and the draft has been kept.

4️⃣ **Workspace Changes — Ignore Outdated Errors**
• If the active workspace changes while a send is in progress, an error from that earlier send no longer opens a notice or sets an error in the new workspace.

5️⃣ **Limit Tests — Cover Guests and Signed-In Users**
• Added a [chat limit test](https://git.next1.ph/imelda/chatai/-/blob/chat/tests/pages/chat-limit.test.ts?ref_type=heads) that simulates reaching the limit in each session type. It checks the dialog title, dismisses the notice, and compares the remaining draft with the original question.

6️⃣ **Service Error Test — Keep the Limit Notice Closed**
• The same test then simulates a server failure (`500`). It checks that the ordinary reply error appears and that the daily-limit dialog does not reopen.

7️⃣ **Saved Chat Tests — Interrupt a Download**
• Extended the [saved-chat test](https://git.next1.ph/imelda/chatai/-/blob/chat/tests/pages/saved-chat.test.ts?ref_type=heads) to drop the connection after part of a transcript arrives. It checks that Orbit shows the load error and keeps the message box hidden while the chat is unavailable.

8️⃣ **Retry — Request Only the Selected Conversation**
• The test selects “Launch checklist” from two saved chats and chooses “Retry loading messages.” It checks that the selected chat is requested a second time and the other chat is never requested.

9️⃣ **Recovery — Write a Follow-Up After Retry**
• Once the messages arrive, the test checks that “Launch checklist” is still selected, the error has cleared, and typing a follow-up enables the Send button.

🚀 **Next Steps / Remaining Work**
💡 **Check the dialog in a browser** — Trigger a simulated limit in guest and signed-in sessions. Use the keyboard to dismiss the notice and confirm the draft is easy to return to on both desktop and mobile.

💡 **Verify the reset time against the server** — In a test environment with a controlled clock, reach the daily limit just before midnight UTC and confirm that the same guest or account can send again after the reset.
