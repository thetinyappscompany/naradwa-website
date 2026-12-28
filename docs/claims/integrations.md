# Claims: Integrations (`/integrations/`)

First written to product version 0.10.3 and checked again against 0.16.0 on 2026-12-28. Rows that changed name the product file at origin/develop (0d2782d9) and the release that proves them; the other rows still name the 0.10.3 chapter. Chapter names a file in `docs/product/` of the NaradWa app repository and its section. Nothing on the page is marked "since 0.10.1" or later in the product document.

Claims made in words on the page:

| Claim | Chapter |
|---|---|
| NaradWa connects WhatsApp chats to Helpdesk, CRM and ERPNext, so nobody retypes a customer's details. | 10-integrations, "In one line" |
| Every chat is matched by phone number to Frappe Helpdesk tickets, Frappe CRM leads and deals, and ERPNext customers. | 10-integrations, "Linked records on a chat" (What it is; How it works 2); 07-contacts-and-people, "Matching to other apps" |
| One matching record is linked by itself; when several could match, an agent picks. | 10-integrations, "Linked records on a chat", How it works 2 |
| Ticket and deal statuses are read from the other app each time the panel is drawn. | 10-integrations, "Linked records on a chat", How it works 6 ("reads it from the other app each time the panel is drawn") |
| An unlinked match is never linked to that chat again by itself. | 10-integrations, "Linked records on a chat", How it works 4 |
| A ticket is made from a message's menu or the chat header; the subject fills in from the first line. | 10-integrations, "Create a Helpdesk ticket from a chat or a message", What it is; How it works 1 and 2 |
| Team, assignee and due date are picked in the ticket form. | 10-integrations, "Create a Helpdesk ticket…", How it works 2 |
| The ticket holds the message, its photo or document, and a link back to the chat. | 10-integrations, "Create a Helpdesk ticket…", What it is; How it works 3 |
| A later message goes into the same ticket with Add to ticket (straight away with one open ticket; the agent picks with several). | 10-integrations, "Add a message to an open ticket" |
| Each message in a ticket carries its number (#1042). | 10-integrations, "Ticket marks, and 'ticket closed' notes" |
| When the ticket is closed, the chat gets a team-only line. | 10-integrations, "Ticket marks…", How it works 3 and 4 |
| In a one-to-one chat the customer can get WhatsApp messages: the ticket number, a line when it is resolved, and a question for a rating from 1 to 5; an admin can change the words or switch each one off. | `naradwa/integrations/ticket_messages.py` (0.14.0): three messages, one-to-one chats only, never a hidden chat. On by default on a new site, off where Helpdesk was already on (`naradwa/patches/v14/ticket_messages.py`), so the page says "can". |
| Replies to the customer go from NaradWa. | 10-integrations, "Create a Helpdesk ticket…", How it works 6 |
| Helpdesk emails the customer nothing about these tickets unless an admin turns that on. | 10-integrations, "Customer emails from Helpdesk" |
| Reacting with the ticket emoji, in NaradWa or on the linked phone, puts the message into a ticket; an admin turns it on; the customer sees the reaction. | 10-integrations, "Ticket by emoji" (Status: behind a setting, off by default; Lesser-known details) |
| The specialists work a ticket in Helpdesk or in NaradWa, on the same ticket. | `naradwa/integrations/lite_helpdesk.py` (0.14.0) |
| Create lead in the chat; the lead is under the agent's name, in CRM or in NaradWa. | 10-integrations, "Create a Frappe CRM lead from a chat", How it works 4; `naradwa/integrations/lite_crm.py` (0.14.0) |
| What goes into CRM: name and mobile number, company and note if added. | 10-integrations, "Create a Frappe CRM lead…", How it works 2 and 4 |
| Messages and files are not copied; after the lead is made, CRM changes only when someone on the team changes it, in CRM or on NaradWa's CRM screen. | 10-integrations, "Create a Frappe CRM lead…", How it works 4; `naradwa/integrations/lite_crm.py` (0.14.0): `update_lead`, `update_deal`, `set_next`, `add_note`, `make_deal`, each run by a person |
| If CRM already has the number, the form says so; an agent with CRM access links the existing lead or deal. | 10-integrations, "Create a Frappe CRM lead…", How it works 3 (an agent without CRM access is only told "Already in CRM") |
| Nothing is created by itself in CRM. | 10-integrations, "Create a Frappe CRM lead…", Why we built it |
| One message to the leads in one status, or the deals at one stage, when they are linked to a chat. | `naradwa/broadcasts/sources.py` `CRM_KINDS`, `_from_crm` (only records linked to a contact in NaradWa) |
| When the lead becomes a deal, the chat shows the deal and its status. | 10-integrations, "Create a Frappe CRM lead…", How it works 6; "Linked records on a chat", How it works 8 |
| ERPNext on: each chat is matched to its customer record. | 10-integrations, "ERPNext, and WhatsApp Alerts from any Frappe app", What it is 1 and How it works |
| Heading: what the customer owes sits beside the chat. | 07-contacts-and-people, "Contact panel in the inbox (chat details)", How it works 2: the Outstanding tile (amount, overdue amount) in the details panel beside the chat |
| Money that is overdue shows in red. | 07-contacts-and-people, "Contact panel in the inbox (chat details)", How it works 2 ("Only overdue money turns a tile's detail red") |
| One click opens the customer's card, with quotations, orders, deliveries, invoices and payments. | 07-contacts-and-people, "Contact panel in the inbox", How it works 2 (each tile opens the contact page with that card open); "Contact page (the contact hub)", What is collapsed 4 (Customer card: latest quotations, orders, deliveries, invoices and payments). Orders and invoices are one click away, not beside the chat. |
| Amounts show only to people ERPNext allows; others read Hidden. | 07-contacts-and-people, "Who sees money and email on the contact page"; 10-integrations, "Contact profile sources" |
| NaradWa never changes anything in ERPNext. | 10-integrations, "ERPNext, and WhatsApp Alerts…", How it works |
| WhatsApp alerts go out by themselves when something happens to a record; example invoice message. | 09-automation-and-bulk, "WhatsApp alerts from your records" (What it is; How it helps, example) |
| An admin sets up each alert and switches it on. | 09-automation-and-bulk, "WhatsApp alerts…" (Who can use it; Safety: master switch and per-alert switch, off when created) |
| Alerts work with any kind of record, not only ERPNext's. | 09-automation-and-bulk, "WhatsApp alerts…", What it is; 10-integrations, "ERPNext, and WhatsApp Alerts…" |
| Alerts are paced, and by default quiet at night; an admin can change the hours. | 09-automation-and-bulk, "WhatsApp alerts…", Safety and Settings (quiet hours 21:00 to 09:00 are the queue's default, editable) |
| Each app has its own switch, so you connect only the apps you use; every switch is off until an admin turns it on. | 10-integrations, "Connections (the on/off switches)", What it is; Why we built it; How it works 1 |
| Turning one off hides its buttons; links are kept. | 10-integrations, "Connections…", How it works 3 |
| Anyone who can see a chat can raise a ticket or a lead, with no login to Helpdesk or CRM. | 10-integrations, "The rule: create yes, browse no" |
| People whose role allows it open and update tickets, leads and deals inside NaradWa; opening an ERPNext record still needs an ERPNext login. | `naradwa/integrations/__init__.py` `require_lite` and the heading of `lite_helpdesk.py` (0.14.0); `naradwa/rights.py` rights `use_helpdesk` and `use_crm`. ERPNext: 10-integrations, "The rule: create yes, browse no" |
| The connections work when those apps run on the same site as NaradWa; if your ERPNext runs somewhere else, talk to us first. | `naradwa/integrations/__init__.py` `is_installed` ("isn't installed on this site"). No link to an app elsewhere is promised. |

The `RecordFlow` mock-up's own claims are its builder's (it shows a message becoming a ticket beside the customer record; 10-integrations, "Create a Helpdesk ticket…"; 07-contacts-and-people, "Contact page").

## Flows marked live but not tried in a browser

Chapter 10 marks two flows on this page as live, but neither was tried in a browser:

- **Create a Frappe CRM lead.** It is covered by automated tests only. CRM was not installed on the test site for the 2026-12-02 browser test (10-integrations, "Create a Frappe CRM lead from a chat", Status; and Open questions).
- **Ticket by emoji on a chat with no open ticket** (a new ticket is created). Only the "add to the open ticket" path was tried on 2026-12-02 (10-integrations, "Ticket by emoji", Lesser-known details; Open questions).

Both should be re-checked on a live site before go-live.
