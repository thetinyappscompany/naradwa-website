import { expect, test } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const page = () => loadPages().find((p) => p.path === '/pricing/')!;

test('/pricing/ has its sections in order, with no price slot while prices are off', () => {
  expectPage('/pricing/', {
    sections: ['talk', 'what-we-ask', 'fact', 'closing'],
    mustLink: ['/product/', '/how-naradwa-connects/'],
    sourcesMin: 1,
  });
});

test('/pricing/ has no [data-section="price-slot"]', () => {
  expect(page().root.querySelectorAll('[data-section="price-slot"]')).toHaveLength(0);
});

test('/pricing/ body has no digit next to a currency sign', () => {
  const body = page().text;
  expect(body).not.toMatch(/(₹|\bRs\.?|\$)\s*\d/);
  expect(body).not.toMatch(/\d\s*(₹|Rs\b|\$)/);
});

test('/pricing/ carries the WhatsApp fee fact word for word', () => {
  expect(page().text).toContain('WhatsApp charges no per-message fee on this route');
});

test('/pricing/ has the agreed title and h1', () => {
  expect(page().root.querySelector('title')?.text).toBe('Pricing | NaradWa');
  expect(page().root.querySelector('h1')?.text.replace(/\s+/g, ' ').trim()).toBe('Tell us your team, we tell you the price');
});

test('/pricing/ says "we tell you what it costs" once', () => {
  expect((page().text.match(/what (NaradWa|it) costs/gi) ?? []).length).toBeLessThanOrEqual(1);
});

test('/pricing/ labels its source as the source for the Business Platform prices only', () => {
  const head = page().root.querySelector('[data-section="fact"] .sources-title')!.text.replace(/\s+/g, ' ').trim();
  expect(head).toBe("Source for the Business Platform's prices");
});
