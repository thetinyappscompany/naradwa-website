# Claims

Each page that makes a product claim has its own file here, `docs/claims/<page>.md`, with one row per claim (Claim, Chapter) naming the product chapter that proves it. Claims were first written to product version 0.10.3 and checked again against 0.16.0 on 2026-12-28.

## How the folder is used

- **One file per page.** The file is named after the page, for example `pricing.md` for `/pricing/` and `home.md` for `/`. It holds a table with two columns, Claim and Chapter, and one row per product claim the page makes.
- **The Chapter column** names the product-document file and section that proves the claim, for example `06-groups, "Shared groups"`. The product document is `docs/product/` in the NaradWa app repository. The product document does not cover 0.11.0 to 0.16.0, so a claim about something newer names the product file at origin/develop and the release instead. A claim with no proof in either place is not made.
- **Outside facts** (WhatsApp, Meta, Indian rules) are not product claims. They come only from `docs/facts-sheet.md`, and their row names its section instead, for example `facts-sheet.md §F`.
- **Shared text has one file.** The honest answers in `src/data/answers.ts` are printed on several pages, so their claims live once in `answers.md`. A page that prints them says so in its own file instead of copying the rows.
- **Released-only check.** Before go-live, any row whose proof is marked "since 0.10.1" or later in the product document, or names a release from 0.11.0 on, is removed from the site by hand if that version is not yet on the live product.
- **Nothing from chapter 01's "Not built yet" list** (public API and webhooks, AI helper and bot) is ever a claim. Insights and its export were on that list and were built in 0.15.0.

## Writing amounts: use "Rs", never the rupee sign

Write amounts as `Rs 45,000`, never with the rupee sign (U+20B9).

Switzer, the body font, has no glyph for the rupee sign (checked with `npm run check:glyphs`), so the sign would show in a different fallback font. The font licence does not allow adding the glyph. The never-say check (rule `rupee-sign` in `src/data/never-say.ts`) makes `npm run verify` fail if the sign appears on any page.
