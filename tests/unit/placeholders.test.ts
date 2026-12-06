import { expect, test } from 'vitest';
import { findPlaceholders, isPlaceholder, isPlaceholderNumber, shown } from '../../src/lib/placeholders';

test('findPlaceholders lists nested TODO values', () => {
  expect(findPlaceholders({ a: 'TODO:x', b: { c: 'ok', d: 'TODO:y' } })).toEqual(['a', 'b.d']);
});
test('isPlaceholder checks the TODO: prefix', () => {
  expect(isPlaceholder('TODO:x')).toBe(true);
  expect(isPlaceholder('x TODO:')).toBe(false);
});
test('shown never prints a placeholder', () => {
  expect(shown('TODO:email', 'email')).toBe('[email to be added]');
  expect(shown('hello@example.com', 'email')).toBe('hello@example.com');
});
test('a number with no digits still counts as a placeholder', () => {
  expect(isPlaceholderNumber('TODO:sales-number')).toBe(true);
  expect(isPlaceholderNumber('')).toBe(true);
  expect(isPlaceholderNumber('+ -')).toBe(true);
  expect(isPlaceholderNumber('+91 98765-43210')).toBe(false);
});
