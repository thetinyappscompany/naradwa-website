# Claims: Integrations (`/integrations/`)

First written to product version 0.10.3 and checked again against 0.16.0 on 2026-12-28. Rows that changed name the product file at origin/develop (0d2782d9) and the release that proves them; the other rows still name the 0.10.3 chapter. Chapter names a file in `docs/product/` of the NaradWa app repository and its section. Nothing on the page is marked "since 0.10.1" or later in the product document.

Claims made in words on the page:

| Claim | Chapter |
|---|---|
| (meta description) Without retyping the customer's details. | 10-integrations, "In one line" |
| Every chat is matched by phone number to Frappe Helpdesk tickets, Frappe CRM leads and deals, and ERPNext customers. | 10-integrations, "Linked records on a chat" (What it is; How it works 2); 07-contacts-and-people, "Matching to other apps" |
| A ticket is made from a message's menu or the chat header; the subject fills in from the first line. | 10-integrations, "Create a Helpdesk ticket from a chat or a message", What it is; How it works 1 and 2 |
| Team, assignee and due date are picked in the ticket form. | 10-integrations, "Create a Helpdesk ticket…", How it works 2 |
| The ticket holds the message, its photo or document, and a link back to the chat. | 10-integrations, "Create a Helpdesk ticket…", What it is; How it works 3 |
| In a one-to-one chat the customer can get WhatsApp messages: the ticket number, a line when it is resolved, and a question for a rating from 1 to 5; an admin can switch each one off. | `naradwa/integrations/ticket_messages.py` (0.14.0): three messages, one-to-one chats only, never a hidden chat. On by default on a new site, off where Helpdesk was already on (`naradwa/patches/v14/ticket_messages.py`), so the page says "can". |
| The specialists work a ticket in Helpdesk or in NaradWa, on the same ticket. | `naradwa/integrations/lite_helpdesk.py` (0.14.0) |
| Create lead in the chat; the lead is under the agent's name, in CRM or in NaradWa. | 10-integrations, "Create a Frappe CRM lead from a chat", How it works 4; `naradwa/integrations/lite_crm.py` (0.14.0) |
| If CRM already has the number, the form says so; an agent with CRM access links the existing lead or deal. | 10-integrations, "Create a Frappe CRM lead…", How it works 3 (an agent without CRM access is only told "Already in CRM") |
| Nothing is created by itself in CRM. | 10-integrations, "Create a Frappe CRM lead…", Why we built it |
| When the lead becomes a deal, the chat shows the deal and its status. | 10-integrations, "Create a Frappe CRM lead…", How it works 6; "Linked records on a chat", How it works 8 |
| ERPNext on: each chat is matched to its customer record. | 10-integrations, "ERPNext, and WhatsApp Alerts from any Frappe app", What it is 1 and How it works |
| Heading: what the customer owes sits beside the chat. | 07-contacts-and-people, "Contact panel in the inbox (chat details)", How it works 2: the Outstanding tile (amount, overdue amount) in the details panel beside the chat |
| One click opens the customer's card, with orders, deliveries, invoices and payments. | 07-contacts-and-people, "Contact panel in the inbox", How it works 2 (each tile opens the contact page with that card open); "Contact page (the contact hub)", What is collapsed 4 (Customer card: latest quotations, orders, deliveries, invoices and payments). Orders and invoices are one click away, not beside the chat. |
| Amounts show only to people ERPNext allows; others read Hidden. | 07-contacts-and-people, "Who sees money and email on the contact page"; 10-integrations, "Contact profile sources" |
| NaradWa never changes anything in ERPNext. | 10-integrations, "ERPNext, and WhatsApp Alerts…", How it works |
| WhatsApp alerts go out by themselves when something happens to a record; example invoice message. | 09-automation-and-bulk, "WhatsApp alerts from your records" (What it is; How it helps, example) |
| An admin sets up each alert and switches it on. | 09-automation-and-bulk, "WhatsApp alerts…" (Who can use it; Safety: master switch and per-alert switch, off when created) |
| Alerts are paced, and by default quiet at night; an admin can change the hours. | 09-automation-and-bulk, "WhatsApp alerts…", Safety and Settings (quiet hours 21:00 to 09:00 are the queue's default, editable) |
| Each app has its own switch, so you connect only the apps you use; every switch is off until an admin turns it on. | 10-integrations, "Connections (the on/off switches)", What it is; Why we built it; How it works 1 |
| Anyone who can see a chat can raise a ticket or a lead. | 10-integrations, "The rule: create yes, browse no" |
| Each person's role decides who may look inside tickets, leads and deals. | `naradwa/integrations/__init__.py` `require_lite` and the heading of `lite_helpdesk.py` (0.14.0); `naradwa/rights.py` rights `use_helpdesk` and `use_crm`. |
| Helpdesk, CRM and ERPNext connect when those apps run on the same set-up as NaradWa; talk to us first if any of them runs somewhere else. | `naradwa/integrations/__init__.py` `is_installed` ("isn't installed on this site"). No link to an app elsewhere is promised. |

The `RecordFlow` mock-up's own claims are its builder's (it shows a message becoming a ticket beside the customer record; 10-integrations, "Create a Helpdesk ticket…"; 07-contacts-and-people, "Contact page").

## Marked live but not tried in a browser

Chapter 10 marks this flow as live, but it was not tried in a browser:

- **Create a Frappe CRM lead.** It is covered by automated tests only. CRM was not installed on the test site for the 2026-12-02 browser test (10-integrations, "Create a Frappe CRM lead from a chat", Status; and Open questions).

It should be re-checked on a live site before go-live.
