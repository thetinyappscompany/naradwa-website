import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { answer } from '../../../src/data/answers';
import { TRADES } from '../../../src/data/nav';
import { site } from '../../../src/site.config';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const trades = site.show.industries; // on since the five trade pages (Task 18); the test asks for the trade cards
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const home = () => loadPages().find((p) => p.path === '/')!;

test('home has its sections in order and the links it promises', () => {
  expectPage('/', {
    sections: [
      'hero', 'worries', 'see-it-work', 'groups', 'pillars', 'pocket', 'straight-answers', 'we-run-on-it',
      'who-for', 'questions', 'closing',
    ],
    mustLink: ['/how-naradwa-connects/', '/product/', ...TRADES.map((t) => t.path)],
  });
});

test('the trades are on, and who-for shows the five trades, each with its own page line and no fact from another section', () => {
  expect(trades).toBe(true);
  const cards = home().root.querySelectorAll('[data-section="who-for"] li');
  expect(cards.map((c) => c.querySelector('a')?.getAttribute('href'))).toEqual(TRADES.map((t) => t.path));
  expect(cards.map((c) => squash(c.querySelector('h3')!.text))).toEqual(TRADES.map((t) => t.label));
  // Each card says who the trade page is for, in that page's own description: who, not what NaradWa does.
  const description = (path: string) => {
    const id = path.split('/')[2];
    const md = readFileSync(`src/content/industries/${id}.md`, 'utf8');
    return squash(/^description: (.*)$/m.exec(md)![1]);
  };
  expect(cards.map((c) => squash(c.querySelector('p')!.text))).toEqual(TRADES.map((t) => description(t.path)));
  const lines = cards.map((c) => squash(c.querySelector('p')!.text)).join(' ');
  // No product fact at all (owners, waiting, chats that stay, the shared inbox, groups as chats).
  expect(lines).not.toMatch(/owner|waiting|leaves|stay|shared inbox|chat|NaradWa/i);
});

test('headline is the spec wording', () => {
  const h1 = home().root.querySelectorAll('h1');
  expect(h1).toHaveLength(1);
  expect(squash(h1[0].text)).toBe('Who replied to this customer?');
  expect(squash(h1[0].querySelector('em')!.text)).toBe('this');
});

