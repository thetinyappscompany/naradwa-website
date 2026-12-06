// Checks every font file the site ships or draws with has the punctuation the copy uses.
// Fails (exit 1) if a required glyph is missing; only reports the rupee sign, which Switzer
// lacks, so the copy writes "Rs" instead (docs/claims/README.md, rule `rupee-sign`).
// Run: npm run check:glyphs
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIRS = ['src/assets/fonts', 'src/assets/og-fonts'];
const REQUIRED = ["'", '"', '‘', '’', '“', '”', '·'];
const RUPEE = '₹';

const hex = (ch) => `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;
const files = DIRS.flatMap((dir) =>
  readdirSync(join(ROOT, dir))
    .filter((name) => /\.(woff2?|otf|ttf)$/i.test(name))
    .map((name) => join(dir, name)),
);

let failed = false;
for (const file of files) {
  const font = fontkit.openSync(join(ROOT, file));
  const has = (ch) => font.hasGlyphForCodePoint(ch.codePointAt(0));
  const missing = REQUIRED.filter((ch) => !has(ch));
  const rupee = has(RUPEE) ? 'has ₹' : 'no ₹ (write "Rs")';
  if (missing.length) {
    failed = true;
    console.error(`FAIL ${file}: missing ${missing.map((ch) => `${ch} ${hex(ch)}`).join(', ')}`);
  } else {
    console.log(`ok   ${file}: ${rupee}`);
  }
}

if (files.length === 0) {
  console.error('FAIL no font files found');
  failed = true;
}
process.exit(failed ? 1 : 0);
