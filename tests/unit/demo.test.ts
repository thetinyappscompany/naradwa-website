import { expect, test } from 'vitest';
import { demoMessage } from '../../src/lib/demo';

test('demoMessage keeps Hindi, emoji and &, one line per field', () => {
  const m = demoMessage({ name: 'राहुल 👍', company: 'A & B\nTraders', teamSize: '12', goodTime: 'kal 4 baje' }, 'Contact page');
  expect(m).toBe("Hi, I'd like a demo of NaradWa.\nName: राहुल 👍\nCompany: A & B Traders\nTeam size: 12\nGood time: kal 4 baje\n(Demo form, Contact page)");
});
test('demoMessage caps each field at 120 characters', () => {
  const m = demoMessage({ name: 'x'.repeat(500), company: 'c', teamSize: '1', goodTime: 't' }, 'Home');
  expect(m.split('\n')[1]).toBe('Name: ' + 'x'.repeat(120));
});
test('the cap never cuts an emoji in half', () => {
  const m = demoMessage({ name: '👍'.repeat(200), company: 'c', teamSize: '1', goodTime: 't' }, 'Home');
  expect(m.split('\n')[1]).toBe('Name: ' + '👍'.repeat(120));
});
