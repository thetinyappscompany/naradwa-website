import { expect, test } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const page = () => loadPages().find((p) => p.path === '/problems/')!;

test('/problems/ has its sections, title and h1', () => {
  expectPage('/problems/', { sections: ['problems', 'closing'] });
  expect(page().root.querySelector('title')?.text).toBe('WhatsApp problems NaradWa solves');
  expect(squash(page().root.querySelector('h1')!.text)).toBe('Heard any of these in your office?');
});

test('five problems, each with its answer beside it, in the approved words', () => {
  const blocks = page().root.querySelectorAll('[data-section="problems"] article');
  expect(blocks.map((b) => [squash(b.querySelector('h2')!.text), squash(b.querySelector('h3')!.text)])).toEqual([
    ['“Did anyone reply to Meera?”', "One person's name on every chat"],
    ['“That customer has been waiting since morning.”', 'An alert when a customer waits too long'],
    ['“Our salesperson left. So did the chats.”', 'The chats stay with your company'],
    ['“Who is answering that group?”', 'Put one teammate in charge of each group'],
    ['“I forgot, that order was in the chat.”', 'Turn the message into a task'],
  ]);
  for (const b of blocks) {
    const pics = b.querySelectorAll('[role="img"]');
    expect(pics).toHaveLength(2);
    for (const p of pics) expect((p.getAttribute('aria-label') ?? '').length).toBeGreaterThan(30);
  }
});

test('the header links to it from every page', () => {
  for (const p of loadPages()) {
    expect(p.root.querySelector('header nav[aria-label="Main"] a[href="/problems/"]'), p.path).not.toBeNull();
  }
});
