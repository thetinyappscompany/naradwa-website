import { expect, test } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const PATH = '/whatsapp-group-management/';
const page = () => loadPages().find((p) => p.path === PATH)!;
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

test('Customer groups has its sections in order', () => {
  expectPage(PATH, {
    sections: ['intro', 'one-chat', 'manage', 'many-groups', 'why-not-api', 'closing'],
    mustLink: ['/how-naradwa-connects/'],
    sourcesMin: 1,
  });
});

test('title is as the brief gives it, and there is one h1', () => {
  const root = page().root;
  expect(root.querySelector('title')?.text).toBe('WhatsApp group management for teams | NaradWa');
  expect(root.querySelectorAll('h1')).toHaveLength(1);
});

test('one-chat shows the group list and names Reply as', () => {
  const s = page().root.querySelector('[data-section="one-chat"]')!;
  expect(s.querySelector('[data-mock="group-list"]')).not.toBeNull();
  expect(squash(s.text)).toContain('Reply as');
});

test('why-not-api carries the sourced sentence and a link to the honest page', () => {
  const s = page().root.querySelector('[data-section="why-not-api"]')!;
  const text = squash(s.text);
  expect(text).toContain('up to 8 people');
  expect(text).toContain('December 2026');
  expect(s.querySelector('a[href="/how-naradwa-connects/"]')).not.toBeNull();
  expect(s.querySelectorAll('[data-sources] a[href^="https://developers.facebook.com/"]').length).toBeGreaterThan(0);
});

test('managing groups goes by role, and the other number is told in words', () => {
  const main = squash(page().root.querySelector('main')!.text);
  expect(main).not.toContain('off for each person until');
  expect(main).toContain('Only people whose role allows it can manage groups.');
  // The words only: a small script of the picture box sits in the section too.
  const words = page().root.querySelector('[data-section="one-chat"]')!.innerHTML.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  expect(squash(words)).not.toContain('+1');
});

test('nothing suggests a tool makes a number safe', () => {
  const main = squash(page().root.querySelector('main')!.text);
  expect(main).not.toMatch(/safe pace|keep(s)? your number safe/i);
  expect(main).toContain('NaradWa spaces the messages out');
});
