import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, expect, test } from 'vitest';
import { expectPage } from '../site/expect-page';

// A tiny built site: one page shaped the way a page task promises.
const dir = mkdtempSync(join(tmpdir(), 'nw-expect-page-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

mkdirSync(join(dir, 'guides', 'g'), { recursive: true });
writeFileSync(
  join(dir, 'guides', 'g', 'index.html'),
  `<!doctype html><html><head><title>G</title></head><body>
    <section data-section="hero"><a href="/contact/#demo">Book a demo</a></section>
    <section data-section="answer"><time data-last-reviewed datetime="2026-12-06">6 December 2026</time></section>
    <section data-section="closing"><ul data-sources><li><a href="https://a.example/">A</a></li><li><a href="https://b.example/">B</a></li></ul></section>
  </body></html>`,
);

const PATH = '/guides/g/';
const good = { sections: ['hero', 'answer', 'closing'], mustLink: ['/contact/#demo'], lastReviewed: true, sourcesMin: 2 };

test('passes for a page with the promised shape', () => {
  expect(() => expectPage(PATH, good, dir)).not.toThrow();
});
test('fails for a missing page', () => {
  expect(() => expectPage('/nope/', good, dir)).toThrow(/no built page at \/nope\//);
});
test('fails for sections in the wrong order', () => {
  expect(() => expectPage(PATH, { ...good, sections: ['answer', 'hero', 'closing'] }, dir)).toThrow(/data-section/);
});
test('fails for a missing section', () => {
  expect(() => expectPage(PATH, { ...good, sections: ['hero', 'answer', 'closing', 'faq'] }, dir)).toThrow(/data-section/);
});
test('fails for an extra section', () => {
  expect(() => expectPage(PATH, { ...good, sections: ['hero', 'closing'] }, dir)).toThrow(/data-section/);
});
test('fails for a missing mustLink href', () => {
  expect(() => expectPage(PATH, { ...good, mustLink: ['/pricing/'] }, dir)).toThrow(/a link to \/pricing\//);
});
test('fails for a missing last-reviewed date when asked', () => {
  const bare = join(dir, 'bare');
  mkdirSync(bare, { recursive: true });
  writeFileSync(join(bare, 'index.html'), '<html><body><section data-section="hero"></section></body></html>');
  expect(() => expectPage('/bare/', { sections: ['hero'] }, dir)).not.toThrow();
  expect(() => expectPage('/bare/', { sections: ['hero'], lastReviewed: true }, dir)).toThrow(/data-last-reviewed/);
});
test('fails for too few links inside [data-sources]', () => {
  expect(() => expectPage(PATH, { ...good, sourcesMin: 3 }, dir)).toThrow(/data-sources/);
});
