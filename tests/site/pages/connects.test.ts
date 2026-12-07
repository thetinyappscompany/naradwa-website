import { expect, test } from 'vitest';
import { answer } from '../../../src/data/answers';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const PATH = '/how-naradwa-connects/';
const page = () => loadPages().find((p) => p.path === PATH)!;

test('the honest page has its promised shape', () => {
  expectPage(PATH, {
    sections: [
      'hero',
      'short-answer',
      'official',
      'restricted',
      'what-we-do',
      'what-you-do',
      'phone-on',
      'data',
      'sim-binding',
      'sources',
      'closing',
    ],
    lastReviewed: true,
    sourcesMin: 3,
  });
});

test('says plainly it is not the official WhatsApp Business API', () => {
  expect(page().text).toContain('not the official WhatsApp Business API');
});

test('has the exact title and H1', () => {
  const root = page().root;
  expect(root.querySelector('title')?.text).toBe('How NaradWa connects to WhatsApp | NaradWa');
  expect(root.querySelector('h1')?.text.replace(/\s+/g, ' ').trim()).toBe('How NaradWa connects to WhatsApp.');
});

test('the last-reviewed date sits in the hero, under the H1', () => {
  const hero = page().root.querySelector('[data-section="hero"]')!;
  expect(hero.querySelector('time[data-last-reviewed]')).not.toBeNull();
});

test('prints the honest answers it uses word for word', () => {
  const text = page().text;
  for (const id of ['official', 'phone-on', 'outage', 'data', 'access']) {
    expect(text, id).toContain(answer(id).a);
  }
});

test('the SIM-binding note is dated and promises an update', () => {
  const sim = page().root.querySelector('[data-section="sim-binding"]')!;
  expect(sim.querySelector('[role="note"]')).not.toBeNull();
  expect(sim.querySelector('time[datetime]')).not.toBeNull();
  expect(sim.text.replace(/\s+/g, ' ')).toContain('We will update this page as the rule settles.');
});

test('the safety sections give no exact limits', () => {
  for (const id of ['what-we-do', 'what-you-do']) {
    // The words only: the drawn step numerals are not a limit.
    const words = page()
      .root.querySelector(`[data-section="${id}"]`)!
      .querySelectorAll('h2, h3, p')
      .map((el) => el.text)
      .join(' ');
    expect(words.length, id).toBeGreaterThan(0);
    expect(words, id).not.toMatch(/\d/);
  }
});

test('keeps to the approved wording about the risk (R32, R33)', () => {
  const text = page().text;
  expect(text).not.toContain('violates our Terms of Service');
  expect(text).not.toContain('rules that apply to you');
  expect(text).toContain('NaradWa is built for conversations with customers');
  expect(text).toContain('Our products are not intended for bulk or automated messaging');
});

test('no element skips the banned-words check except a source site name', () => {
  const skipped = page().root.querySelectorAll('[data-ns-skip]');
  const allowed = page().root.querySelectorAll('[data-sources] .seen [data-ns-skip]');
  expect(skipped.length).toBe(allowed.length);
});

test('no word says a tool or habit protects a number or makes it safe (R44)', () => {
  const main = page().root.querySelector('main')!.text.replace(/\s+/g, ' ');
  // A quoted source may say what it says; a sentence that denies safety is allowed.
  const unquoted = main.replace(/[“"][^”"]*[”"]/g, ' ');
  const sentences = unquoted.split(/(?<=[.!?])\s+/);
  const bad = sentences.filter(
    (s) => /\bprotect|\bsafe(ty|ly)?\b/i.test(s) && !/\b(no|not|never|none|nothing)\b/i.test(s),
  );
  expect(bad).toEqual([]);
});
