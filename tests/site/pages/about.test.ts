import { expect, test } from 'vitest';
import { isPlaceholder } from '../../../src/lib/placeholders';
import { site } from '../../../src/site.config';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const page = () => loadPages().find((p) => p.path === '/about/')!;

test('/about/ has its sections in order', () => {
  expectPage('/about/', {
    sections: ['story', 'company', 'narad', 'closing'],
    mustLink: ['/product/', '/how-naradwa-connects/'],
  });
});

test('/about/ has the agreed title', () => {
  expect(page().root.querySelector('title')?.text).toBe('About NaradWa and The Tiny Apps Company');
});

test('/about/ says our own company runs on NaradWa', () => {
  expect(page().text).toContain('Our own company runs on NaradWa every day.');
});

test('/about/ never says what "Wa" stands for', () => {
  expect(page().text).not.toMatch(/\bWa\b/);
});

const mainText = () => page().root.querySelector('main')!.text.replace(/\s+/g, ' ');

test('/about/ shows the same founder block as Home, with the same honest placeholders', () => {
  const words = (path: string) => {
    const blocks = loadPages().find((p) => p.path === path)!.root.querySelectorAll('[data-founder]');
    expect(blocks, path).toHaveLength(1);
    return blocks[0].structuredText.replace(/\s+/g, ' ').trim();
  };
  expect(words('/about/')).toBe(words('/'));
  if (isPlaceholder(site.founder.note)) expect(words('/about/')).toContain("[founder's note to be added]");
});

test('/about/ says who the company is, and that it runs on NaradWa only once', () => {
  expect(mainText()).toContain('NaradWa is made by The Tiny Apps Company.');
  expect(mainText()).toContain('Our own team was the first to use NaradWa.');
  expect(mainText().match(/runs on NaradWa every day/g)).toHaveLength(1);
});

test('/about/ agrees with the honest page on night sending, and says nothing of installing', () => {
  expect(mainText()).toContain('except a quick reply to someone who has just written');
  expect(mainText()).not.toMatch(/install/i);
});

test('/about/ says plainly the connection is unofficial and links to the honest page (R32)', () => {
  const card = page()
    .root.querySelectorAll('[data-section="company"] h3')
    .find((h) => h.text.includes('Honest about WhatsApp'))!.parentNode;
  expect(card.text).toContain('unofficial');
  expect(card.text.replace(/\s+/g, ' ')).toContain('WhatsApp can restrict any number that sends automated messages, with any tool.');
  expect(card.querySelectorAll('a').map((a) => a.getAttribute('href'))).toContain('/how-naradwa-connects/');
});

test('/about/ after-buttons line uses the lede style', () => {
  const p = page().root.querySelectorAll('[data-section="story"] p').find((x) => x.text.includes('runs on NaradWa every day'))!;
  expect(p.classList.contains('lede')).toBe(true);
});
