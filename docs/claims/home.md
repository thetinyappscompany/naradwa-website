# Claims: Home (`/`)

Every product claim on the home page, in the page's own words and in its mock-ups, with the chapter of the product document (`docs/product/` in the app repository, version 0.10.3) that proves it. Checked again against 0.16.0 on 2026-12-28: rows that changed name the product file at origin/develop (0d2782d9) and the release instead. The nine answers printed through `QA` (`official`, `restricted`, `phone-on` under Straight answers; `data`, `access`, `needs-erp`, `groups`, `outage`, `numbers-users` under Questions) are listed once in [`answers.md`](answers.md) and are not repeated here.

## The page's own words

| Claim | Chapter |
|---|---|
| Hero: NaradWa gives every chat an owner, a status and a history. | 18-marketing-and-sales-messages, "Positioning"; 04-inbox-and-chats, "Assignment", "Chat status", "Chat activity trail" |
| Hero: Keep your number and your groups. Link by scanning a QR code. | 03-numbers-and-connection, "Link a number by QR code"; 06-groups, "Group chats in the inbox"; 18, "Messages by audience" |
| Worries: When a salesperson leaves, the chats stay with the company. | 01-product-overview, problem table; 02-how-it-works, "Where data is stored" |
| Worries: Give their chats to a teammate, who can read what was said before. | 04-inbox-and-chats, "Assignment" (being given a chat gives access to it); 02-how-it-works, "Where data is stored" |
| Worries: When a customer waits past your limit, the chat's owner gets an alert; from then on the chat shows how many minutes the customer has waited. | 09-automation-and-bulk, "Waiting timers and escalations" (first alert to the chat's owner); 04-inbox-and-chats, "Chat list rows" line 127 (the waiting pill shows only after a waiting alert); `frontend/src/features/automation/WaitingPill.tsx` (0.12.6: the wait in words) |
| Worries: You see when a teammate is already typing a reply, so you hold back (the only line on the page that says teammates see each other at work; the PresenceCard picture shows it). | 05-messaging, "Typing and "who is here"" ("Priya is typing…") |
| Groups: All your customer groups, organised, even when several of your numbers are in the same group. | 18, "Messages by audience"; 06-groups, "Shared groups: one chat, "+N" and "Reply as"" |
| Groups: each group is a chat in the shared inbox. | 06-groups, "Group chats in the inbox" |
| Groups: every message shows which person in the group sent it. | 06-groups, "Members and who said what" |
| Groups: add one dealer to many groups in one step. | 06-groups, "Add people (one group) and Add to groups (one person, many groups)" |
| Groups: post the same notice to many groups in one run, each sent from a number that is in it. | 09-automation-and-bulk, "Group messages (one message to many groups)" |
| Pillar 1: a chat is Open, Pending, Snoozed or Resolved; a new customer message opens it again. | 04-inbox-and-chats, "Chat status" |
| Pillar 1: a snoozed chat comes back by itself. | 04-inbox-and-chats, "Snooze" |
| Pillar 1: flag the message that still needs an answer. | 04-inbox-and-chats, "Flags" |
| Pillar 1: admins and managers see how long customers usually wait for a reply, and which hours of the week are slow. | `frontend/src/features/insights/OverviewTab.tsx`, `HeatMap.tsx`; `naradwa/api/insights.py` needs `see_reports` (0.15.0) |
| Pillar 2: bring in a teammate to see one chat without handing it over. | 04-inbox-and-chats, "Bring in a teammate" |
| Pillar 2: the activity trail shows who assigned, flagged or resolved a chat, and when. | 04-inbox-and-chats, "Chat activity trail" |
| Pillar 3: a message becomes a Helpdesk ticket or a CRM lead from the chat. | 10-integrations, "Create a Helpdesk ticket from a chat or a message", "Create a Frappe CRM lead from a chat"; 18, "Messages by audience" |
| Pillar 3: with ERPNext connected, the customer's orders and money due sit beside the chat. | 07-contacts-and-people, "Contact panel in the inbox"; 10-integrations, "ERPNext, and WhatsApp Alerts from any Frappe app" |
| Pillar 3: records can send WhatsApp alerts such as "invoice due". | 09-automation-and-bulk, "WhatsApp alerts from your records"; 18, "Messages by audience" |
| Pocket: add NaradWa to the home screen on Android or iPhone from the browser. | 11-phone-app-and-notifications, "Install NaradWa on a phone" |
| Pocket: an alert for each new message in the chats you can see; tapping it opens the chat. | 11, "Phone alerts for new messages" |
| Pocket: an alert when a chat is given to you or someone mentions you. | 11, "Phone alerts about you, and about what NaradWa noticed" |
| We run on it: the trust lines (`TrustLines`) print nothing until the founder confirms them in `site.show.trust`. | No claim today |
| We run on it: Our own company runs on NaradWa every day. | Founder's statement (wave-2 notes, Task 15); not a product feature |
| Who it's for (`site.show.industries` is on): five trade cards to /for/<trade>/, each line that trade page's own description (who the page is for). The lines make no product claim, so nothing here repeats another section. | No product claim; each trade page's claims are in `for-<trade>.md` |

