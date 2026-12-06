import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { GUIDES, MAIN, MORE, TRADES } from '../../src/data/nav';
import { site } from '../../src/site.config';
import { loadPages } from './dist';

const DIST = fileURLToPath(new URL('../../dist', import.meta.url));
const pages = loadPages();
const publicPaths = pages.map((p) => p.path).filter((p) => p !== '/404/' && !p.startsWith('/lab/'));

interface Target {
  path: string;
  hash: string;
}

/** An internal link split into its path and #fragment; null for external, mailto:, tel: and in-page-only links. */
function internal(href: string, from: string): Target | null {
  if (/^(mailto:|tel:)/i.test(href)) return null;
  const u = new URL(href, `${site.url}${from}`);
  if (u.origin !== site.url) return null;
  return { path: u.pathname, hash: u.hash.slice(1) };
}

const linkOf = (p: (typeof pages)[number]) =>
  p.root
    .querySelectorAll('a[href]')
    .map((a) => a.getAttribute('href')!)
    .flatMap((h) => {
      const t = internal(h, p.path);
      return t ? [{ href: h, ...t }] : [];
    });

test('robots allows everything and names the site map', () => {
  const r = readFileSync(join(DIST, 'robots.txt'), 'utf8');
  expect(r).toContain('User-agent: *');
  expect(r).toContain('Allow: /');
  expect(r).toContain(`Sitemap: ${site.url}/sitemap-index.xml`);
});

test('the site map lists every page except 404 and lab', () => {
  const index = readFileSync(join(DIST, 'sitemap-index.xml'), 'utf8');
  const files = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname.slice(1));
  expect(files.length).toBeGreaterThan(0);
  const locs = files.flatMap((f) =>
    [...readFileSync(join(DIST, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]),
  );
  expect([...locs].sort()).toEqual(publicPaths.map((p) => `${site.url}${p}`).sort());
});

test('there is a stub or real page for every menu and footer link', () => {
  // Trade pages are linked only while site.show.industries is on; guides only as they are listed.
  const menu = [...MAIN, ...MORE, ...(site.show.industries ? TRADES : []), ...GUIDES].map((i) => i.path);
  expect(menu.length).toBeGreaterThan(0);
  expect(menu.filter((path) => !publicPaths.includes(path))).toEqual([]);
});

test('every internal link points at a built file, and every #fragment exists there', () => {
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const bad: string[] = [];
  let checked = 0;
  for (const p of pages) {
    for (const l of linkOf(p)) {
      checked++;
      const ext = /\.[a-z0-9]+$/i.test(l.path);
      if (ext) {
        if (!existsSync(join(DIST, l.path))) bad.push(`${p.path} -> ${l.href} (no file)`);
        continue;
      }
      const target = byPath.get(l.path);
      if (!target) {
        bad.push(`${p.path} -> ${l.href} (no page)`);
        continue;
      }
      if (l.hash && !target.root.querySelector(`[id="${l.hash}"]`)) bad.push(`${p.path} -> ${l.href} (no #${l.hash})`);
    }
  }
  expect(checked).toBeGreaterThan(0);
  expect(bad).toEqual([]);
});

test('no page is an orphan', () => {
  const linked = new Set<string>();
  for (const p of pages) for (const l of linkOf(p)) if (l.path !== p.path) linked.add(l.path);
  const orphans = publicPaths.filter((p) => p !== '/' && !linked.has(p));
  expect(orphans).toEqual([]);
});

test('a release build contains no lab page', () => {
  expect(existsSync(join(DIST, 'lab'))).toBe(false);
});

test('the not-found page is built, kept out of search and has a way home', () => {
  const nf = pages.find((p) => p.path === '/404/');
  expect(nf, 'dist/404.html').toBeDefined();
  expect(nf!.root.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
  expect(nf!.root.querySelectorAll('h1')).toHaveLength(1);
  expect(nf!.root.querySelectorAll('main a[href="/"]').length).toBeGreaterThan(0);
});
