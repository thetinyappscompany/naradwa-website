# Claims: Integrations (`/integrations/`)

Written to product version 0.10.3. Chapter names a file in `docs/product/` of the NaradWa app repository and its section. Nothing on the page is marked "since 0.10.1" or later in the product document.

Claims made in words on the page:

| Claim | Chapter |
|---|---|
| Tickets, leads and customer records sit beside the WhatsApp chat, so nobody retypes anything. | 10-integrations, "In one line" and "Linked records on a chat" |
| Every chat is matched by phone number to Frappe Helpdesk tickets, Frappe CRM leads and deals, and ERPNext customers. | 10-integrations, "Linked records on a chat" (What it is; How it works 2); 07-contacts-and-people, "Matching to other apps" |
| One matching record is linked by itself; when several could match, an agent picks. | 10-integrations, "Linked records on a chat", How it works 2 |
| Ticket and deal statuses are read from the other app each time. | 10-integrations, "Linked records on a chat", How it works 6 |
| An unlinked match is never linked to that chat again by itself. | 10-integrations, "Linked records on a chat", How it works 4 |
| A ticket is made from a message's menu or the chat header; the subject fills in from the first line. | 10-integrations, "Create a Helpdesk ticket from a chat or a message", What it is; How it works 1 and 2 |
| Team, assignee and due date are picked in the ticket form. | 10-integrations, "Create a Helpdesk ticket…", How it works 2 |
| The ticket holds the message, its photo or document, and a link back to the chat. | 10-integrations, "Create a Helpdesk ticket…", What it is; How it works 3 |
| A later message is added to the same ticket in one tap. | 10-integrations, "Add a message to an open ticket" |
| Each message in a ticket carries its number (#1042). | 10-integrations, "Ticket marks, and 'ticket closed' notes" |
| When Helpdesk closes the ticket, the chat gets a team-only line. | 10-integrations, "Ticket marks…", How it works 3 and 4 |
| Replies to the customer go from NaradWa. | 10-integrations, "Create a Helpdesk ticket…", How it works 6 |
| Helpdesk emails the customer nothing about these tickets unless an admin turns that on. | 10-integrations, "Customer emails from Helpdesk" |
| Reacting with the ticket emoji, in NaradWa or on the linked phone, puts the message into a ticket; an admin turns it on; the customer sees the reaction. | 10-integrations, "Ticket by emoji" (Status: behind a setting, off by default; Lesser-known details) |
| Create lead in the chat; the lead is under the agent's name. | 10-integrations, "Create a Frappe CRM lead from a chat", How it works 4 |
| What goes into CRM: name, mobile number, company and note if added, agent as owner. | 10-integrations, "Create a Frappe CRM lead…", How it works 2 and 4 |
| Messages and files are not copied; NaradWa writes nothing more into CRM after the lead and only reads its status. | 10-integrations, "Create a Frappe CRM lead…", How it works 4 and 6 |
| If CRM already has the number, the agent links the existing lead or deal. | 10-integrations, "Create a Frappe CRM lead…", How it works 3 |
| Nothing is created by itself in CRM. | 10-integrations, "Create a Frappe CRM lead…", Why we built it |
| When the lead becomes a deal, the chat shows the deal and its status. | 10-integrations, "Create a Frappe CRM lead…", How it works 6; "Linked records on a chat", How it works 8 |
| ERPNext on: each chat is matched to its customer by phone number. | 10-integrations, "ERPNext, and WhatsApp Alerts from any Frappe app", How it works |
| The panel beside the chat shows what the customer owes and what is overdue. | 07-contacts-and-people, "Contact panel in the inbox (chat details)" (Outstanding tile) |
| One click opens quotations, orders, deliveries, invoices and payments. | 07-contacts-and-people, "Contact page (the contact hub)" (Customer card; tile opens the card) |
| Amounts show only to people ERPNext allows; others read Hidden. | 07-contacts-and-people, "Who sees money and email on the contact page"; 10-integrations, "Contact profile sources" |
| NaradWa never changes anything in ERPNext. | 10-integrations, "ERPNext, and WhatsApp Alerts…", How it works |
| WhatsApp alerts go out by themselves when something happens to a record; example invoice message. | 09-automation-and-bulk, "WhatsApp alerts from your records" (What it is; How it helps, example) |
| An admin sets up each alert and switches it on. | 09-automation-and-bulk, "WhatsApp alerts…" (Who can use it; Safety: master switch and per-alert switch, off when created) |
| Alerts work with any kind of record, not only ERPNext's. | 09-automation-and-bulk, "WhatsApp alerts…", What it is; 10-integrations, "ERPNext, and WhatsApp Alerts…" |
| Alerts are paced and quiet at night. | 09-automation-and-bulk, "WhatsApp alerts…", Safety (spacing and quiet hours of the queue) |
| Each app has its own switch, off until an admin turns it on. | 10-integrations, "Connections (the on/off switches)", How it works 1 |
| Turning one off hides its buttons; links are kept. | 10-integrations, "Connections…", How it works 3 |
| Anyone who can see a chat can raise a ticket or a lead, with no login to Helpdesk or CRM. | 10-integrations, "The rule: create yes, browse no" |
| Searching or opening those apps' records needs a login there. | 10-integrations, "The rule: create yes, browse no" |

The `RecordFlow` mock-up's own claims are its builder's (it shows a message becoming a ticket beside the customer record; 10-integrations, "Create a Helpdesk ticket…"; 07-contacts-and-people, "Contact page").
