import { expect, test } from 'vitest';
import { isoDate, longDate } from '../../src/lib/dates';

test('longDate', () => {
  expect(longDate(new Date('2026-12-06T00:00:00Z'))).toBe('6 December 2026');
  // Late on 13 May in UTC is already 14 May in India: the date is read in UTC, so every build agrees.
  expect(longDate(new Date('2027-05-13T23:30:00Z'))).toBe('13 May 2027');
});

test('isoDate', () => {
  expect(isoDate(new Date('2026-12-06T00:00:00Z'))).toBe('2026-12-06');
  expect(isoDate(new Date('2027-05-13T23:30:00Z'))).toBe('2027-05-13');
});
