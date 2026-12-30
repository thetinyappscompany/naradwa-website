import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { loadPages } from './dist';

const DIST = fileURLToPath(new URL('../../dist', import.meta.url));
const pages = loadPages();
const real = pages.filter((p) => !p.path.startsWith('/lab/'));
const inner = real.filter((p) => p.path !== '/' && p.path !== '/404/');

type Ld = { '@type': string; [k: string]: any };
function ldOf(p: (typeof pages)[number]): Ld[] {
  return p.root
    .querySelectorAll('script[type="application/ld+json"]')
    .map((s) => JSON.parse(s.text) as Ld);
}

/** Width and height from a PNG's header. */
function pngSize(file: string) {
  const b = readFileSync(file);
  expect(b.subarray(1, 4).toString()).toBe('PNG');
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

test('every page names a share picture that exists and is 1200 by 630', () => {
  for (const p of real) {
    const src = p.root.querySelector('meta[property="og:image"]')?.getAttribute('content');
    expect(src, p.path).toMatch(/^https:\/\/naradwa\.com\/og\/[a-z0-9-]+\.png$/);
    const file = join(DIST, new URL(src!).pathname);
    expect(existsSync(file), `${p.path} -> ${src}`).toBe(true);
    expect(pngSize(file), p.path).toEqual({ w: 1200, h: 630 });
  }
});

test('the three icon files exist and the head links the svg and the apple icon', () => {
  expect(existsSync(join(DIST, 'favicon.svg'))).toBe(true);
  const ico = readFileSync(join(DIST, 'favicon.ico'));
  expect(ico.readUInt16LE(0)).toBe(0);
  expect(ico.readUInt16LE(2)).toBe(1);
  expect(pngSize(join(DIST, 'apple-touch-icon.png'))).toEqual({ w: 180, h: 180 });
  const home = pages.find((p) => p.path === '/')!;
  expect(home.root.querySelector('link[rel="icon"][type="image/svg+xml"]')?.getAttribute('href')).toBe('/favicon.svg');
  expect(home.root.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href')).toBe('/apple-touch-icon.png');
});

test('the home page has Organization and WebSite structured data', () => {
  const types = ldOf(pages.find((p) => p.path === '/')!).map((o) => o['@type']);
  expect(types).toEqual(expect.arrayContaining(['Organization', 'WebSite']));
});

test('product and pricing carry SoftwareApplication with the listed price and no rating', () => {
  for (const path of ['/product/', '/pricing/']) {
    const app = ldOf(pages.find((p) => p.path === path)!).find((o) => o['@type'] === 'SoftwareApplication');
    expect(app, path).toBeTruthy();
    expect(app).toMatchObject({ applicationCategory: 'BusinessApplication', operatingSystem: 'Web' });
    expect(app!.offers, path).toMatchObject({ '@type': 'Offer', price: 2499, priceCurrency: 'INR', url: 'https://naradwa.com/pricing/' });
    expect(JSON.stringify(app)).not.toMatch(/aggregateRating|"rating/i);
  }
});

test('every inner page has a breadcrumb trail that ends at the page', () => {
  for (const p of inner) {
    const crumb = ldOf(p).find((o) => o['@type'] === 'BreadcrumbList');
    expect(crumb, p.path).toBeTruthy();
    const last = crumb!.itemListElement.at(-1);
    expect(last.item, p.path).toBe(`https://naradwa.com${p.path}`);
    expect(crumb!.itemListElement[0].item).toBe('https://naradwa.com/');
  }
});

test('all JSON-LD parses and no page has FAQ structured data', () => {
  for (const p of real) {
    for (const o of ldOf(p)) expect(o['@type'], p.path).not.toBe('FAQPage');
    expect(JSON.stringify(ldOf(p)), p.path).not.toMatch(/FAQPage/);
  }
});

test('there is no llms.txt', () => {
  expect(existsSync(join(DIST, 'llms.txt'))).toBe(false);
});

test('the home share card is a file of its own, drawn with the home headline', () => {
  const src = readFileSync(join(fileURLToPath(new URL('../../src/pages/og/[name].png.ts', import.meta.url))), 'utf8');
  expect(src).toContain('One WhatsApp number. Your whole team on it.');
  const stat = readFileSync(join(DIST, 'og/home.png'));
  const other = readFileSync(join(DIST, 'og/pricing.png'));
  expect(stat.equals(other)).toBe(false);
});
