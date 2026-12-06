# Claims: Privacy notice (`/privacy/`)

A draft for legal review. Product claims are written to version 0.10.3. Claims about this website point to the website's own code.

| Claim | Chapter |
|---|---|
| The website sets no cookies; the counting tool must set none. | Website: `src/lib/track.ts`, `src/site.config.ts` (`analytics.provider: 'none'`); design spec section 11 ("The tool sets no cookies") |
| Counts hold only the action, the page and the place; never a link address or anything typed. | Website: `src/lib/track.ts` (events `cta_whatsapp`, `cta_demo`, `demo_sent`, `switch_used`, `guide_read_75`) |
| The demo form asks for name, company, team size and a good time, stores nothing, and opens WhatsApp with the details typed in. | Website: `src/lib/demo.ts`, `src/lib/wa.ts`; design spec section 11 |
| Chat on WhatsApp opens WhatsApp with a short message naming the page. | Website: `src/lib/wa.ts` |
| Chats, contacts and team notes are kept in your company's own NaradWa, not on anyone's handset. | 02-how-it-works, "Where data is stored"; answers.md (`data`) |
| Your company decides who on the team sees what. | 08-team-roles-and-access, "How a person comes to see a chat"; answers.md (`access`) |
| India's data law: main duties apply from mid-May 2027 (18 months after the Rules were notified in November 2025). | facts-sheet.md §H (wording as the sheet's caveat asks) |