## What the mock-ups show

The mock-ups carry their own words and screen-reader texts; the page supplies none. Each row says what the picture shows now.

| Mock-up | Claim | Chapter |
|---|---|---|
| ChatSwitch | With NaradWa, the chat is on the Sales number and assigned to Divya, with a private note "only the team sees this". (The "One office phone" side is the plain office phone, not the product.) | 04, "Assignment"; 05, "Private notes and @mentions" |
| LiveInbox | The status pill reads "Open" with a count: the only count the inbox shows. | 04, "Filters, sort and counts" line 189 |
| LiveInbox | A row shows the time of its latest message and no waiting pill (no waiting alert has gone). | 04, "Chat list rows" lines 112–127 |
| LiveInbox | When our reply is the latest message, our own words come after the ticks in the row. | `frontend/src/features/inbox/ChatRowItem.tsx` (0.15.3) |
| LiveInbox | The reply box has a lock button that turns it into a private note; its words are "Type a message, / for saved replies" and "Write a private note. Only your team sees it." (on a phone "Message" and "Private note"). | `frontend/src/features/inbox/Composer.tsx` |
| LiveInbox | The assign menu: Assign to me, the Team list with a green dot for people who are online, "Gets access to this chat" beside someone who would not otherwise see it, and Unassign. | 04, "Assignment" lines 358–359; 08, "Assignment beats number access" |
| LiveInbox | Private notes from Ananya and Rohit, with an @mention. | 05, "Private notes and @mentions" |
| LiveInbox | The chat is resolved and leaves the Open list; the count drops by one. | 04, "Chat status" ("Resolved already takes a chat out of the Open list"; "the chat leaves the Open list") |
| LiveInbox | With no chat open: "No chat selected" and "Pick a conversation from the list to start replying." | 04, "Inbox layout (laptop)" line 52 |
| GroupList | A group with two of our numbers is one chat marked "Sales and 1 more"; "Reply as" lists each number with its phone number and a tick on the chosen one; "Your choice is remembered for this group." | 06, "Shared groups"; `frontend/src/features/inbox/NumberChips.tsx` and `ReplyAsMenu.tsx` (0.15.3) |
| WaitingBoard | Three waiting chats show the time of the customer's last message (AM/PM). The hourglass pill shows only after a waiting alert, amber after the first: at the 10-minute limit the chat's owner is alerted ("Ananya alerted") and the pill reads "10 minutes". The number is a dot and plain words. | `frontend/src/features/automation/WaitingPill.tsx` (0.12.6: pill after a waiting alert, amber after the first, red after the second, in words; with the Waiting filter on, every waiting chat shows it in grey); `RowChips.tsx` (0.15.3); 09, "Waiting timers and escalations" (first alert to the chat's owner) |
| PresenceCard | "Rohit is viewing" under the chat. | 05, "Typing and "who is here"" ("Priya is viewing") |
| PresenceCard | A private note from Rohit with an @mention; the customer never sees it. | 05, "Private notes and @mentions" |
| RecordFlow | A customer message becomes a Helpdesk ticket linked to the chat and message. | 10, "Create a Helpdesk ticket from a chat or a message", "Linked records on a chat" |
| RecordFlow | The ERPNext customer card: "Rs 18,400 unpaid · 2 invoices this year" and a red "Rs 9,200 overdue" pill. | 07, "Contact page (the contact hub)" line 428; 07, "Contact panel in the inbox" |
| PhoneFrame | The phone app's inbox with Views and the filters Open, Assignee and Waiting (Mentions is past the edge on a phone), the ticks before our own last message, and the tab bar Inbox, Insights, Contacts, Broadcasts, More. With Helpdesk or CRM on, those two take the places of Contacts and Broadcasts. | `frontend/src/features/inbox/FilterBar.tsx` (0.12.6), `ChatRowItem.tsx` (0.15.3), `frontend/src/components/AppShell.tsx` (0.15.0) |
| PhoneFrame | The alert "Greenleaf Agro has waited 10 minutes"; that chat then shows an amber "12 minutes" pill, since the pill shows only after a waiting alert. | 09, "Waiting timers and escalations" line 503 (alert words); `frontend/src/features/automation/WaitingPill.tsx` (0.12.6) |
