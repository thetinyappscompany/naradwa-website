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
const line1 = (name: string) =>
  demoMessage({ name, company: 'c', teamSize: '1', goodTime: 't' }, 'Home').split('\n')[1];
test('a whitespace-only field is treated like an empty field', () => {
  const a = demoMessage({ name: ' \n\t ', company: 'c', teamSize: '1', goodTime: 't' }, 'Home');
  const b = demoMessage({ name: '', company: 'c', teamSize: '1', goodTime: 't' }, 'Home');
  expect(a).toBe(b);
  expect(a.split('\n')[1]).toBe('Name: ');
});
test('120 characters are kept whole and 121 are cut to 120', () => {
  expect(line1('x'.repeat(120))).toBe('Name: ' + 'x'.repeat(120));
  expect(line1('x'.repeat(121))).toBe('Name: ' + 'x'.repeat(120));
});
test('a cap that lands after a space leaves no trailing space', () => {
  expect(line1('x'.repeat(119) + ' y')).toBe('Name: ' + 'x'.repeat(119));
});
