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
  ['ink', 'bone'],
  ['ink', 'paper'],
  ['ink-2', 'bone'],
  ['ink-2', 'paper'],
  ['muted', 'bone'],
  ['muted', 'paper'],
  ['on-forest', 'forest'],
  ['saf', 'forest'],
  ['ink', 'saf'],
  ['ink-2', 'saf-soft'],
];

test.each(pairs)('--%s on --%s reaches 4.5:1 for body text', (fg, bg) => {
  expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
});

// A link's resting underline is drawn in one fixed colour, whatever the text colour around it,
// so it must stand apart from both light surfaces as a non-text mark (3:1).
test.each([
  ['link-underline', 'bone'],
  ['link-underline', 'paper'],
  ['link-underline-on-forest', 'forest'],
])('--%s on --%s reaches 3:1', (fg, bg) => {
  expect(ratio(fg, bg)).toBeGreaterThanOrEqual(3);
});
