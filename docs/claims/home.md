# Claims: Home (`/`)

Every product claim on the home page, in the page's own words and in its mock-ups, with the chapter of the product document (`docs/product/` in the app repository, version 0.10.3) that proves it. The nine answers printed through `QA` (`official`, `restricted`, `phone-on` under Straight answers; `data`, `access`, `needs-erp`, `groups`, `outage`, `numbers-users` under Questions) are listed once in [`answers.md`](answers.md) and are not repeated here.

## The page's own words

| Claim | Chapter |
|---|---|
| Hero: NaradWa gives every chat an owner, a status and a history. | 18-marketing-and-sales-messages, "Positioning"; 04-inbox-and-chats, "Assignment", "Chat status", "Chat activity trail" |
| Hero: Keep your number and your groups. Link by scanning a QR code. | 03-numbers-and-connection, "Link a number by QR code"; 06-groups, "Group chats in the inbox"; 18, "Messages by audience" |
| Worries: When a salesperson leaves, the chats stay with the company. | 01-product-overview, problem table; 02-how-it-works, "Where data is stored" |
| Worries: Give their chats to someone else; the new person reads every message and private note. | 04-inbox-and-chats, "Assignment" (being given a chat gives access to it); 05-messaging, "Private notes and @mentions" |
| Worries: Each chat shows how long the customer has waited; cross your limit and the chat's owner gets an alert. | 04-inbox-and-chats, "Waiting"; 09-automation-and-bulk, "Waiting timers and escalations" (first alert to the chat's owner) |
| Worries: Every chat carries one name; teammates see who is viewing and typing. | 04-inbox-and-chats, "Assignment"; 05-messaging, "Typing and "who is here"" |
| Groups: All your customer groups, organised, even when several of your numbers are in the same group. | 18, "Messages by audience"; 06-groups, "Shared groups: one chat, "+N" and "Reply as"" |
| Groups: each group is a chat in the shared inbox. | 06-groups, "Group chats in the inbox" |
| Groups: every message shows which person in the group sent it. | 06-groups, "Members and who said what" |
| Groups: add one dealer to many groups in one step. | 06-groups, "Add people (one group) and Add to groups (one person, many groups)" |
| Groups: post the same notice to many groups in one run, each sent from a number that is in it. | 09-automation-and-bulk, "Group messages (one message to many groups)" |
| Pillar 1: a chat is Open, Pending, Snoozed or Resolved; a new customer message opens it again. | 04-inbox-and-chats, "Chat status" |
| Pillar 1: a snoozed chat comes back by itself. | 04-inbox-and-chats, "Snooze" |
| Pillar 1: flag the message that still needs an answer. | 04-inbox-and-chats, "Flags" |
| Pillar 2: a private note with an @mention; the customer never sees it. | 05-messaging, "Private notes and @mentions" |
| Pillar 2: bring in a teammate to see one chat without handing it over. | 04-inbox-and-chats, "Bring in a teammate" |
| Pillar 2: the activity trail shows who assigned, flagged or resolved a chat, and when. | 04-inbox-and-chats, "Chat activity trail" |
| Pillar 3: a message becomes a Helpdesk ticket or a CRM lead in one click. | 10-integrations, "Create a Helpdesk ticket from a chat or a message", "Create a Frappe CRM lead from a chat"; 18, "Messages by audience" |
| Pillar 3: with ERPNext connected, the customer's orders and money due sit beside the chat. | 07-contacts-and-people, "Contact panel in the inbox"; 10-integrations, "ERPNext, and WhatsApp Alerts from any Frappe app" |
| Pillar 3: records can send WhatsApp alerts such as "invoice due". | 09-automation-and-bulk, "WhatsApp alerts from your records"; 18, "Messages by audience" |
| Pocket: add NaradWa to the home screen on Android or iPhone from the browser. | 11-phone-app-and-notifications, "Install NaradWa on a phone" |
| Pocket: an alert for each new message in the chats you can see; tapping it opens the chat. | 11, "Phone alerts for new messages" |
| Pocket: an alert when a chat is given to you or someone mentions you. | 11, "Phone alerts about you, and about what NaradWa noticed" |
| We run on it: Our own company runs on NaradWa every day. | Founder's statement (wave-2 notes, Task 15); not a product feature |
| Who it's for (shown only when `site.show.industries` is on): trade card lines (dispatch updates with one owner, one group per client, one shared inbox, buyer chats that stay, nobody left waiting). | 04-inbox-and-chats, "Assignment", "Waiting"; 06-groups, "Group chats in the inbox"; 02-how-it-works, "Where data is stored" |

## What the mock-ups show

| Mock-up | Claim | Chapter |
|---|---|---|
| ChatSwitch | A chat on the Sales number is assigned to a person; a private note with an @mention; the inbox shows 0 waiting. | 04, "Assignment", "Waiting"; 05, "Private notes and @mentions" |
| LiveInbox | A chat arrives and waits (minutes, hourglass); it is assigned; private notes with an @mention; the reply shows read ticks; the chat is resolved; "No one is waiting for a reply." | 04, "Waiting", "Assignment", "Chat status", "Home screen"; 05, "Private notes and @mentions", "The send line, ticks and delivery states" |
| GroupList | A group with two of our numbers is one chat with "+1"; "Reply as" picks the number; "Your choice is remembered for this group." | 06, "Shared groups"; 05, ""Reply as" in the reply box" |
| WaitingBoard | Waits in whole minutes with the hourglass; at the limit the chat's owner is alerted ("Ananya alerted"). | 04, "Waiting"; 09, "Waiting timers and escalations" |
| PresenceCard | A teammate is shown as "viewing" the chat. | 05, "Typing and "who is here"" |
| PresenceCard | A teammate is shown as "writing a note". | **NOT PROVEN.** 05, "Typing and "who is here"" says notes send no typing signal ("they are writing a private note (no typing signal for notes)"). Reported to the controller; the mock-up is frozen. |
| PresenceCard | A status line "Imran was mentioned". | **NOT PROVEN as a product string.** Mentions alert the person mentioned (11, "Phone alerts about you"), but no such line shows in the chat. Reported. |
| PresenceCard | A private note from Rohit with an @mention; the customer never sees it. | 05, "Private notes and @mentions" |
| RecordFlow | A customer message becomes a Helpdesk ticket linked to the chat and message; the customer record shows open orders and money due. | 10, "Create a Helpdesk ticket from a chat or a message", "Linked records on a chat"; 07, "Contact panel in the inbox" |
| PhoneFrame | The phone app's inbox and tab bar (Home, Inbox, Contacts, Broadcasts, Settings); the waiting alert "Greenleaf Agro has waited 10 minutes". | 11, "The phone layout"; 09, "Waiting timers and escalations" (alert words) |
