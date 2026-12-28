# Claims: CA firms (`/for/ca-firms/`)

First written to product version 0.10.3 and checked again against 0.16.0 on 2026-12-28. Rows that changed name the product file at origin/develop (0d2782d9) and the release that proves them; the other rows still name the 0.10.3 chapter. The Chapter column names the product-document file and section that proves the claim. The pain lines are the trade's own words from the customer research (`docs/marketing/research/2026-12-06-ideal-customer-and-search.md` in the app repository, section 1.2) and are not product claims. The three answers (`official`, `restricted`, `data`) are printed through `QA` word for word; their claims live in `answers.md`. Rows marked "chat" are what the example chat shows.

| Claim | Chapter |
|---|---|
| H1: Chase every client's papers from one inbox (one shared inbox for the firm's numbers). | 01-product-overview, "What NaradWa is" |
| Every message searchable; type a word and NaradWa finds it in every chat you can see; private notes are found too. | 04-inbox-and-chats, "Search" (messages by their words, only chats the person may see, includes private notes) |
| Files are found by their name; one more search looks inside a single chat. | `naradwa/find.py` `files` (0.16.0); `naradwa/chat_search.py` (0.12.7) |
| A reminder set to repeat, e.g. on the 1st of every month; each one goes from the firm's number at its time. | 05-messaging, "Repeating messages" (every 1 to 24 months on a day of the month) |
| Mark a chat Urgent; with the Priority sort on, Urgent chats come first in your list, under pinned chats; it stays Urgent until someone changes it. | 04-inbox-and-chats, "Priority" |
| Each client group is one chat in the inbox with an owner and a status. | 06-groups, "Group chats in the inbox" |
| Someone allowed to send bulk messages can post one notice to up to 25 groups at a time, one group after another, with a record of which groups got it. | 09-automation-and-bulk, "Group messages (one message to many groups)" (who: "May send bulk messages"; at most 25 groups per run; one group at a time per number; a record of which groups got it) |
| (chat, line under the heading) Snooze until Monday; the chat comes back by itself. | 04-inbox-and-chats, "Snooze" ("Next Monday, 9:00 AM"; a job sets it back to Open) |
| (chat) The reply shows the teammate's name. | 05-messaging, "The conversation view and message bubbles" |
