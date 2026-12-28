import { expect, test } from 'vitest';
import {
  articleJsonLd,
  breadcrumbJsonLd,
  canonical,
  checkDescription,
  ogName,
  orgJsonLd,
  pageTitle,
  softwareJsonLd,
  websiteJsonLd,
} from '../../src/lib/seo';

test('pageTitle appends the brand and enforces 60 characters', () => {
  expect(pageTitle('Pricing')).toBe('Pricing | NaradWa');
  expect(pageTitle('NaradWa: shared WhatsApp inbox for teams')).toBe('NaradWa: shared WhatsApp inbox for teams');
  expect(() => pageTitle('x'.repeat(61))).toThrow();
});
test('pageTitle counts the brand suffix toward the 60 characters', () => {
  expect(pageTitle('x'.repeat(50))).toHaveLength(60);
  expect(() => pageTitle('x'.repeat(51))).toThrow(/60/);
  expect(() => pageTitle('   ')).toThrow();
});
test('canonical is absolute with a trailing slash', () => expect(canonical('/pricing/')).toBe('https://naradwa.com/pricing/'));
test('canonical of the home page and of a nested page', () => {
  expect(canonical('/')).toBe('https://naradwa.com/');
  expect(canonical('/guides/x/')).toBe('https://naradwa.com/guides/x/');
});
test('canonical refuses a path without its slashes', () => {
  expect(() => canonical('pricing/')).toThrow();
  expect(() => canonical('/pricing')).toThrow();
});
test('ogName names the share picture after the path', () => {
  expect(ogName('/')).toBe('home');
  expect(ogName('/pricing/')).toBe('pricing');
  expect(ogName('/guides/x/')).toBe('guides-x');
  expect(ogName('/404/')).toBe('404');
});
test('checkDescription keeps 50 to 160 characters and throws outside', () => {
  expect(checkDescription('d'.repeat(50))).toBe('d'.repeat(50));
  expect(checkDescription('d'.repeat(160))).toBe('d'.repeat(160));
  expect(() => checkDescription('d'.repeat(49))).toThrow(/50/);
  expect(() => checkDescription('d'.repeat(161))).toThrow(/160/);
});
test('orgJsonLd describes the company behind NaradWa', () => {
  const o = orgJsonLd() as Record<string, unknown>;
  expect(o['@context']).toBe('https://schema.org');
  expect(o['@type']).toBe('Organization');
  expect(o.name).toBe('The Tiny Apps Company');
  expect(o.url).toBe('https://naradwa.com/');
  expect(o.brand).toEqual({ '@type': 'Brand', name: 'NaradWa' });
  expect(o).not.toHaveProperty('parentOrganization');
});
test('the company, not the product, publishes the website', () => {
  const w = websiteJsonLd() as Record<string, unknown>;
  expect(w.publisher).toMatchObject({ '@type': 'Organization', name: 'The Tiny Apps Company' });
});
test('softwareJsonLd claims no phone app: NaradWa runs in the browser', () => {
  expect((softwareJsonLd() as Record<string, unknown>).operatingSystem).toBe('Web');
});
test('websiteJsonLd names the site and its address', () => {
  const w = websiteJsonLd() as Record<string, unknown>;
  expect(w['@type']).toBe('WebSite');
  expect(w.name).toBe('NaradWa');
  expect(w.url).toBe('https://naradwa.com/');
  expect(w.inLanguage).toBe('en-IN');
});
test('breadcrumbJsonLd lists each step with its position and absolute address', () => {
  const b = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides/' },
  ]) as { '@type': string; itemListElement: Record<string, unknown>[] };
  expect(b['@type']).toBe('BreadcrumbList');
  expect(b.itemListElement).toEqual([
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://naradwa.com/' },
    { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://naradwa.com/guides/' },
  ]);
});

test('articleJsonLd describes a guide with its dates, publisher and address', () => {
  const a = articleJsonLd({
    title: 'One number, many people',
    description: 'How several people can answer one WhatsApp Business number.',
    path: '/guides/x/',
    published: new Date('2026-12-06'),
    lastReviewed: new Date('2026-12-28'),
  }) as Record<string, any>;
  expect(a['@context']).toBe('https://schema.org');
  expect(a['@type']).toBe('Article');
  expect(a.headline).toBe('One number, many people');
  expect(a.description).toContain('WhatsApp Business');
  expect(a.url).toBe('https://naradwa.com/guides/x/');
  expect(a.mainEntityOfPage).toBe('https://naradwa.com/guides/x/');
  expect(a.datePublished).toBe('2026-12-06');
  expect(a.dateModified).toBe('2026-12-28');
  expect(a.inLanguage).toBe('en-IN');
  expect(a.publisher).toEqual({ '@type': 'Organization', name: 'The Tiny Apps Company' });
});
test('articleJsonLd never prints a placeholder as the author', () => {
  const day = new Date('2026-12-06');
  const a = articleJsonLd({ title: 't', description: 'd', path: '/guides/x/', published: day, lastReviewed: day });
  expect(JSON.stringify(a)).not.toContain('TODO:');
  expect((a as Record<string, any>).author.name).toBeTruthy();
});
