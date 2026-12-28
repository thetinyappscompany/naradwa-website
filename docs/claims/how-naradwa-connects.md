# Claims: How NaradWa connects (`/how-naradwa-connects/`)

The page prints five shared honest answers word for word through `QA`: `official`, `phone-on`, `outage`, `data`, `access`. Their claims are listed once, in `answers.md`.

Product claims are written to version 0.10.3. Outside facts name their section of `docs/facts-sheet.md`.

| Claim | Chapter |
|---|---|
| Short answer: NaradWa links the number the way WhatsApp Web does, by scanning a QR code with the phone that owns the number. | 03-numbers-and-connection, "Link a number by QR code"; 18-marketing-and-sales-messages, "Honest answers" |
| Short answer and text: NaradWa is not the official WhatsApp Business API. | 18-marketing-and-sales-messages, "What we must never say" and "Honest answers"; 02-how-it-works, "When NaradWa cannot work" |
| On the official route, businesses pay for each message delivered, by type of message, since 1 July 2025. | facts-sheet.md §E |
| The official route's group feature covers only small invite-only groups of up to 8 people that the business creates; as of December 2026 it cannot be added into existing customer groups. | facts-sheet.md §F (the sheet's suggested wording) |
| WhatsApp can restrict any number that sends bulk or automated messages, with any tool. | facts-sheet.md §D; 18-marketing-and-sales-messages, "Honest answers" |
| NaradWa is for conversations with people who wrote to you or asked to hear from you. It is not for cold bulk messaging. | A statement of what the product is meant for, the same on every page (ruling I3 of the final review, 2026-12-28; founder and lawyer to confirm). Rests on 18-marketing-and-sales-messages, "Honest answers" (`restricted`). NaradWa does not check who is on a list, and no page says it does. |
| One message sent to many customers or groups waits in the same queue, with the same kind of gap. | `naradwa/broadcasts/feeder.py` at origin/develop (0.16.0): every row goes "through `autosend.queue`, so pacing, the daily limit, quiet hours and the pause switch all apply" |
| WhatsApp's help page says bans may come from machine-learning classifiers, and that receiving many messages at once will not result in an account ban. | facts-sheet.md §D (caveats) |
| NaradWa is an unofficial connection; its linking screen says so and warns that bulk sending can get a number restricted. | 01-product-overview, "Design principles" (8) |
| Quote: "Our products are not intended for bulk or automated messaging." | facts-sheet.md §D (supporting words 1; the sheet asks for the wording to be re-read on the live page) |
| The daily limit, quiet hours and the pause switch never hold back the team's own replies. | 09-automation-and-bulk, "The automatic send queue" (daily limit: "A person's own replies are never limited by this"; quiet hours: automatic messages wait; pause: "your own replies still go out"). The short gap between any two messages does apply to people's replies, so the sentence names only these three. |
| Paced: automatic messages wait their turn in one queue, with a gap between each message from the same number. | 09-automation-and-bulk, "The automatic send queue" ("one queue per WhatsApp number"; Pacing: "a random gap after that number's last planned automatic message") |
| Limited per day: each number has a daily limit for automatic messages; when the day is full the rest wait for tomorrow. | 09-automation-and-bulk, "The automatic send queue" (Daily limit) |
| Quiet at night: quiet hours are on from the start; automatic messages in them wait for the morning, except a quick reply to someone who has just written. | 09-automation-and-bulk, "The automatic send queue" (Quiet hours: on by default; a rule's reply within 10 minutes of a fresh message passes); 01-product-overview, "Design principles" (1) |
| One switch pauses every automatic message; while it is on, a bar on the screen tells the team that sending is paused. | 09-automation-and-bulk, "The pause switch" ("One switch pauses every automatic message on the site. Everyone sees a yellow bar saying so") |
| New numbers start slowly: few automatic messages a day at first, growing a little each day. | 03-numbers-and-connection, "Warm-up"; 09-automation-and-bulk, "Warm-up for new numbers" |
| A restriction is caught: NaradWa flags the number, stops its automatic messages and warns the team. | 09-automation-and-bulk, "Sending and retries" (restricted answer); 02-how-it-works, "What the product does to lower the risk" (restriction handling) |
| Habits: a dedicated business number; chat normally for the first week or two on a new number; nothing sent to a cold list. The heading and hero lede say they lower the risk; nothing on the page says they protect a number (ruling R44). | 18-marketing-and-sales-messages, "Honest answers" (the `restricted` answer: "a dedicated business number", "the first week or two"); 02-how-it-works, linking-screen advice |
| India's telecom department has told messaging apps to tie accounts to the SIM in the phone, with a compliance date reported as 31 December 2026. | facts-sheet.md §G (printed word for word as the sheet allows) |
| News stories differ on what this means for linked devices. | facts-sheet.md §G (caveats: sources disagree on the web logout) |
