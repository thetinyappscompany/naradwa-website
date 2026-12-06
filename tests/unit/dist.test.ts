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
test('a missing dist folder says to build first', () => {
  expect(() => loadPages(join(dir, 'nope'))).toThrow(/npm run build/);
});
