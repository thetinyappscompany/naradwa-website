# Claims: Home (`/`)

Home as approved on 2026-12-30. Chapters are of the product document (`docs/product/`); a product file is named at origin/develop.

| Claim | Chapter |
|---|---|
| One WhatsApp number, the whole team on it, each from their own phone or computer. | 01-product-overview, "What NaradWa is"; 11-phone-app-and-notifications, "Install NaradWa on a phone" |
| You always see who is handling which customer; every chat has a name on it. | 04-inbox-and-chats, "Assignment", "Chat list rows" |
| See who is still waiting; the longest wait is easy to spot. The picture is the list under the Waiting filter, where every row shows how long it has waited. | `frontend/src/features/inbox/ChatRowItem.tsx` (0.12.6), `frontend/src/features/home/NeedsReplyCard.tsx` ("waited longest … longest first") |
| Ask your team inside the chat; the customer never sees your notes. | 05-messaging, private notes; 18-marketing-and-sales-messages, "Messages by audience" |
| Start by scanning a QR code, the same as WhatsApp Web. | 03-numbers-and-connection, "Link a number by QR code" |
| Each person gets a login. | 01-product-overview, "What NaradWa is" |
| Your groups come along too. | 06-groups, "Group chats in the inbox" |
