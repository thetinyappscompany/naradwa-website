import { expect, test } from 'vitest';
import { loadPages } from './dist';

const home = loadPages().find((p) => p.path === '/')!;
const meta = (sel: string) => home.root.querySelector(sel)?.getAttribute('content');

test('the home page carries its title, description and canonical address', () => {
  expect(home.root.querySelector('title')?.text).toMatch(/NaradWa/);
  expect(meta('meta[name="description"]')!.length).toBeGreaterThanOrEqual(50);
  expect(home.root.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://naradwa.com/');
});
test('the home page carries share tags with an absolute picture address', () => {
  expect(meta('meta[property="og:locale"]')).toBe('en_IN');
  expect(meta('meta[property="og:type"]')).toBe('website');
  expect(meta('meta[property="og:url"]')).toBe('https://naradwa.com/');
  expect(meta('meta[property="og:image"]')).toBe('https://naradwa.com/og/home.png');
  expect(meta('meta[property="og:title"]')).toBe(home.root.querySelector('title')?.text);
  expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
  expect(meta('meta[name="theme-color"]')).toBe('#ffffff');
});
test('the home page JSON-LD parses and names the organisation and the website', () => {
  const types = home.root
    .querySelectorAll('script[type="application/ld+json"]')
    .map((s) => (JSON.parse(s.text) as { '@type': string })['@type']);
  expect(types).toEqual(expect.arrayContaining(['Organization', 'WebSite']));
});
test('the not-found page claims no address of its own', () => {
  const nf = loadPages().find((p) => p.path === '/404/')!;
  expect(nf.root.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
  expect(nf.root.querySelector('link[rel="canonical"]')).toBeNull();
});
test('the home page is open to search engines', () => {
  expect(home.root.querySelector('meta[name="robots"]')).toBeNull();
});
