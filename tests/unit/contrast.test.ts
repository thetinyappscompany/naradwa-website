import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// Reads the colour tokens straight from tokens.css, so a changed value is checked at once.
const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

function hex(name: string): string {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})\\b`, 'i'));
  if (!m) throw new Error(`No hex value for --${name} in tokens.css`);
  return m[1];
}

function luminance(h: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(fg: string, bg: string): number {
  const [a, b] = [luminance(hex(fg)), luminance(hex(bg))].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

const pairs: [string, string][] = [
  ['ink', 'page'],
  ['ink', 'soft'],
  ['ink-2', 'page'],
  ['ink-2', 'soft'],
  ['muted', 'page'],
  ['muted', 'soft'],
  ['on-forest', 'forest'],
  ['on-forest-2', 'forest'],
  ['mint', 'forest'],
  ['ink', 'note'],
  ['pain-ink', 'pain-soft'],
  ['ink', 'pain-soft'],
  ['fix-ink', 'fix-soft'],
  ['ink', 'fix-soft'],
  // White text on the button, on its hover and on the red bubble.
  ['page', 'green'],
  ['page', 'green-deep'],
  ['page', 'pain'],
];

test.each(pairs)('--%s on --%s reaches 4.5:1 for body text', (fg, bg) => {
  expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
});

// A link's resting underline is drawn in one fixed colour, whatever the text colour around it,
// so it must stand apart from both light surfaces as a non-text mark (3:1).
test.each([
  ['link-underline', 'page'],
  ['link-underline', 'soft'],
  ['link-underline-on-forest', 'forest'],
])('--%s on --%s reaches 3:1', (fg, bg) => {
  expect(ratio(fg, bg)).toBeGreaterThanOrEqual(3);
});

// ---------- Page kit (task 11b): every text-on-surface pair its parts add ----------

/** A token mixed with another at `p` per cent, as CSS color-mix(in srgb, a p%, b) draws it. */
function mix(a: string, b: string, p: number): string {
  const [x, y] = [hex(a), hex(b)];
  const ch = (i: number) => {
    const v = Math.round((parseInt(x.slice(i, i + 2), 16) * p + parseInt(y.slice(i, i + 2), 16) * (100 - p)) / 100);
    return v.toString(16).padStart(2, '0');
  };
  return `#${ch(1)}${ch(3)}${ch(5)}`;
}

function ratioHex(fg: string, bg: string): number {
  const lum = (h: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [lum(fg), lum(bg)].sort((m, n) => n - m);
  return (a + 0.05) / (b + 0.05);
}

// Steps' numerals and the checks (green).
test.each([
  ['green', 'page'],
  ['green', 'soft'],
] as [string, string][])('kit: --%s on --%s reaches 4.5:1', (fg, bg) => {
  expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
});

// Softened light text on forest: step text, Note, Prose and Reviewed use 80%.
test.each([80])('kit: --on-forest mixed %i%% into --forest reaches 4.5:1 on --forest', (p) => {
  expect(ratioHex(mix('on-forest', 'forest', p), hex('forest'))).toBeGreaterThanOrEqual(4.5);
});

// A link's resting underline inside a yellow note.
test('kit: --link-underline on --note reaches 3:1', () => {
  expect(ratioHex(hex('link-underline'), hex('note'))).toBeGreaterThanOrEqual(3);
});
