import { expect, test } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

// Home as the founder approved it on 2026-12-30: the product, three things about it, how to start.
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const home = () => loadPages().find((p) => p.path === '/')!;
const main = () => home().root.querySelector('main')!;

test('home has its sections in order and links to the problems page', () => {
  expectPage('/', { sections: ['hero', 'benefits', 'start', 'closing'], mustLink: ['/problems/', '/contact/#demo'] });
});

test('the words are the approved ones', () => {
  expect(squash(main().querySelector('h1')!.text)).toBe('One WhatsApp number. Your whole team on it.');
  expect(main().querySelectorAll('h2').map((h) => squash(h.text))).toEqual([
    'Every chat has a name on it',
    'See who is still waiting',
    'Ask your team inside the chat',
    'Start with the number you have',
    'See it with your own chats',
  ]);
});

test('home stays short: under 230 words', () => {
  const words = squash(main().structuredText).split(' ').length;
  expect(words).toBeGreaterThan(100);
  expect(words).toBeLessThan(230);
});

test('each app picture says in words what it shows', () => {
  const pics = main().querySelectorAll('[role="img"]');
  expect(pics).toHaveLength(3);
  for (const p of pics) expect((p.getAttribute('aria-label') ?? '').length).toBeGreaterThan(30);
  for (const i of main().querySelectorAll('img')) expect((i.getAttribute('alt') ?? '').length).toBeGreaterThan(10);
});
