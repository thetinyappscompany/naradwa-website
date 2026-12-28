import { expect, test } from 'vitest';
import { answer } from '../../../src/data/answers';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const PATH = '/how-naradwa-connects/';
// One line on bulk sending, the same everywhere on the site (final review, I3).
const PURPOSE =
  'NaradWa is for conversations with people who wrote to you or asked to hear from you. It is not for cold bulk messaging.';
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
  expect(text).toContain(PURPOSE);
  // Nothing suggests that bulk sending to people who asked is fine by WhatsApp.
  expect(text).not.toContain('Do not send bulk messages to people who');
  expect(text).toContain('Our products are not intended for bulk or automated messaging');
});

test('no element skips the banned-words check except a source site name', () => {
  const skipped = page().root.querySelectorAll('[data-ns-skip]');
  const allowed = page().root.querySelectorAll('[data-sources] .seen [data-ns-skip]');
  expect(skipped.length).toBe(allowed.length);
});

// Ruling R44: no word says a tool or a habit protects a number or makes it safe.
const WATCHED = /\b(protect\w*|safe|safely|safety|safeguard\w*|guarantee\w*)\b/i;
const DENIAL = /\b(cannot|can't|can’t|does not|doesn't|doesn’t|won't|won’t|never|no|none|not)\b/i;

/** Sentences that use a watched word with no denial before it. Each unit is one element's text. */
function unguarded(units: string[]): string[] {
  const bad: string[] = [];
  for (const unit of units) {
    // A quoted source may say what it says.
    const text = unit.replace(/\s+/g, ' ').replace(/[“"][^”"]*[”"]/g, ' ').trim();
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      const hit = WATCHED.exec(sentence);
      if (!hit) continue;
      const before = sentence.slice(0, hit.index);
      if (!DENIAL.test(before)) bad.push(sentence);
    }
  }
  return bad;
}

test('the R44 guard: catches claims, allows denials and quotes', () => {
  expect(unguarded(['Three habits that protect your number'])).toHaveLength(1);
  expect(unguarded(['what we and you each do to protect your number.'])).toHaveLength(1);
  expect(unguarded(['Built-in safeguards keep you covered'])).toHaveLength(1);
  expect(unguarded(['It is safe, not risky.'])).toHaveLength(1);
  expect(unguarded(['this cannot make your number safe'])).toEqual([]);
  expect(unguarded(['None of these measures makes a number safe.'])).toEqual([]);
  expect(unguarded(['WhatsApp says “keep your number safe”.'])).toEqual([]);
});

test('no word says a tool or habit protects a number or makes it safe (R44)', () => {
  // Headings and ledes have no full stop, so every element is checked on its own.
  const units = page()
    .root.querySelectorAll('main :is(h1, h2, h3, h4, p, li, td, th, dt, dd, figcaption, blockquote)')
    .map((el) => el.text);
  expect(units.length).toBeGreaterThan(0);
  expect(unguarded(units)).toEqual([]);
});
