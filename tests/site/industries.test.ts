import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { answer } from '../../src/data/answers';
import { TRADES } from '../../src/data/nav';
import { loadPages } from './dist';
import { expectPage } from './expect-page';

// The five industry pages (Task 18): one Markdown file per trade in src/content/industries/,
// one page at /for/<id>/, linked from the header's "Who it's for" menu.
const DIR = fileURLToPath(new URL('../../src/content/industries/', import.meta.url));
const ids = TRADES.map((t) => t.path.split('/').filter(Boolean).pop()!);
const pages = loadPages();
const pageAt = (path: string) => pages.find((p) => p.path === path)!;
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

/** The front matter of a trade's file, as raw text. */
const front = (id: string) => readFileSync(`${DIR}${id}.md`, 'utf8').split(/^---\s*$/m)[1] ?? '';
const waLabel = (id: string) => front(id).match(/^waLabel:\s*['"]?(.+?)['"]?\s*$/m)?.[1];
const hasGroups = (id: string) => /^groups:/m.test(front(id));

/** The normalised sentences of the sections the pages may not share (ruling R8). */
function sentences(path: string): Set<string> {
  const root = pageAt(path).root;
  const out = new Set<string>();
  for (const id of ['pain', 'example', 'what-matters', 'groups']) {
    const section = root.querySelector(`[data-section="${id}"]`);
    if (!section) continue;
    for (const el of section.querySelectorAll('h1, h2, h3, p')) {
      for (const s of squash(el.text).split(/(?<=[.!?])\s+/)) {
        const n = s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
        if (n) out.add(n);
      }
    }
  }
  return out;
}

test('every trade in the menu has a file, and every file is in the menu', () => {
  const files = readdirSync(DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''));
  expect(files.sort()).toEqual([...ids].sort());
});

describe.each(ids)('/for/%s/', (id) => {
  const path = `/for/${id}/`;

  test('has its sections in order, with groups only where the file has them', () => {
    const groups = hasGroups(id);
    expectPage(path, {
      sections: ['pain', 'example', 'what-matters', ...(groups ? ['groups'] : []), 'answers', 'closing'],
      mustLink: ['/how-naradwa-connects/', ...(groups ? ['/whatsapp-group-management/'] : [])],
    });
  });

  test('one h1, and the title ends with the brand', () => {
    const root = pageAt(path).root;
    expect(root.querySelectorAll('h1')).toHaveLength(1);
    expect(root.querySelector('title')?.text).toMatch(/ \| NaradWa$/);
  });

  test('the closing "Chat on WhatsApp" message names the trade', () => {
    const label = waLabel(id);
    expect(label, 'waLabel in the front matter').toBeTruthy();
    const link = pageAt(path)
      .root.querySelectorAll('[data-section="closing"] a[href^="https://wa.me/"]')
      .find((a) => squash(a.text) === 'Chat on WhatsApp');
    expect(link, 'Chat on WhatsApp in closing').toBeDefined();
    const text = new URL(link!.getAttribute('href')!).searchParams.get('text') ?? '';
    expect(text).toContain(label!);
  });

  test('the answers are official, restricted and data, word for word', () => {
    const s = pageAt(path).root.querySelector('[data-section="answers"]')!;
    const qs = s.querySelectorAll('dt').map((d) => squash(d.text));
    const as = s.querySelectorAll('dd').map((d) => squash(d.text));
    const want = ['official', 'restricted', 'data'].map(answer);
    expect(qs).toEqual(want.map((w) => w.q));
    expect(as).toEqual(want.map((w) => w.a));
  });

  test('what-matters shows three or four features', () => {
    const n = pageAt(path).root.querySelectorAll('[data-section="what-matters"] h3').length;
    expect(n).toBeGreaterThanOrEqual(3);
    expect(n).toBeLessThanOrEqual(4);
  });

  test('the example chat has bubbles, and Hinglish is marked only inside them', () => {
    const root = pageAt(path).root;
    const chat = root.querySelector('[data-section="example"] [data-chat]');
    expect(chat, '[data-chat]').not.toBeNull();
    expect(chat!.querySelectorAll('[data-from="customer"]').length).toBeGreaterThan(0);
    expect(chat!.querySelectorAll('[data-from="us"]').length).toBeGreaterThan(0);
    for (const el of root.querySelectorAll('[lang="hi-Latn"]')) {
      expect(el.closest('[data-chat]'), 'hi-Latn outside the chat').not.toBeNull();
    }
  });
});

test('groups appear exactly where the research describes a group habit', () => {
  const want: Record<string, boolean> = {
    distributors: true,
    'service-teams': true,
    'ca-firms': true,
    'real-estate': false,
    logistics: false,
  };
  for (const id of ids) {
    const has = pageAt(`/for/${id}/`).root.querySelector('[data-section="groups"]') !== null;
    expect(has, id).toBe(want[id]);
  }
});

// Every Hinglish bubble, by its opening words. These carry lang="hi-Latn"; no other bubble does.
const HINGLISH: Record<string, string[]> = {
  distributors: ['Namaste. 20 carton', 'Payment Rs 45,000'],
  'service-teams': ['Kal client visit hai'],
  'ca-firms': ['Maine Form 16', 'Achha, Monday ko'],
  'real-estate': ['Hi, Wakad wale 2BHK'],
  logistics: ['Jebel Ali wala container', 'Theek hai, thanks'],
};

test.each(ids)('/for/%s/: each Hinglish bubble, and only those, is marked hi-Latn', (id) => {
  const bubbles = pageAt(`/for/${id}/`).root.querySelectorAll('[data-chat] .bubble');
  const marked = bubbles.filter((b) => b.getAttribute('lang') === 'hi-Latn').map((b) => squash(b.text));
  expect(marked.length, 'marked bubbles').toBe(HINGLISH[id].length);
  for (const start of HINGLISH[id]) expect(marked.some((t) => t.startsWith(start)), start).toBe(true);
});

// The headline and the line under it say what the product does, never an outcome promise.
const PROMISE = /\bnever\b|nothing is missed|do(es)? not slip|gets? buried|confirmed twice|every\b.*\banswered/i;

test.each(ids)('/for/%s/: the h1 and the line under it make no outcome promise', (id) => {
  const root = pageAt(`/for/${id}/`).root;
  const h1 = squash(root.querySelector('h1')!.text);
  const lede = squash(root.querySelector('[data-section="pain"] .lede')!.text);
  expect(h1).not.toMatch(PROMISE);
  expect(lede).not.toMatch(PROMISE);
});

test('no feature icon draws a currency sign (the rupee glyph is banned)', () => {
  for (const id of ids) expect(front(id), id).not.toMatch(/icon:\s*currency-/);
});

test('no two industry pages share more than 40% of their sentences', () => {
  const sets = ids.map((id) => [id, sentences(`/for/${id}/`)] as const);
  for (let i = 0; i < sets.length; i++) {
    for (let j = i + 1; j < sets.length; j++) {
      const [a, sa] = sets[i];
      const [b, sb] = sets[j];
      expect(sa.size, `${a} has sentences`).toBeGreaterThan(5);
      const shared = [...sa].filter((s) => sb.has(s)).length;
      const ratio = shared / Math.min(sa.size, sb.size);
      expect(ratio, `${a} and ${b} share ${shared} sentences`).toBeLessThanOrEqual(0.4);
    }
  }
});

test('the header menu "Who it\'s for" lists all five trades', () => {
  const nav = pageAt('/for/distributors/').root.querySelector('header nav[aria-label="Main"]')!;
  const drop = nav.querySelector('details');
  expect(drop, 'the Who it\'s for menu').not.toBeNull();
  expect(squash(drop!.querySelector('summary')!.text)).toBe("Who it's for");
  expect(drop!.querySelectorAll('a').map((a) => a.getAttribute('href'))).toEqual(TRADES.map((t) => t.path));
  expect(drop!.querySelectorAll('a').map((a) => squash(a.text))).toEqual(TRADES.map((t) => t.label));
});

test('no trade page calls anything NaradWa does "bulk"', () => {
  for (const id of ids) {
    const main = squash(pageAt(`/for/${id}/`).root.querySelector('main')!.text).replace(answer('restricted').a, '');
    expect(main, id).not.toMatch(/\bbulk\b/i);
  }
});

// These two lost their search words once: the description must say the trade and "WhatsApp" in plain words.
test.each([
  ['logistics', /freight|transporters/i],
  ['real-estate', /real estate/i],
])('/for/%s/: the meta description names the trade and WhatsApp, in 120 to 160 characters, with no promise', (id, trade) => {
  const text = pageAt(`/for/${id}/`).root.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
  expect(text).toMatch(trade);
  expect(text).toContain('WhatsApp');
  expect(text).not.toMatch(PROMISE);
  expect(text.length).toBeGreaterThanOrEqual(120);
  expect(text.length).toBeLessThanOrEqual(160);
});