describe('home words', () => {
  const text = () => squash(home().text);

  test('title, label, the line under the headline and the reassurance line', () => {
    expect(squash(home().root.querySelector('title')!.text)).toBe('NaradWa: shared WhatsApp inbox for teams');
    const hero = home().root.querySelector('[data-section="hero"]')!;
    const heroText = squash(hero.text);
    expect(heroText).toContain('Shared WhatsApp inbox for teams');
    expect(heroText).toContain('On one office phone, nobody knows. NaradWa gives every chat an owner, a status and a history.');
    expect(heroText).toContain('Keep your number and your groups. Link by scanning a QR code.');
  });

  test('the groups heading is exact, and the line under it opens with the rest of chapter 18\'s line', () => {
    const groups = home().root.querySelector('[data-section="groups"]')!;
    expect(squash(groups.querySelector('h2')!.text)).toBe('All your customer groups, organised.');
    const lede = squash(groups.querySelector('.section-head .lede')!.text);
    expect(lede.startsWith('Even when several of your numbers are in the same group.')).toBe(true);
    expect(lede.split(' ').length, `lede words: ${lede}`).toBeLessThanOrEqual(20);
  });

  test('every line under a headline is at most 20 words', () => {
    for (const p of home().root.querySelectorAll('main .lede')) {
      const words = squash(p.text).split(' ').length;
      expect(words, squash(p.text)).toBeLessThanOrEqual(20);
    }
  });

  test('the waiting line says what the product does: an alert past your limit, then a mark', () => {
    expect(text()).not.toContain('Each chat shows how long the customer has waited');
    expect(text()).toContain(
      "When a customer waits past your limit, the chat's owner gets an alert. From then on the chat shows how many minutes the customer has waited.",
    );
  });

  test('the page\'s own words do not repeat a fact: worries asides 1 and 3 are gone, pillar 2 has no private-note line', () => {
    const worries = squash(home().root.querySelector('[data-section="worries"]')!.text);
    expect(worries).not.toContain('The new person reads every message and private note');
    expect(worries).not.toContain('Every chat carries one name');
    const pillars = squash(home().root.querySelector('[data-section="pillars"]')!.text);
    expect(pillars).not.toContain('private note and an @mention');
  });

  test('worries aside 1 says what its heading does not, and only worries aside 3 says teammates see each other', () => {
    const worries = squash(home().root.querySelector('[data-section="worries"]')!.text);
    expect(worries).not.toContain('with every message still in them');
    expect(worries).toContain('typing a reply');
    // The pillars' own words (the PresenceCard picture beside them shows "Rohit is viewing").
    const pillars = squash(home().root.querySelectorAll('[data-section="pillars"] .split-words').map((w) => w.text).join(' '));
    expect(pillars).not.toMatch(/viewing|answer at once|answers twice/);
    expect(pillars).toContain('Bring in a teammate to see one chat without handing it over.');
    const claims = readFileSync('docs/claims/home.md', 'utf8');
    expect(claims).not.toMatch(/Pillar 2: teammates see who else is viewing/);
    expect(claims).not.toContain('with every message still in them');
    expect(claims).toMatch(/Worries: When a customer waits past your limit/);
  });

  test('the reassurance line is a lede', () => {
    const p = home().root.querySelector('[data-section="hero"] .hero-after p')!;
    expect(p.classList.contains('lede')).toBe(true);
  });

  test('the three pillars are named', () => {
    const h3 = home().root.querySelectorAll('[data-section="pillars"] h3').map((h) => squash(h.text));
    expect(h3).toEqual(['Nothing gets missed', 'The team works as one', 'WhatsApp joins the business']);
  });

  test('straight answers and questions print their answers word for word, none twice', () => {
    const qa = (id: string) =>
      home().root.querySelectorAll(`[data-section="${id}"] dt`).map((dt) => squash(dt.text));
    const straight = ['official', 'restricted', 'phone-on'];
    const questions = ['data', 'access', 'needs-erp', 'groups', 'outage', 'numbers-users'];
    expect(qa('straight-answers')).toEqual(straight.map((id) => answer(id).q));
    expect(qa('questions')).toEqual(questions.map((id) => answer(id).q));
    for (const id of [...straight, ...questions]) {
      const a = answer(id).a;
      expect(text().split(a).length - 1, `answer "${id}" printed once`).toBe(1);
    }
  });

  test('we run on it stands on its own', () => {
    const s = squash(home().root.querySelector('[data-section="we-run-on-it"]')!.text);
    expect(s).toContain('Our own company runs on NaradWa every day.');
    if (!site.show.chatIsDemo) expect(s).not.toMatch(/answered from NaradWa|answers you from NaradWa/);
  });

  test('the claims file follows the pictures as they are now', () => {
    const claims = readFileSync('docs/claims/home.md', 'utf8');
    expect(claims).not.toMatch(/NOT PROVEN/);
    expect(claims).not.toMatch(/writing a note|Imran was mentioned|0 waiting|Waiting 0|2 open orders|due on the last invoice/);
    expect(claims).toMatch(/only after a waiting alert/);
    expect(claims).toMatch(/our own words come after the ticks/);
    expect(claims).not.toMatch(/"You:"/);
    expect(claims).toMatch(/leaves the Open list/);
    expect(claims).toMatch(/Gets access to this chat/);
    expect(claims).toMatch(/unpaid · 2 invoices this year/);
  });

  test('the page adds no global style and no clipping or wrapping rules around the pictures', () => {
    const dir = 'src/components/home';
    const files = ['src/pages/index.astro', ...readdirSync(dir).map((f) => join(dir, f))];
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/is:global/);
      expect(src, f).not.toMatch(/overflow(-x)?:\s*(clip|hidden)/);
      expect(src, f).not.toMatch(/overflow-clip-margin|overflow-wrap|word-break/);
    }
  });

  test('the closing card has the spec line', () => {
    const h2 = home().root.querySelector('[data-section="closing"] h2')!;
    expect(squash(h2.text)).toBe('See it on your own number.');
  });
});
