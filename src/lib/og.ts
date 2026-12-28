// Share pictures, drawn at build time with no browser: satori lays the card out as SVG and
// resvg turns it into a PNG. 1200 x 630: bone ground, the logo, the page title in Zodiak, a label.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as fontkit from 'fontkit';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const W = 1200;
const H = 630;
const PAD = 80;
// The same values as --bone, --forest, --ink-2 and --saf in src/styles/tokens.css, which satori cannot read.
const BONE = '#eef0e7';
const FOREST = '#023a24';
const INK_2 = '#36514a';
const SAFFRON = '#e9861a';
export const OG_LABEL = 'Shared WhatsApp inbox for teams';

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p));
const zodiak = read('src/assets/og-fonts/Zodiak-Extrabold.otf');
const switzer = read('src/assets/og-fonts/Switzer-Medium.otf');
const measure = fontkit.create(zodiak) as unknown as {
  unitsPerEm: number;
  layout(s: string): { advanceWidth: number };
};
const logoSvg = readFileSync(join(root, 'src/assets/logo.svg'), 'utf8');
if (!logoSvg.includes('currentColor')) throw new Error('src/assets/logo.svg no longer contains "currentColor"; the share card cannot colour it');
const logoUri = `data:image/svg+xml;base64,${Buffer.from(logoSvg.replace('currentColor', FOREST)).toString('base64')}`;

const wordWidth = (s: string, size: number) => (measure.layout(s).advanceWidth / measure.unitsPerEm) * size;

/** Greedy line breaking on spaces, the way satori breaks. */
function lines(title: string, size: number, width: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of title.split(/\s+/)) {
    const next = line ? `${line} ${w}` : w;
    if (line && wordWidth(next, size) > width) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** The biggest title size where the title takes at most 3 lines and no single word overflows. */
function fit(title: string): number {
  const width = (W - 2 * PAD) * 0.97; // a little slack: satori's own widths differ slightly from the font's
  for (const size of [96, 88, 80, 72, 64, 56, 48]) {
    const l = lines(title, size, width);
    if (l.length <= (size >= 80 ? 2 : 3) && l.every((x) => wordWidth(x, size) <= width)) return size;
  }
  throw new Error(`Share picture title does not fit the card: "${title}"`);
}

export async function ogCard(title: string): Promise<Uint8Array> {
  const size = fit(title);
  const tree = {
    type: 'div',
    props: {
      style: {
        width: W, height: H, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: PAD, background: BONE, boxSizing: 'border-box',
      },
      children: [
        {
          type: 'div',
          props: {
            style: { display: 'flex', alignItems: 'center' },
            children: [
              { type: 'img', props: { src: logoUri, width: 72, height: 72 } },
              {
                type: 'div',
                props: {
                  style: { marginLeft: 20, fontFamily: 'Zodiak', fontSize: 44, color: FOREST },
                  children: 'NaradWa',
                },
              },
            ],
          },
        },
        {
          type: 'div',
          props: {
            style: { fontFamily: 'Zodiak', fontSize: size, lineHeight: 1.08, color: FOREST, display: 'flex', width: W - 2 * PAD },
            children: title,
          },
        },
        {
          type: 'div',
          props: {
            style: { display: 'flex', alignItems: 'center' },
            children: [
              { type: 'div', props: { style: { width: 56, height: 8, background: SAFFRON, borderRadius: 4 } } },
              {
                type: 'div',
                props: { style: { marginLeft: 20, fontFamily: 'Switzer', fontSize: 32, color: INK_2 }, children: OG_LABEL },
              },
            ],
          },
        },
      ],
    },
  };
  const svg = await satori(tree as any, {
    width: W,
    height: H,
    fonts: [
      { name: 'Zodiak', data: zodiak, weight: 800, style: 'normal' },
      { name: 'Switzer', data: switzer, weight: 500, style: 'normal' },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
}
