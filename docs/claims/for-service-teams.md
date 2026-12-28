# Claims: Service teams (`/for/service-teams/`)

First written to product version 0.10.3 and checked again against 0.16.0 on 2026-12-28. Rows that changed name the product file at origin/develop (0d2782d9) and the release that proves them; the other rows still name the 0.10.3 chapter. The Chapter column names the product-document file and section that proves the claim. The pain lines are the trade's own words from the customer research (`docs/marketing/research/2026-12-06-ideal-customer-and-search.md` in the app repository, section 1.2) and are not product claims. The three answers (`official`, `restricted`, `data`) are printed through `QA` word for word; their claims live in `answers.md`. Rows marked "chat" are what the example chat shows.

| Claim | Chapter |
|---|---|
| H1: Each client group is a chat with an owner. | 06-groups, "Group chats in the inbox" (a group is a chat with status, assignee and waiting clock); 04-inbox-and-chats, "Assignment" |
| Once an admin switches on the waiting alert, the assigned teammate gets "{name} has waited 10 minutes"; at 30 minutes the admins; both times can be changed. | 09-automation-and-bulk, "Waiting timers and escalations (\"Customer is waiting\")" (the card is set up by admins; first alert after 10 minutes to the owner, second after 30 to the admins, both changeable; the alert reads "{name} has waited N minutes") |
| Flag a client's message by hand, or a keyword like "urgent" flags it by itself; open Views and pick Flagged to see them. | 04-inbox-and-chats, "Flags" (By hand, By keyword); `frontend/src/features/inbox/ViewsMenu.tsx` (0.12.6: Flagged is inside Views) |
| A private note in the chat with an @mention; only the team sees it and the teammate gets an alert. | 05-messaging, "Private notes and @mentions" |
| With Helpdesk, a client's message becomes a ticket with its file attached; replies still go from the inbox. | 10-integrations, "Create a Helpdesk ticket from a chat or a message" |
| In a one-to-one chat, NaradWa can ask the client for a rating from 1 to 5 when the ticket is resolved. | `naradwa/integrations/ticket_messages.py` (0.14.0; never in a group; an admin can switch it off) |
| Add a new person to up to 10 client groups in one go, wherever your number is a group admin; NaradWa adds them one group at a time and says how many it reached (in the bell). | 06-groups, "Add people (one group) and Add to groups (one person, many groups)" (at most 10 groups a run; bell "… was added to 7 of 8 groups"); "Manage group (group admin actions)" (the acting number must be an admin of the group) |
| (chat) In a group, each customer's name shows above their messages; the reply shows the teammate's name. | 05-messaging, "The conversation view and message bubbles" |
| (chat) A teammate answers in the group under his own name. | 05-messaging, "The conversation view and message bubbles" |
