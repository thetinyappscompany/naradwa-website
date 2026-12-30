// Makes the three icon files in public/ from src/assets/logo.svg. Run: node scripts/make-icons.mjs
// favicon.svg: the logo in forest green. apple-touch-icon.png: 180 px, on an opaque white ground.
// favicon.ico: a PNG-in-ICO container (16, 32 and 48 px), written by hand: no extra tool.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const FOREST = '#023a24';
const PAGE = '#ffffff';
const logo = readFileSync('src/assets/logo.svg', 'utf8');
if (!logo.includes('fill="currentColor"')) throw new Error('src/assets/logo.svg no longer has fill="currentColor"; the icons cannot be coloured');
const forest = logo
  .replace('fill="currentColor"', `fill="${FOREST}"`)
  .replace(' aria-hidden="true" focusable="false"', '');
mkdirSync('public', { recursive: true });
writeFileSync('public/favicon.svg', forest.trim() + '\n');

const png = (svg, size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();

// Apple touch icon: iOS paints transparent pixels black, so the ground is solid white.
const inner = forest.replace(/^<svg /, '<svg x="22" y="22" width="136" height="136" ');
writeFileSync(
  'public/apple-touch-icon.png',
  png(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180"><rect width="180" height="180" fill="${PAGE}"/>${inner}</svg>`, 180),
);

const sizes = [16, 32, 48];
const images = sizes.map((s) => png(forest, s));
const head = Buffer.alloc(6);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4); // colour planes
  e.writeUInt16LE(32, 6); // bits per pixel
  e.writeUInt32LE(images[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += images[i].length;
  return e;
});
writeFileSync('public/favicon.ico', Buffer.concat([head, ...dir, ...images]));
console.log('icons written to public/');
