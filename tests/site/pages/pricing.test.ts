import { expect, test } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const page = () => loadPages().find((p) => p.path === '/pricing/')!;
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const section = (id: string) => squash(page().root.querySelector(`[data-section="${id}"]`)!.text);

test('/pricing/ has its sections in order', () => {
  expectPage('/pricing/', {
    sections: ['price', 'list', 'fact', 'closing'],
    mustLink: ['/product/', '/how-naradwa-connects/'],
    sourcesMin: 1,
  });
});

test('/pricing/ has the agreed title and h1', () => {
  expect(page().root.querySelector('title')?.text).toBe('Pricing | NaradWa');
  expect(squash(page().root.querySelector('h1')!.text)).toBe('Every feature, one simple price');
});

test('the price list is the founder\'s: 2,499, 1,999 and 400 a month', () => {
  expect(page().root.querySelectorAll('.list dd').map((d) => squash(d.text))).toEqual(['Rs 2,499 a month', 'Rs 1,999 a month', 'Rs 400 a month']);
});

test('the agreed wording is there', () => {
  expect(section('list')).toContain('Unlimited users on every plan.');
  expect(section('list')).toContain('Works on phone and laptop, with alerts.');
  expect(section('list')).toContain('Pay yearly: pay for 10 months and get 12.');
  expect(section('list')).toContain('Yearly plans are not refunded if you stop midway. We do not charge GST.');
  expect(section('list')).toContain('More than 10 numbers? Message us on WhatsApp');
  expect(squash(page().root.querySelector('[data-offer]')!.text)).toBe('Join before launch, get 3 months free Use up to 5 numbers and 20 GB of storage in the free months. After that, today\'s price stays the same for you for one year.');
});

test('Home makes the same offer and links to the price list', () => {
  const offer = loadPages().find((p) => p.path === '/')!.root.querySelector('main [data-offer]')!;
  expect(squash(offer.text)).toBe('Join before launch, get 3 months free');
  expect(offer.getAttribute('href')).toBe('/pricing/');
});

test('/pricing/ carries the WhatsApp fee fact word for word', () => {
  expect(page().text).toContain('WhatsApp charges no per-message fee on this route');
});

test('/pricing/ labels its source as the source for the Business Platform prices only', () => {
  expect(squash(page().root.querySelector('[data-section="fact"] .sources-title')!.text)).toBe("Source for the Business Platform's prices");
});
