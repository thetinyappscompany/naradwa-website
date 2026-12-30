import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { findPlaceholders } from '../../../src/lib/placeholders';
import { site } from '../../../src/site.config';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const page = (path: string) => loadPages().find((p) => p.path === path)!;
const hasPlaceholders = findPlaceholders(site).length > 0;

test('the privacy page has its promised shape', () => {
  expectPage('/privacy/', { sections: ['hero', 'notice', 'closing'] });
});

test('the terms page has its promised shape', () => {
  expectPage('/terms/', { sections: ['hero', 'terms', 'closing'] });
});

describe.each(['/privacy/', '/terms/'])('%s', (path) => {
  test('is marked "Draft for legal review" exactly while the lawyer has not read it', () => {
    const hero = page(path).root.querySelector('[data-section="hero"]')!;
    expect(hero.text.includes('Draft for legal review')).toBe(!site.legalReviewed);
  });

  test('the draft box hangs on legalReviewed alone, so filling the blanks cannot hide it', () => {
    const src = readFileSync(`src/pages${path.slice(0, -1)}.astro`, 'utf8');
    expect(src).toContain('const draft = !site.legalReviewed;');
    expect(src).not.toContain('TODO:'); // every blank lives in site.config.ts, where golive sees it
  });

  test('shows unset company details as bracketed placeholders', () => {
    if (!hasPlaceholders) return;
    expect(page(path).root.querySelectorAll('main [data-placeholder]').length).toBeGreaterThan(0);
  });
});

test('privacy covers counting without cookies, the demo form, product data, the web host and the data law', () => {
  const t = page('/privacy/').text;
  expect(t).toContain('sets no cookies');
  expect(t).toMatch(/opens WhatsApp/);
  expect(t).toContain("your company's own NaradWa");
  expect(t).toContain('served by Vercel');
  expect(t).toContain('We use Microsoft Clarity');
  expect(t).toContain('What you type in the demo form is hidden from it');
  expect(t).toContain('from mid-May 2027 (18 months after the Rules were notified in November 2025)');
});

test('privacy links the source of the data-law date, and gives the day its words last changed', () => {
  const notice = page('/privacy/').root.querySelector('[data-section="notice"]')!;
  expect(notice.querySelector('a[href="https://corpbridge.in/compliance/dpdp-updates"]')).not.toBeNull();
  expect(notice.querySelector('time[data-draft-date]')?.getAttribute('datetime')).toBe('2026-12-30');
});

test('terms credit the Frappe Framework', () => {
  const notice = page('/terms/').root.querySelector('[data-section="terms"]')!;
  expect(notice.text).toContain('Frappe Framework');
});

test('the draft banner claims no review that has not happened', () => {
  for (const path of ['/privacy/', '/terms/']) {
    const hero = page(path).root.querySelector('[data-section="hero"]')!.text.replace(/\s+/g, ' ');
    expect(hero).not.toContain('A lawyer is checking');
  }
});

// Backs the privacy notice's "It has no login and no account to sign up for."
test('no built page posts a form to us or asks for a password', () => {
  for (const p of loadPages()) {
    const posting = p.root.querySelectorAll('form').filter((f) => f.getAttribute('action') || /post/i.test(f.getAttribute('method') ?? ''));
    expect(posting.length, `${p.path}: forms that post`).toBe(0);
    expect(p.root.querySelectorAll('input[type="password"]').length, `${p.path}: password fields`).toBe(0);
  }
});

test('the contact details and the courts are the founder\'s own', () => {
  expect(page('/privacy/').root.querySelector('main a[href="mailto:connect@naradwa.com"]')).not.toBeNull();
  expect(page('/terms/').text).toContain('the courts in Surat, Gujarat');
  const contact = page('/contact/');
  expect(contact.root.querySelector('main a[href="tel:+919737566609"]')).not.toBeNull();
  expect(contact.text).toContain('Monday to Friday, 11 am to 6 pm');
});
