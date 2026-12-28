# Claims: shared answers (`src/data/answers.ts`)

These answers are printed word for word on several pages (home, `/how-naradwa-connects/`, the industry pages), so their claims are listed once, here. A page that prints them points to this file instead of repeating the rows.

Source of every answer: chapter 18, "Honest answers to hard questions". The Chapter column names the file and section that proves the claim. A row that rests on an outside fact names the section of `docs/facts-sheet.md` instead.

| Claim | Chapter |
|---|---|
| `official`: NaradWa is not the official WhatsApp API; it links the number the way WhatsApp Web does. | 18-marketing-and-sales-messages, "Honest answers"; 02-how-it-works, "When NaradWa cannot work" (Things the engine cannot do) |
| `official`: You keep your number, your groups and your chats. | 18-marketing-and-sales-messages, "Honest answers"; 03-numbers-and-connection, "Link a number by QR code" |
| `official`: WhatsApp charges no per-message fee on this route. | 18-marketing-and-sales-messages, "Honest answers"; facts-sheet.md §E (per-message charges belong to the official route) |
| `official`: You do not get approved message templates. | 02-how-it-works, "When NaradWa cannot work" (Things the engine cannot do) |
| `restricted`: WhatsApp can restrict any number that sends bulk or automated messages, with any tool. | facts-sheet.md §D |
| `restricted`: Automatic messages are paced, limited per day, quiet at night, and can be paused with one switch. | 02-how-it-works, "What the product does to lower the risk"; 09-automation-and-bulk, "The automatic send queue (one door, pacing, limits, pause)" |
| `restricted`: Use a dedicated business number and chat normally for the first week or two on a new number. | 18-marketing-and-sales-messages, "Honest answers"; 02-how-it-works, "What the product does to lower the risk" (linking-screen advice) |
| `phone-on`: The phone that owns the number must stay switched on and open WhatsApp from time to time. | 18-marketing-and-sales-messages, "Honest answers"; 02-how-it-works, "When NaradWa cannot work" (Things outside NaradWa's control) |
| `data`: In your company's own NaradWa, not on anyone's handset. Your customer history belongs to the company. | 02-how-it-works, "Where data is stored"; 18-marketing-and-sales-messages, "Messages by audience" |
| `access`: Each person sees only what you allow; sales sees sales, support sees support, the owner sees everything. | 18-marketing-and-sales-messages, "Feature → benefit lines" (Roles and access); 08-team-roles-and-access, "How a person comes to see a chat" |
| `access`: Assigning a chat to someone, or bringing them into it, lets them see that chat. | 08-team-roles-and-access, "How a person comes to see a chat"; 01-product-overview, "Design principles" (3) |
| `needs-erp`: NaradWa works alone; Helpdesk, CRM and ERPNext connect when those apps run on the same set-up as NaradWa; talk to us first if any of them runs somewhere else. | 01-product-overview, "Design principles" (6); `naradwa/integrations/__init__.py` `is_installed` at origin/develop (0.16.0): a switch works only for an app installed on this site. No link to an app elsewhere is promised. |
| `groups`: Works with groups, including groups several of your numbers are in; such a group is one chat and you choose which number replies. | 06-groups, "Shared groups: one chat, "+N" and "Reply as"" |
| `outage`: After a short outage, messages that waited at WhatsApp come in when the connection returns. | 02-how-it-works, "When NaradWa cannot work" (Things on the server: Connector down). "Short": after a long site outage a catch-up can fail and wait for an admin's Try again (`naradwa/catchup.py` at origin/develop, 0.16.0), so nothing is promised for a long one. |
| `outage`: If the phone that owns the number stays unused for about two weeks, WhatsApp logs the link out; then the QR code is scanned again. | facts-sheet.md §C; 02-how-it-works, "When NaradWa cannot work" (The phone is offline for a long time) |
| `numbers-users`: No limit on numbers or team members is built into NaradWa. | 18-marketing-and-sales-messages, "Honest answers" |
