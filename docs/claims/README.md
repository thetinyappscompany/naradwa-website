# Claims

Each page that makes a product claim has its own file here, `docs/claims/<page>.md`, with one row per claim (Claim, Chapter) naming the product chapter that proves it. Claims are written to product version 0.10.3.

## Writing amounts: use "Rs", never the rupee sign

Write amounts as `Rs 45,000`, never with the rupee sign (U+20B9).

Switzer, the body font, has no glyph for the rupee sign (checked with `npm run check:glyphs`), so the sign would show in a different fallback font. The font licence does not allow adding the glyph. The never-say check (rule `rupee-sign` in `src/data/never-say.ts`) makes `npm run verify` fail if the sign appears on any page.
