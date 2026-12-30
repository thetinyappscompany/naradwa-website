import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const PATH = '/how-it-works/';
const page = () => loadPages().find((p) => p.path === PATH)!;
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

test('How it works has its sections in order', () => {
  expectPage(PATH, {
    sections: ['story', 'getting-started', 'what-you-need', 'closing'],
    mustLink: ['/how-naradwa-connects/', '/contact/#demo'],
  });
});

test('title and h1 are as the brief gives them', () => {
  const root = page().root;
  expect(root.querySelector('title')?.text).toBe('How NaradWa works | NaradWa');
  expect(squash(root.querySelector('h1')!.text)).toBe('Follow one message through your team');
});

test('getting started is four steps, the first one "Talk to us to get started"', () => {
  expect(page().text).toContain('Talk to us to get started');
  const steps = page().root.querySelectorAll('[data-section="getting-started"] ol[data-steps] > li');
  expect(steps).toHaveLength(4);
  expect(squash(steps[0].querySelector('h3')!.text)).toBe('Talk to us to get started');
});

test('the scroll story is on the page, with an h2 above it', () => {
  const story = page().root.querySelector('[data-section="story"]')!;
  expect(story.querySelector('[data-mock="story"]')).not.toBeNull();
  expect(story.querySelector('h2')).not.toBeNull();
});

test('what you need says the phone stays switched on', () => {
  const text = squash(page().root.querySelector('[data-section="what-you-need"]')!.text);
  expect(text).toContain('switched on');
  expect(text).toContain('from time to time');
});

test('each fact once: keeping the number, and a laptop or phone per person', () => {
  const main = squash(page().root.querySelector('main')!.text);
  expect(main).not.toContain('You keep your number');
  expect(main.match(/laptop/gi) ?? []).toHaveLength(1);
  expect(main).not.toMatch(/keep your number safe/i);
});

test('the claims rows follow the corrected story pictures', () => {
  const claims = readFileSync('docs/claims/how-it-works.md', 'utf8');
  expect(claims).not.toContain('2 open orders');
  expect(claims).not.toContain('you can see nobody is waiting');
  expect(claims).not.toContain('beside the customer\'s tickets');
});
