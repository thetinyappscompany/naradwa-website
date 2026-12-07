# Claims: Service teams (`/for/service-teams/`)

Written to product version 0.10.3. The Chapter column names the product-document file and section that proves the claim. The pain lines are the trade's own words from the customer research (`docs/marketing/research/2026-12-06-ideal-customer-and-search.md` in the app repository, section 1.2) and are not product claims. The three answers (`official`, `restricted`, `data`) are printed through `QA` word for word; their claims live in `answers.md`. Rows marked "chat" are what the example chat shows.

| Claim | Chapter |
|---|---|
| Each client group gets an owner and a waiting clock (lede). | 06-groups, "Group chats in the inbox" (status, assignee, waiting clock) |
| After 10 minutes the chat's owner gets an alert "{name} has waited 10 minutes"; at 30 minutes the admins; both times can be changed. | 09-automation-and-bulk, "Waiting timers and escalations (\"Customer is waiting\")" (first alert after 10 minutes to the owner, second after 30 to the admins, both changeable; the alert reads "{name} has waited N minutes") |
| Flag a client's message by hand, or a keyword like "urgent" flags it by itself; the Flagged filter lists them. | 04-inbox-and-chats, "Flags" (By hand, By keyword; the Flagged pill filters the list) |
| A private note in the chat with an @mention; only the team sees it and the teammate gets an alert. | 05-messaging, "Private notes and @mentions" |
| With Helpdesk, a client's message becomes a ticket with its file attached; replies still go from the inbox. | 10-integrations, "Create a Helpdesk ticket from a chat or a message" |
| Add a new person to up to 10 client groups in one go; NaradWa adds them one group at a time and the bell says how many it reached. | 06-groups, "Add people (one group) and Add to groups (one person, many groups)" (at most 10 groups a run; bell "… was added to 7 of 8 groups") |
| (chat) In a group, each customer's name shows above their messages; the reply shows the teammate's name. | 05-messaging, "The conversation view and message bubbles" |
| (chat) One person owns the group's chat. | 04-inbox-and-chats, "Assignment"; 06-groups, "Group chats in the inbox" |
