# Claims: /product/

Every product claim on the Product page, with the chapter of the product document (`docs/product/` in the NaradWa app repository, version 0.10.3) that proves it. Checked again against 0.16.0 on 2026-12-28: rows that changed name the product file at origin/develop (0d2782d9) and the release instead. The screenshots come from a local demo with made-up people only: stills of the 0.16.0 recordings made for the intro video, except `chat-note.png` and `numbers.png`, which `scripts/shots.mjs` took earlier and which still match.

| Claim | Chapter |
|---|---|
| Main picture's caption: "Here the signed-in teammate can see Meera's deals and unpaid amount. For someone without that access in the CRM or ERPNext, the amounts read Hidden." | 10-integrations, contact hub: "Money and 'open in app' links follow the signed-in user's own permission" ("Hidden", "No CRM access", "No ERPNext access"); 07-contacts-and-people, "Who sees money and email on the contact page". The picture is signed in as a demo teammate who may see the amounts. The tiles still follow the CRM's and ERPNext's own permissions at 0.16.0. |
| (pictures) A wait shown on a chat row | 09-automation-and-bulk, "Waiting timers and escalations"; `frontend/src/features/automation/WaitingPill.tsx` (0.12.6: words, not short forms; the pill shows only after a waiting alert, amber after the first and red after the second, or in grey on every waiting chat while the Waiting filter is on) |
| Bring in a teammate: they can read and reply in one chat; it stays with its owner | 04-inbox-and-chats, "Bring in a teammate (In this chat)" |
| A private note sits in the chat, only the team sees it, it never goes to WhatsApp | 05-messaging, "Private notes and @mentions" |
| Type @ in a note and pick a teammate; they get an alert and find the note | 05-messaging, "Private notes and @mentions" |
| Type / and pick a saved reply; the first name fills itself in | 05-messaging, "Saved replies with /" and "Fill-in words (placeholders)" |
| A saved reply can carry a file | 05-messaging, "Saved replies with /" |
| Send later: pick Tomorrow morning and it goes at 10 | `frontend/src/features/scheduled/sendLaterTimes.ts` `quickPicks` at origin/develop (0.16.0): "Tomorrow morning" is 10:00 the next day |
| Resolving takes the chat off the open list | 04-inbox-and-chats, "Chat status (Open, Pending, Snoozed, Resolved)" and "Waiting (needs reply)" |
| A resolved chat opens again by itself when the customer writes | 04-inbox-and-chats, "Chat status", auto-reopen |
| Works with CRM, Helpdesk and ERPNext | 10-integrations; 18-marketing-and-sales-messages, "Frappe and ERPNext users" |
| The Today tab in Insights counts chats: unread, waiting for a reply, not yet assigned; a tile opens the inbox on that list | `frontend/src/features/home/TodayTab.tsx` (0.15.0) |
| Admins and managers see how long customers usually wait for a reply | `frontend/src/features/insights/OverviewTab.tsx`, `HeatMap.tsx`; `naradwa/api/insights.py` needs the right `see_reports`, which Admin and Manager have (0.15.0) |
| Admins and managers see each teammate's open chats | `frontend/src/features/insights/TeamTab.tsx` (0.15.0; a CSV file) |
| Link a number by scanning a QR code with its phone, as for WhatsApp Web | 03-numbers-and-connection, "Link a number by QR code"; 01-product-overview, "What NaradWa is" |
| See whether each number is connected | 03-numbers-and-connection, "Number status"; `frontend/src/features/home/TodayTab.tsx` (0.15.0), the Numbers list |
| Decide who on the team may use each number | 03-numbers-and-connection, "Who can use a number" |
| A group that Sales and Support are both in shows once; reply as either number | 06-groups, "Shared groups: one chat, +N and Reply as" |
| Sales sees sales. Support sees support. The owner sees everything. | 18-marketing-and-sales-messages, "Feature to benefit lines" (Roles and access) |
| Give each person a role: Admin, Manager, Agent or Moderator, or make your own | `naradwa/rights.py` `READY_MADE`; `frontend/src/features/roles/` (0.11.0) |
| Rules: assign new chats in turn, answer a keyword, flag a message that says refund | 09-automation-and-bulk, "Rules", "Auto-assignment", "Auto-replies", "Waiting timers and escalations"; 04-inbox-and-chats, "Flags" |
| One switch pauses every automatic message | 09-automation-and-bulk, "The automatic send queue" |
| Out-of-hours reply tells the customer when you open; the chat still waits for a person | 09-automation-and-bulk, "Auto-replies" and the chapter's second idea ("A machine is not a reply") |
| Updates to many customers you choose, daily limit, by default quiet at night; not for cold lists | 09-automation-and-bulk, "Broadcasts" and "The automatic send queue" (quiet hours are on by default and an admin can change them); the last words are the site's one line on bulk sending: see `how-naradwa-connects.md` |
| WhatsApp alerts from records: invoice due, order shipped | 09-automation-and-bulk, "WhatsApp alerts from your records"; 18-marketing-and-sales-messages |
| Add NaradWa to the home screen of an Android phone or an iPhone from the browser | 11-phone-app-and-notifications, "Install NaradWa on a phone" |
| An alert when a chat is given to you | 11-phone-app-and-notifications, "Phone alerts about you" |
| On an Android phone, record a voice note and send it from the app | 11-phone-app-and-notifications, "Voice notes from the phone" (Android checked 2026-11-25/26). Still there at 0.16.0: `frontend/src/features/inbox/VoiceRecorder.tsx`, opened from `Composer.tsx` wherever the browser gives a microphone, with no rule for one kind of phone. Recording on an iPhone is still on the chapter's pending-check list, so the page names Android only. |
