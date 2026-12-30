import { expect, test } from 'vitest';
import { priceFor, priceMessage, rs } from '../../src/data/prices';

// The worked examples on the founder's price sheet of 2026-12-30.
test.each([
  [1, 'Rs 2,499', 'Rs 24,990'],
  [2, 'Rs 4,498', 'Rs 44,980'],
  [5, 'Rs 10,495', 'Rs 1,04,950'],
])('%i numbers cost %s a month and %s a year', (n, month, year) => {
  expect(rs(priceFor(n))).toBe(month);
  expect(rs(priceFor(n, true))).toBe(year);
});

test('there is no listed price outside 1 to 10 numbers', () => {
  expect(priceFor(10)).toBe(20490);
  for (const n of [0, 11, 1.5]) expect(() => priceFor(n)).toThrow(RangeError);
});

test('the message names the choice', () => {
  expect(priceMessage(1, false)).toContain('1 WhatsApp number and would pay monthly');
  expect(priceMessage(3, true)).toContain('3 WhatsApp numbers and would pay yearly');
});
