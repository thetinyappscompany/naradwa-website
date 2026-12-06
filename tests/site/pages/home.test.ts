import { describe, expect, test } from 'vitest';
import { answer } from '../../../src/data/answers';
import { site } from '../../../src/site.config';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const trades = site.show.industries; // off until Task 18 switches it on; then this test asks for the trade cards too
const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const home = () => loadPages().find((p) => p.path === '/')!;

test('home has its sections in order and the links it promises', () => {
  expectPage('/', {
    sections: [
      'hero', 'worries', 'see-it-work', 'groups', 'pillars', 'pocket', 'straight-answers', 'we-run-on-it',
      ...(trades ? ['who-for'] : []), 'questions', 'closing',
    ],
    mustLink: ['/how-naradwa-connects/', '/product/', ...(trades ? ['/for/distributors/'] : [])],
  });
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

  test('the groups heading is exact', () => {
    const h2 = home().root.querySelector('[data-section="groups"] h2')!;
    expect(squash(h2.text)).toBe(
      'All your customer groups, organised, even when several of your numbers are in the same group.',
    );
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

  test('the closing card has the spec line', () => {
    const h2 = home().root.querySelector('[data-section="closing"] h2')!;
    expect(squash(h2.text)).toBe('See it on your own number.');
  });
});
