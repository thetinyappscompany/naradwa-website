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
  test('is marked "Draft for legal review" at the top while settings have placeholders', () => {
    const hero = page(path).root.querySelector('[data-section="hero"]')!;
    if (hasPlaceholders) expect(hero.text).toContain('Draft for legal review');
    else expect(hero.text).not.toContain('Draft for legal review');
  });

  test('carries the draft line whenever the page still has a bracketed note', () => {
    const p = page(path);
    const notes = p.root.querySelectorAll('main [data-placeholder]').length;
    const line = p.root.querySelector('[data-section="hero"]')!.text.includes('Draft for legal review');
    // Holds both before and after go-live: the line shows exactly while a bracketed note is left.
    expect(line, `${notes} bracketed notes on the page`).toBe(notes > 0);
  });

  test('shows unset company details as bracketed placeholders', () => {
    if (!hasPlaceholders) return;
    expect(page(path).root.querySelectorAll('main [data-placeholder]').length).toBeGreaterThan(0);
  });
});

test('privacy covers cookieless counting, the demo form, product data, the web host and the data law', () => {
  const t = page('/privacy/').text;
  expect(t).toContain('sets no cookies');
  expect(t).toMatch(/opens WhatsApp/);
  expect(t).toContain("your company's own NaradWa");
  expect(t).toContain('[web host to be added]');
  expect(t).toContain('from mid-May 2027 (18 months after the Rules were notified in November 2025)');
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
