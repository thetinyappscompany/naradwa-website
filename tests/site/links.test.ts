import { expect, test } from 'vitest';
import { GUIDES } from '../../src/data/nav';
import { loadPages } from './dist';

// Links inside page bodies only: the header, footer and phone bar reach every page already.
const pages = loadPages().filter((p) => p.path !== '/404/');
const linkedFrom = (target: string) =>
  pages
    .filter((p) => p.path !== target && p.root.querySelectorAll('main a[href]').some((a) => a.getAttribute('href') === target))
    .map((p) => p.path);

test.each(GUIDES.map((g) => g.path))('%s is linked from the body of a page that is not a guide', (path) => {
  expect(linkedFrom(path).filter((p) => !p.startsWith('/guides/'))).not.toEqual([]);
});

test.each(['/how-it-works/', '/pricing/'])('%s is linked from a page body', (path) => {
  expect(linkedFrom(path)).not.toEqual([]);
});

test('the guide on restricted numbers has at least two pages linking to it', () => {
  expect(linkedFrom('/guides/why-whatsapp-restricts-numbers/').length).toBeGreaterThanOrEqual(2);
});
