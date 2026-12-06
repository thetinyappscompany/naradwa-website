import { expect, test } from 'vitest';
import { findBanned } from '../../src/lib/never-say';
import { loadPages } from './dist';

test.each(loadPages())('$path has no banned words', (p) => {
  expect(findBanned(p.text, p.path)).toEqual([]);
});
