import { describe, expect, test } from 'vitest';
import type { HTMLElement } from 'node-html-parser';
import { site } from '../../src/site.config';
import { loadPages, type Page } from './dist';

// Rules every public page keeps. One test per rule, run over every page, so a failure names both.
const pages = loadPages().filter((p) => p.path !== '/404/' && !p.path.startsWith('/lab/'));

const FOOTER_LINES = [
  'NaradWa is a product of The Tiny Apps Company.',
  'NaradWa is an independent product of The Tiny Apps Company. It is not affiliated with, endorsed by or sponsored by WhatsApp or Meta. WhatsApp is a trademark of its owner.',
  'Built with the Frappe Framework.',
];
const BANNED_HEADLINE = /at scale|superpowers|\bplatform\b|\bsuite\b|one inbox for every channel|one number,? whole team/i;

const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const linksNamed = (p: Page, name: string) => p.root.querySelectorAll('a').filter((a) => squash(a.text) === name);
const hrefs = (p: Page) => p.root.querySelectorAll('[href]').map((el) => el.getAttribute('href') ?? '');
const isInternal = (h: string) => (h.startsWith('/') && !h.startsWith('//')) || h.startsWith(site.url);
const allTrustOff = Object.values(site.show.trust).every((on) => !on);

/** Text a reader can see: the body without scripts, styles or hidden-from-everyone parts. */
function visibleText(root: HTMLElement): string {
  const body = root.querySelector('body')!.clone() as HTMLElement;
  body.querySelectorAll('script, style, template').forEach((el) => el.remove());
  return squash(body.text);
}

test('the build has public pages to check', () => {
  expect(pages.length).toBeGreaterThan(0);
});

describe.each(pages)('$path', (p) => {
  test('has exactly one <h1>', () => {
    expect(p.root.querySelectorAll('h1')).toHaveLength(1);
  });

  test('has a <title> of at most 60 characters', () => {
    const title = p.root.querySelector('title')?.text ?? '';
    expect(title.length).toBeGreaterThan(0);
    expect(title.length).toBeLessThanOrEqual(60);
  });

  test('has a meta description of 50 to 160 characters', () => {
    const d = p.root.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
    expect(d.length).toBeGreaterThanOrEqual(50);
    expect(d.length).toBeLessThanOrEqual(160);
  });

  test('has a canonical link to its own address', () => {
    expect(p.root.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://naradwa.com${p.path}`);
  });

  test('is marked as Indian English', () => {
    expect(p.root.querySelector('html')?.getAttribute('lang')).toBe('en-IN');
  });

  test('every "Chat on WhatsApp" link opens wa.me in a new tab with rel noopener', () => {
    const links = linksNamed(p, 'Chat on WhatsApp');
    expect(links.length).toBeGreaterThan(0);
    for (const a of links) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\/wa\.me\//);
      expect(a.getAttribute('target')).toBe('_blank');
      expect((a.getAttribute('rel') ?? '').split(/\s+/)).toContain('noopener');
    }
  });

  test('no link uses the whatsapp: scheme', () => {
    expect(hrefs(p).filter((h) => h.startsWith('whatsapp:'))).toEqual([]);
  });

  test('every "Book a demo" link goes to /contact/#demo', () => {
    const links = linksNamed(p, 'Book a demo');
    expect(links.length).toBeGreaterThan(0);
    for (const a of links) expect(a.getAttribute('href')).toBe('/contact/#demo');
  });

  test.each(FOOTER_LINES)('carries the footer line "%s"', (line) => {
    expect(visibleText(p.root)).toContain(line);
  });

  test('every <img> has an alt attribute', () => {
    const missing = p.root.querySelectorAll('img').filter((img) => !img.hasAttribute('alt'));
    expect(missing.map((img) => img.getAttribute('src'))).toEqual([]);
  });

  test('the footer adds no headings to the page outline', () => {
    expect(p.root.querySelectorAll('footer.site-footer :is(h1, h2, h3, h4)').map((h) => squash(h.text))).toEqual([]);
  });

  test('sets og:image', () => {
    expect(p.root.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBeTruthy();
  });

  test('every internal href ends with "/", points into a page with "/#", or names a file', () => {
    const bad = hrefs(p)
      .filter(isInternal)
      .filter((h) => !(h.endsWith('/') || h.includes('/#') || /\/[^/?#]+\.[a-z0-9]+([?#].*)?$/i.test(h)));
    expect(bad).toEqual([]);
  });

  test('no h1, h2 or <title> uses a banned headline phrase', () => {
    const heads = p.root.querySelectorAll('h1, h2, title').map((el) => squash(el.text));
    expect(heads.filter((h) => BANNED_HEADLINE.test(h))).toEqual([]);
  });

  test('no visible text contains "TODO:"', () => {
    expect(visibleText(p.root)).not.toContain('TODO:');
  });

  test('no [data-trust] element while every trust switch is off', () => {
    if (!allTrustOff) return;
    expect(p.root.querySelectorAll('[data-trust]')).toHaveLength(0);
  });

  test('no "Start free trial" link while the trial switch is off', () => {
    if (site.show.trial) return;
    expect(linksNamed(p, 'Start free trial')).toHaveLength(0);
  });

  test('no "Who it\'s for" menu while the industries switch is off', () => {
    if (site.show.industries) return;
    expect(visibleText(p.root)).not.toMatch(/Who it.s for/);
    expect(p.root.querySelectorAll('a[href^="/for/"]')).toHaveLength(0);
  });

  test('a placeholder is shown only as a bracketed note inside [data-placeholder]', () => {
    for (const el of p.root.querySelectorAll('[data-placeholder]')) {
      expect(squash(el.text)).toMatch(/^\[[^\]]+ to be added\]$/);
    }
  });
});
