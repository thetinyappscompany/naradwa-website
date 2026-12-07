import { expect, test } from 'vitest';
import { isPlaceholder } from '../../../src/lib/placeholders';
import { site } from '../../../src/site.config';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const page = () => loadPages().find((p) => p.path === '/about/')!;

test('/about/ has its sections in order', () => {
  expectPage('/about/', {
    sections: ['story', 'company', 'narad', 'closing'],
    mustLink: ['/product/', '/how-naradwa-connects/'],
  });
});

test('/about/ has the agreed title', () => {
  expect(page().root.querySelector('title')?.text).toBe('About NaradWa and The Tiny Apps Company');
});

test('/about/ says our own company runs on NaradWa', () => {
  expect(page().text).toContain('Our own company runs on NaradWa every day.');
});

test('/about/ never says what "Wa" stands for', () => {
  expect(page().text).not.toMatch(/\bWa\b/);
});

test('/about/ prints no founder note while it is a placeholder', () => {
  if (!isPlaceholder(site.founder.note)) return;
  expect(page().root.querySelectorAll('[data-founder-note]')).toHaveLength(0);
  expect(page().root.querySelector('main')!.text).not.toMatch(/\[[^\]]*to be added\]/);
});

test('/about/ says plainly the connection is unofficial and links to the honest page (R32)', () => {
  const card = page()
    .root.querySelectorAll('[data-section="company"] h3')
    .find((h) => h.text.includes('Honest about WhatsApp'))!.parentNode;
  expect(card.text).toContain('unofficial');
  expect(card.text.replace(/\s+/g, ' ')).toContain('WhatsApp can restrict any number that sends automated messages, with any tool.');
  expect(card.querySelectorAll('a').map((a) => a.getAttribute('href'))).toContain('/how-naradwa-connects/');
});

test('/about/ after-buttons line uses the lede style', () => {
  const p = page().root.querySelectorAll('[data-section="story"] p').find((x) => x.text.includes('runs on NaradWa every day'))!;
  expect(p.classList.contains('lede')).toBe(true);
});
