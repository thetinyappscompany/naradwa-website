import { expect, test } from 'vitest';
import { TRADES } from '../../../src/data/nav';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

// Home, the fuller page the founder asked for on 2026-12-30: product, scenes, trades, start, questions.
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const home = () => loadPages().find((p) => p.path === '/')!;
const main = () => home().root.querySelector('main')!;

test('home has its sections in order and links to the problems page', () => {
  expectPage('/', { sections: ['hero', 'sort', 'benefits', 'trades', 'start', 'questions', 'closing'], mustLink: ['/problems/', '/contact/#demo', ...TRADES.map((t) => t.path)] });
});

test('the words are the approved ones', () => {
  expect(squash(main().querySelector('h1')!.text)).toBe('One WhatsApp number. Your whole team on it.');
  expect(main().querySelectorAll('h2').map((h) => squash(h.text))).toEqual([
    'From five phones to one list',
    'What your team gets',
    'Made for offices that run on WhatsApp',
    'Start with the number you have',
    'Before you message us',
    'See it with your own chats',
  ]);
});

test('the words outside the pictures stay under 300, answers aside', () => {
  const page = main().clone() as ReturnType<typeof main>;
  page.querySelectorAll('details p, [aria-hidden], [role="img"]').forEach((el) => el.remove());
  const words = squash(page.structuredText).split(' ').length;
  expect(words).toBeGreaterThan(100);
  expect(words).toBeLessThan(300);
});

test('each app picture says in words what it shows', () => {
  const pics = main().querySelectorAll('[role="img"]');
  expect(pics).toHaveLength(6);
  for (const p of pics) expect((p.getAttribute('aria-label') ?? '').length).toBeGreaterThan(30);
  for (const i of main().querySelectorAll('img')) expect((i.getAttribute('alt') ?? '').length).toBeGreaterThan(10);
});

test('each team size carries its own ready message, and the button starts with the usual one', () => {
  const root = main().querySelector('[data-first-message]')!;
  const texts = root.querySelectorAll('input[type="radio"]').map((i) => new URL(i.getAttribute('data-href')!).searchParams.get('text'));
  expect(texts).toEqual(['2 to 5', '6 to 15', 'More than 15'].map((s) => `Hi, I'd like to know more about NaradWa. ${s} people reply to our customers. (Home)`));
  expect(root.querySelector('.go a')!.getAttribute('href')).toContain('https://wa.me/');
});
