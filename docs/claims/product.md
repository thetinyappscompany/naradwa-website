# Claims: /product/

Every product claim on the Product page, with the chapter of the product document (`docs/product/` in the NaradWa app repository, version 0.10.3) that proves it. Checked again against 0.16.0 on 2026-12-28: rows that changed name the product file at origin/develop (0d2782d9) and the release instead. The screenshots come from a local demo with made-up people only: stills of the 0.16.0 recordings made for the intro video, except `chat-note.png` and `numbers.png`, which `scripts/shots.mjs` took earlier and which still match.

The table lists each claim and the chapter that proves it.

| Claim | Chapter |
|---|---|
| Main picture's caption: "Here the signed-in teammate can see Meera's deals and unpaid amount. For someone without that access in the CRM or ERPNext, the amounts read Hidden." | 10-integrations, contact hub: "Money and 'open in app' links follow the signed-in user's own permission" ("Hidden", "No CRM access", "No ERPNext access"); 07-contacts-and-people, "Who sees money and email on the contact page". The picture is signed in as a demo teammate who may see the amounts. The tiles still follow the CRM's and ERPNext's own permissions at 0.16.0. |
| A customer's message lands in the shared inbox, not on one handset | 01-product-overview, "The problems it solves"; 04-inbox-and-chats, "Inbox layout (laptop)" |
| A chat carries the name of the number it came to (Sales or Support) | 03-numbers-and-connection, "Name, tag and colour"; 04-inbox-and-chats, "Chat list rows" |
| Past your limit the chat's owner gets a waiting alert; then the row shows the wait, 12 minutes then 2 hours | 09-automation-and-bulk, "Waiting timers and escalations"; `frontend/src/features/automation/WaitingPill.tsx` (0.12.6: words, not short forms; the pill shows only after a waiting alert, amber after the first and red after the second, or in grey on every waiting chat while the Waiting filter is on) |
| A phone alert goes to the people who can see the chat, even when NaradWa is closed | 11-phone-app-and-notifications, "Phone alerts for new messages" |
| Assigning a chat: the team knows who will reply; everyone sees whose it is | 04-inbox-and-chats, "Assignment"; 18-marketing-and-sales-messages, "Messages by audience" |
| Being given a chat lets a person see it even without access to the number | 04-inbox-and-chats, "Assignment"; 01-product-overview, "Design principles" 3 |
| Bring in a teammate: they can read and reply in one chat; it stays with its owner | 04-inbox-and-chats, "Bring in a teammate (In this chat)" |
| A private note sits in the chat, only the team sees it, it never goes to WhatsApp | 05-messaging, "Private notes and @mentions" |
| Type @ in a note and pick a teammate; they get an alert and find the note | 05-messaging, "Private notes and @mentions" |
| A note is not a reply; the customer still counts as waiting | `naradwa/flags.py` at origin/develop (0.16.0): private notes "never end Waiting"; `naradwa/waiting.py`: only our reply clears `waiting_since`. "Counts", not "shows": the row's pill shows only after a waiting alert or with the Waiting filter on. |
| Type / and pick a saved reply; the first name fills itself in | 05-messaging, "Saved replies with /" and "Fill-in words (placeholders)" |
| The words can be changed before Send | 05-messaging, "Saved replies with /" |
| A saved reply can carry a file | 05-messaging, "Saved replies with /" |
| Send later: pick Tomorrow morning and it goes at 10 | `frontend/src/features/scheduled/sendLaterTimes.ts` `quickPicks` at origin/develop (0.16.0): "Tomorrow morning" is 10:00 the next day |
| Resolving takes the chat off the open list, clears its flags and stops the waiting | 04-inbox-and-chats, "Chat status (Open, Pending, Snoozed, Resolved)" and "Waiting (needs reply)" |
| A resolved chat opens again by itself when the customer writes | 04-inbox-and-chats, "Chat status", auto-reopen |
| Pending means waiting on something; Snooze puts a chat away until a time | 04-inbox-and-chats, "Chat status" and "Snooze" |
| A ticket or a lead from a chat; works with CRM, Helpdesk and ERPNext | 10-integrations; 18-marketing-and-sales-messages, "Frappe and ERPNext users" |
| The Today tab in Insights counts your open tasks and your chats: assigned to you, unread, waiting for a reply, not yet assigned; a tile opens the inbox on that list | `frontend/src/features/home/TodayTab.tsx` (0.15.0) |
| Admins and managers see how long customers usually wait for a reply and which hours of the week are slow | `frontend/src/features/insights/OverviewTab.tsx`, `HeatMap.tsx`; `naradwa/api/insights.py` needs the right `see_reports`, which Admin and Manager have (0.15.0) |
| One table shows each teammate's open chats, answered requests and usual reply time; they can export it | `frontend/src/features/insights/TeamTab.tsx` (0.15.0; a CSV file) |
| Search finds people, messages and files across the chats you can see; one more search looks inside a single chat | `naradwa/api/search.py`, `naradwa/find.py` (0.16.0); `naradwa/chat_search.py` (0.12.7) |
| Every chat keeps a trail: who assigned, who resolved, when a waiting alert went out | 04-inbox-and-chats, "Chat activity trail" |
| Link a number by scanning a QR code with its phone, as for WhatsApp Web | 03-numbers-and-connection, "Link a number by QR code"; 01-product-overview, "What NaradWa is" |
| Choose how much past history comes in: 7, 30 or 90 days | 03-numbers-and-connection, "Past chats (history) at linking" |
| See whether each number is connected and how busy it was today | 03-numbers-and-connection, "Number status"; `frontend/src/features/home/TodayTab.tsx` (0.15.0), the Numbers list |
| Decide who on the team may use each number | 03-numbers-and-connection, "Who can use a number" |
| A group that Sales and Support are both in shows once; reply as either number | 06-groups, "Shared groups: one chat, +N and Reply as" |
| Manage members and group settings; add one person to many groups; one message to many groups | 06-groups, "Manage group" and "Add people ... Add to groups"; 09-automation-and-bulk, "Group messages" |
| Sales sees sales. Support sees support. The owner sees everything. | 18-marketing-and-sales-messages, "Feature to benefit lines" (Roles and access) |
| Give each person a role: Admin, Manager, Agent or Moderator, or make your own | `naradwa/rights.py` `READY_MADE`; `frontend/src/features/roles/` (0.11.0) |
| An admin, or a role given that right, can hide a chat; it comes back when the customer writes; only an admin can erase a hidden chat for good | `naradwa/hiding.py`, `naradwa/api/hidden.py`, `naradwa/rights.py` `hide_chats` (0.11.0: ready-made for Admin only, a custom role can be given it; erase is Admin only, and only a hidden chat) |
| Rules: assign new chats in turn, answer a keyword, flag a message that says refund, tell someone when a customer has waited too long | 09-automation-and-bulk, "Rules", "Auto-assignment", "Auto-replies", "Waiting timers and escalations"; 04-inbox-and-chats, "Flags" |
| One switch pauses every automatic message | 09-automation-and-bulk, "The automatic send queue" |
| Out-of-hours reply tells the customer when you open; the chat still waits for a person | 09-automation-and-bulk, "Auto-replies" and the chapter's second idea ("A machine is not a reply") |
| Updates to many customers you choose, with their own first name, spaced out, daily limit, by default quiet at night; not for cold lists | 09-automation-and-bulk, "Broadcasts" and "The automatic send queue" (quiet hours are on by default and an admin can change them); the last words are the site's one line on bulk sending: see `how-naradwa-connects.md` |
| WhatsApp alerts from records: invoice due, order shipped, ticket updated | 09-automation-and-bulk, "WhatsApp alerts from your records"; 18-marketing-and-sales-messages |
| Add NaradWa to the home screen of an Android phone or an iPhone from the browser | 11-phone-app-and-notifications, "Install NaradWa on a phone" |
| An alert when a chat is given to you | 11-phone-app-and-notifications, "Phone alerts about you" |
| Start a reply on the laptop and finish it on your phone | `naradwa/drafts.py` (0.16.0: a half-written reply follows its writer to their next device) |
| On an Android phone, record a voice note and send it from the app | 11-phone-app-and-notifications, "Voice notes from the phone" (Android checked 2026-11-25/26). Still there at 0.16.0: `frontend/src/features/inbox/VoiceRecorder.tsx`, opened from `Composer.tsx` wherever the browser gives a microphone, with no rule for one kind of phone. Recording on an iPhone is still on the chapter's pending-check list, so the page names Android only. |
