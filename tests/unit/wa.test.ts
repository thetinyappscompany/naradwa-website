import { expect, test } from 'vitest';
import { waLink } from '../../src/lib/wa';
import { demoMessage } from '../../src/lib/demo';
import { site } from '../../src/site.config';

test('waLink names the page', () => {
  expect(waLink('Pricing page', undefined, '919800000000')).toBe(
    'https://wa.me/919800000000?text=' + encodeURIComponent("Hi, I'd like to know more about NaradWa. (Pricing page)"));
});
test('a placeholder number gives a numberless link', () => {
  expect(waLink('Home', undefined, 'TODO:sales-number')).toMatch(/^https:\/\/wa\.me\/\?text=/);
});
test('custom text replaces the default text', () => {
  expect(waLink('Home', 'Namaste', '919800000000')).toBe('https://wa.me/919800000000?text=Namaste');
});
test('the number defaults to the sales number from settings', () => {
  expect(waLink('Home')).toBe(waLink('Home', undefined, site.salesWhatsApp));
});
test('a hand-typed number is reduced to digits', () => {
  expect(waLink('Home', undefined, '+91 98765-43210')).toContain('wa.me/919876543210?');
  expect(waLink('Home', undefined, '98765-43210')).toContain('wa.me/9876543210?');
});
test('a number with no digits gives a numberless link', () => {
  expect(waLink('Home', undefined, '')).toMatch(/^https:\/\/wa\.me\/\?text=/);
  expect(waLink('Home', undefined, '  - ')).toMatch(/^https:\/\/wa\.me\/\?text=/);
});
test('awkward demo text survives the link round trip', () => {
  const msg = demoMessage({ name: 'राहुल 👍', company: 'A & B #1 +50% Traders\nPune', teamSize: '12', goodTime: 'kal' }, 'Home');
  const text = new URL(waLink('Home', msg, '919800000000')).searchParams.get('text');
  expect(text).toBe(msg);
});
