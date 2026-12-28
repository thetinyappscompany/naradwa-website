import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { GUIDES } from '../../src/data/nav';
import { loadPages } from './dist';
import { expectPage } from './expect-page';

// Every guide is one Markdown file in src/content/guides/ and one entry in GUIDES (src/data/nav.ts).
const DIR = fileURLToPath(new URL('../../src/content/guides/', import.meta.url));
const ids = readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''));
const paths = ids.map((id) => `/guides/${id}/`);
const pages = loadPages();
const pageAt = (path: string) => pages.find((p) => p.path === path)!;
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

test('there are guides to check', () => {
  expect(ids.length).toBeGreaterThanOrEqual(3);
});

test('every guide file has an item in GUIDES, and every item has a file', () => {
  expect(GUIDES.map((g) => g.path).sort()).toEqual([...paths].sort());
});

test('/guides/ links to every guide', () => {
  const index = pageAt('/guides/');
  expect(index, 'no built page at /guides/').toBeDefined();
  const hrefs = new Set(index.root.querySelectorAll('main a[href]').map((a) => a.getAttribute('href')));
  expect(paths.filter((p) => !hrefs.has(p))).toEqual([]);
});

describe.each(paths)('%s', (path) => {
  test('has the guide shape', () => {
    expectPage(path, { sections: ['guide', 'closing'], lastReviewed: true, sourcesMin: 2 });
  });

  test('the h1 is a question', () => {
    expect(squash(pageAt(path).root.querySelector('h1')!.text)).toMatch(/\?$/);
  });

  test('the answer under the h1 is at most two sentences and 60 words', () => {
    const el = pageAt(path).root.querySelector('[data-section="guide"] [data-answer]');
    expect(el, '[data-answer]').not.toBeNull();
    const text = squash(el!.text);
    const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
    expect(sentences.length).toBeLessThanOrEqual(2);
    expect(text.split(' ').length).toBeLessThanOrEqual(60);
  });

  test('the answer is the element directly under the h1', () => {
    const h1 = pageAt(path).root.querySelector('h1')!;
    expect(h1.nextElementSibling?.hasAttribute('data-answer'), 'h1 + [data-answer]').toBe(true);
  });

  test('the body has a table', () => {
    expect(pageAt(path).root.querySelector('[data-section="guide"] table')).not.toBeNull();
  });

  test('has a heading "Where NaradWa fits"', () => {
    const heads = pageAt(path)
      .root.querySelectorAll('[data-section="guide"] :is(h2, h3)')
      .map((h) => squash(h.text));
    expect(heads).toContain('Where NaradWa fits');
  });

  test('the author line links to /about/', () => {
    expect(pageAt(path).root.querySelector('[data-section="guide"] [data-author] a[href="/about/"]')).not.toBeNull();
  });

  test('carries a JSON-LD Article that parses', () => {
    const blocks = pageAt(path)
      .root.querySelectorAll('script[type="application/ld+json"]')
      .map((s) => JSON.parse(s.text) as Record<string, unknown>);
    const article = blocks.find((b) => b['@type'] === 'Article');
    expect(article, 'an Article block').toBeDefined();
    expect(article!.headline).toBeTruthy();
    expect(article!.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(article!.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(String(article!.datePublished) <= String(article!.dateModified)).toBe(true);
    expect(JSON.stringify(article)).not.toContain('TODO:');
  });

  test('carries the read-depth marker', () => {
    expect(pageAt(path).root.querySelectorAll('[data-read-mark]')).toHaveLength(1);
  });
});

test('guide 3 keeps the date on its groups facts and claims no route "made for" anything', () => {
  const g3 = pageAt('/guides/whatsapp-app-vs-api-vs-shared-inbox/');
  const text = squash(g3.root.querySelector('[data-section="guide"]')!.text);
  expect(text).toMatch(/as of December 2026/i);
  expect(text).not.toContain('the route made for that');
  expect(text).not.toContain('API groups are new');
});

test('guide 3 carries the full risk line, and "bulk" only there', () => {
  const g3 = pageAt('/guides/whatsapp-app-vs-api-vs-shared-inbox/');
  const text = squash(g3.root.querySelector('[data-section="guide"]')!.text);
  const line = 'WhatsApp can restrict any number that sends bulk or automated messages, with any tool.';
  expect(text).toContain(line);
  expect(text.replace(line, '')).not.toMatch(/\bbulk\b/i);
});

const guideText = (path: string) => squash(pageAt(path).root.querySelector('[data-section="guide"]')!.text);

test('guide 6 carries the risk line and the honest-page link, and no inferred reassurance', () => {
  const path = '/guides/why-whatsapp-restricts-numbers/';
  const text = guideText(path);
  expect(text).toContain('WhatsApp can restrict any number that sends bulk or automated messages, with any tool.');
  const links = pageAt(path)
    .root.querySelectorAll('[data-section="guide"] .guide-body a[href]')
    .map((a) => a.getAttribute('href'));
  expect(links).toContain('/how-naradwa-connects/');
  expect(text).not.toContain('not the problem WhatsApp describes');
  // What is attributed to WhatsApp's help page keeps the source's word.
  expect(text).toContain('bans may come from');
});

test('guide 5 puts no research phrase in owners\' mouths', () => {
  expect(guideText('/guides/employee-leaves-whatsapp-chats/')).not.toContain('Owners put it');
});

test('guide 4 makes no market claim about firms', () => {
  expect(guideText('/guides/manage-whatsapp-groups-as-a-team/')).not.toContain('In many firms');
});

test('guide 6 keeps to the one line on bulk sending', () => {
  const text = guideText('/guides/why-whatsapp-restricts-numbers/');
  expect(text).not.toContain('Send no bulk messages from your number');
  expect(text).toContain('not for cold bulk messaging');
  expect(text).toContain('wrote to you or asked to hear from you');
});

test('guide 3 says once in prose, and once in its table, that the API leaves existing groups out', () => {
  const guide = pageAt('/guides/whatsapp-app-vs-api-vs-shared-inbox/').root.querySelector('[data-section="guide"]')!;
  const said = guide.querySelectorAll('p, li, td').filter((el) => /cannot be added|no existing customer groups/.test(el.text));
  expect(said.filter((el) => el.tagName !== 'TD')).toHaveLength(1);
  expect(said.filter((el) => el.tagName === 'TD')).toHaveLength(1);
});

test('the guides index shows each guide under its own question', () => {
  const shown = pageAt('/guides/').root.querySelectorAll('[data-section="list"] h3').map((h) => squash(h.text));
  expect(shown.sort()).toEqual(paths.map((p) => squash(pageAt(p).root.querySelector('h1')!.text)).sort());
});
