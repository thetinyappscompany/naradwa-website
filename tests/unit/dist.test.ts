import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, expect, test } from 'vitest';
import { loadPages } from '../site/dist';

const dir = mkdtempSync(join(tmpdir(), 'nw-dist-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const page = (title: string, body: string) =>
  `<!doctype html><html><head><title>${title}</title><meta name="description" content="Desc   here"></head><body>${body}</body></html>`;

mkdirSync(join(dir, 'pricing'), { recursive: true });
writeFileSync(join(dir, 'index.html'), page('Home', '<p>Hello</p><script>var x="blast"</script>'));
writeFileSync(join(dir, 'pricing', 'index.html'), page('Price', '<p>Plain\n   words</p><p data-ns-skip>skip me</p><style>.a{}</style><img alt="A picture"><button aria-label="Close it">x</button><p>Built with the <a href="/">Frappe Framework</a>.</p>'));
writeFileSync(join(dir, '404.html'), page('Gone', '<p>Not here</p>'));

test('loadPages reads every page, sorted, with the 404 file as /404/', () => {
  expect(loadPages(dir).map((p) => p.path)).toEqual(['/', '/404/', '/pricing/']);
});
test('text holds title, description, body, alt and aria-label, without scripts, styles and skipped parts', () => {
  const p = loadPages(dir).find((x) => x.path === '/pricing/')!;
  expect(p.text.split('\n').slice(0, 2)).toEqual(['Price', 'Desc here']);
  expect(p.text).toContain('Plain words');
  expect(p.text).toContain('A picture');
  expect(p.text).toContain('Close it');
  expect(p.text).toContain('Built with the Frappe Framework.');
  expect(p.text).not.toContain('skip me');
  expect(p.text).not.toContain('.a{}');
  expect(loadPages(dir)[0].text).not.toContain('blast');
  expect(p.root.querySelector('title')?.text).toBe('Price');
});
test('text also holds the share tags and the names and descriptions inside JSON-LD', () => {
  const sub = mkdtempSync(join(tmpdir(), 'nw-dist-meta-'));
  try {
    const ld = (o: object) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
    const head = [
      '<title>T</title>',
      '<meta property="og:title" content="Og title words">',
      '<meta property="og:description" content="Og description words">',
      '<meta name="twitter:title" content="Tw title words">',
      '<meta name="twitter:description" content="Tw description words">',
      '<meta property="og:url" content="https://naradwa.com/not-text/">',
      ld({ '@type': 'Organization', name: 'Ld name', alternateName: 'Ld alt', url: 'https://ld-url-not-text/' }),
      ld({
        '@type': 'Article',
        headline: 'Ld headline',
        description: 'Ld description',
        author: { '@type': 'Person', name: 'Deep name' },
        itemListElement: [{ name: 'In a list' }],
      }),
    ].join('');
    writeFileSync(join(sub, 'index.html'), `<!doctype html><html><head>${head}</head><body><p>Body</p></body></html>`);
    const { text } = loadPages(sub)[0];
    for (const s of ['Og title words', 'Og description words', 'Tw title words', 'Tw description words', 'Ld name', 'Ld alt', 'Ld headline', 'Ld description', 'Deep name', 'In a list']) {
      expect(text).toContain(s);
    }
    expect(text).not.toContain('not-text');
    expect(text).not.toContain('ld-url-not-text');
    expect(text).not.toContain('Organization');
  } finally {
    rmSync(sub, { recursive: true, force: true });
  }
});
test('broken JSON-LD fails loudly, naming the page', () => {
  const sub = mkdtempSync(join(tmpdir(), 'nw-dist-bad-'));
  try {
    mkdirSync(join(sub, 'about'));
    writeFileSync(join(sub, 'about', 'index.html'), '<html><head><script type="application/ld+json">not json</script></head><body></body></html>');
    expect(() => loadPages(sub)).toThrow(/\/about\//);
  } finally {
    rmSync(sub, { recursive: true, force: true });
  }
});
test('a missing dist folder says to build first', () => {
  expect(() => loadPages(join(dir, 'nope'))).toThrow(/npm run build/);
});
