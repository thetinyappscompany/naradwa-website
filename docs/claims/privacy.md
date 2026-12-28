# Claims: Privacy notice (`/privacy/`)

A draft for legal review. Product claims are written to version 0.10.3, except a row that names a later release: that row was checked against the product code at 0.16.0 on 2026-12-28. Claims about this website point to the website's own code. Rows marked `lawyer to confirm` are commitments of ours with no other source: the lawyer confirms or changes each before go-live.

The page's own unset details (counting tool, web host, grievance officer) live in `legal` in `src/site.config.ts`, so `npm run golive` lists them. The `Draft for legal review` box shows until `legalReviewed` there is true, whether or not the blanks are filled.

| Claim | Chapter |
|---|---|
| The website sets no cookies; the counting tool must set none. | Website: `src/lib/track.ts`, `src/site.config.ts` (`analytics.provider: 'none'`); design spec section 11 ("The tool sets no cookies") |
| Counts hold only the action, the page and the place; never a link address or anything typed. | Website: `src/lib/track.ts` (events `cta_whatsapp`, `cta_demo`, `demo_sent`, `switch_used`, `guide_read_75`) |
| The demo form asks for name, company, team size and a good time, stores nothing, and opens WhatsApp with the details typed in. | Website: `src/lib/demo.ts`, `src/lib/wa.ts`; design spec section 11 |
| Chat on WhatsApp opens WhatsApp with a short message naming the page. | Website: `src/lib/wa.ts` |
| Chats, contacts and team notes are kept in your company's own NaradWa, not on anyone's handset. | 02-how-it-works, "Where data is stored"; answers.md (`data`) |
| Your company decides who on the team sees what. | 08-team-roles-and-access, "How a person comes to see a chat"; answers.md (`access`) |
| An admin at your company can hide a chat, which keeps its messages, or erase a hidden chat for good. | `naradwa/hiding.py`, `naradwa/api/hidden.py` at origin/develop (0.11.0) |
| India's data law: main duties apply from mid-May 2027 (18 months after the Rules were notified in November 2025). | facts-sheet.md §H (wording as the sheet's caveat asks). The page links the secondary source we read, CorpBridge; the official page could not be opened. |
| We use what you send on WhatsApp to reply, to arrange a demo and to follow up on your enquiry. | lawyer to confirm |
| How we handle product data for a customer is set out in a separate agreement between that customer and us. | lawyer to confirm (design spec section 6: subscription terms are a separate document, not part of this build) |
| You can ask us what we hold about you, and ask us to correct it or delete it. | lawyer to confirm |
| When what we collect changes, we will change this notice and its date. | lawyer to confirm |
| The website has no login and no account to sign up for. | Fact about this website. Checked by `tests/site/pages/legal.test.ts`, "no built page posts a form to us or asks for a password" (no form with an action or a post method, and no password field, on any built page). |
