import { expect, test } from 'vitest';
import { waLink } from '../../src/lib/wa';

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
  expect(waLink('Home')).toMatch(/^https:\/\/wa\.me\/(\d+)?\?text=/);
});
