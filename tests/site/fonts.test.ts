// The font licence (ITF Free Font License 2.0) forbids changing the files, so they ship whole.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

const DIST = fileURLToPath(new URL('../../dist', import.meta.url));
const SOURCE = fileURLToPath(new URL('../../src/assets/fonts', import.meta.url));

const sha = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full) : [full];
  });

const built = files(DIST);
const fontFiles = built.filter((f) => /\.(woff2?|ttf|otf|eot)$/i.test(f));
const sourceHashes = new Set(files(SOURCE).filter((f) => f.endsWith('.woff2')).map(sha));
const css = built
  .filter((f) => /\.(css|html)$/.test(f))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n');
const home = readFileSync(join(DIST, 'index.html'), 'utf8');

test('every served font file is byte for byte one of the licensed files', () => {
  expect(fontFiles.length).toBeGreaterThan(0);
  for (const f of fontFiles) {
    expect(f.endsWith('.woff2'), f).toBe(true);
    expect(sourceHashes.has(sha(f)), `${f} was changed on the way to dist/`).toBe(true);
  }
});
test('the site serves at most six font files', () => {
  expect(fontFiles.length).toBeLessThanOrEqual(6);
});
test('the home page preloads at most two fonts', () => {
  const preloads = home.match(/<link[^>]*rel="?preload"?[^>]*as="?font"?[^>]*>/g) ?? [];
  expect(preloads.length).toBeGreaterThan(0);
  expect(preloads.length).toBeLessThanOrEqual(2);
});
test('every @font-face swaps in its font rather than hiding the text', () => {
  const faces = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
  expect(faces.length).toBeGreaterThan(0);
  for (const f of faces) expect(f, f).toMatch(/font-display:\s*swap/);
});
