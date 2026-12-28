# Claims: How it works (`/how-it-works/`)

Written to product version 0.10.3. The Chapter column names the product-document file and section that proves the claim. Rows marked "story" are what the scroll story band (`ScrollStory`) shows or says; the page places it as it is.

| Claim | Chapter |
|---|---|
| story: A customer's message to a number opens a chat in the shared inbox, and the waiting clock starts. | 04-inbox-and-chats, "Waiting ("needs reply")"; 01-product-overview, "How it works, in six lines" (3) |
| story: A rule or a teammate assigns the chat; one name is on it, so everyone knows whose it is. | 04-inbox-and-chats, "Assignment"; 09-automation-and-bulk, "Auto-assignment" |
| story: A private note with an @mention stays inside the chat; the customer never sees it. | 05-messaging, "Private notes and @mentions" |
| story: The chat becomes a Helpdesk ticket ("Opened in Helpdesk" in the picture) or a lead, from the chat itself. | 10-integrations, "Create a Helpdesk ticket from a chat or a message"; 01-product-overview, "Feature list on one page" (Connected apps) |
| story: Make it a ticket or a lead from the chat, beside the customer's tickets, deals and unpaid amount; the card shows "1 open ticket" and that nothing is overdue. | 10-integrations, "Linked records on a chat"; 07-contacts-and-people, "Contact panel in the inbox (chat details)" |
| story: A person's reply stops the waiting clock and the chat is resolved; the Needs reply list on the Today tab of Insights then reads "No one is waiting for a reply." (`frontend/src/features/home/NeedsReplyCard.tsx`, shown by `TodayTab.tsx`, 0.15.0; the tab was the Home screen before). | 04-inbox-and-chats, "Chat status (Open, Pending, Snoozed, Resolved)", "Waiting ("needs reply")"; 01-product-overview, "Design principles" (2) |
| Your customers keep writing to the number they know (you keep your number). | 18-marketing-and-sales-messages, "Messages by audience" (Keep your number); 03-numbers-and-connection, "Link a number by QR code" |
| Getting started: scan a QR code with the phone that owns the number, the same way WhatsApp Web is linked. | 03-numbers-and-connection, "Link a number by QR code"; 01-product-overview, "How it works, in six lines" (1) |
| Sales sees sales. Support sees support. The owner sees everything. | 18-marketing-and-sales-messages, "Feature → benefit lines" (Roles and access) |
| The last 7 days of chats come in by default, then every new message. | 03-numbers-and-connection, "Past chats (history) at linking"; 01-product-overview, "How it works, in six lines" (2) |
| What you need: a laptop or a phone for each person on the team. | 18-marketing-and-sales-messages, "Messages by audience" (Works on the laptop and as an app on the phone); 11-phone-app-and-notifications, "Install NaradWa on a phone" |
| Answers `phone-on` and `outage`, printed word for word through `QA`. | See `answers.md` |
