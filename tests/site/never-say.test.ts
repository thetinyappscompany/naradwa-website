import { expect, test } from 'vitest';
import { findBanned } from '../../src/lib/never-say';
import { loadPages } from './dist';

const pages = loadPages();

test('the build has pages to check', () => {
  expect(pages.length).toBeGreaterThan(0);
});

test.each(pages)('$path has no banned words', (p) => {
  expect(findBanned(p.text, p.path)).toEqual([]);
});
