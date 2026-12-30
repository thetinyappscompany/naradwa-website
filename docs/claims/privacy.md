# Claims: Privacy notice (`/privacy/`)

A draft for legal review. Product claims are written to version 0.10.3, except a row that names a later release: that row was checked against the product code at 0.16.0 on 2026-12-28. Claims about this website point to the website's own code. Rows marked `lawyer to confirm` are commitments of ours with no other source: the lawyer confirms or changes each before go-live.

The page's own unset details (counting tool, web host) live in `legal` in `src/site.config.ts`, so `npm run golive` lists them. The `Draft for legal review` box shows until `legalReviewed` there is true, whether or not the blanks are filled.

| Claim | Chapter |
|---|---|
| The website sets no cookies; Clarity is told to use none, and does not join visits together. | Website: `src/scripts/clarity.ts` (`consentv2`, both denied). Microsoft, "Cookie Consent API - ConsentV2" (learn.microsoft.com, seen 2026-12-30): with consent denied, no first-party or third-party cookies, and a unique ID per page view. |
| What Clarity records: pages, taps, scrolling, mouse movement, device and browser; it can be played back. | Microsoft, "Clarity data" and "FAQ" (learn.microsoft.com, seen 2026-12-30) |
| What you type in the demo form is hidden from Clarity. | Microsoft, "Masking" (seen 2026-12-30): input fields are masked in every mode. Website: `data-clarity-mask` on the form in `DemoForm.astro`. |
| Our own counts pass on the action's name only. | Website: `src/lib/track.ts`, `src/scripts/clarity.ts`; `tests/unit/clarity.test.ts` |
| Recordings are kept 30 days, some up to 9 months. | Microsoft, "FAQ" (seen 2026-12-30): favourites and a random sample are kept up to 9 months |
| The web host, Vercel, receives the IP address and a rough location worked out from it. | Vercel, "Privacy Notice" (vercel.com, seen 2026-12-30), "Website Information" |
| Write to the company email with a complaint about your data. | Founder, 2026-12-30: no specific person. lawyer to confirm |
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
