import { expect, test } from 'vitest';
import { readBaseTitle, withoutBrand } from '../../src/lib/og-title';

test('reads the title given to Base', () => {
  expect(readBaseTitle('<Base\n  title="Pricing"\n  description="x"\n>', '/pricing/')).toBe('Pricing');
});
test('does not pick a data-title or other longer attribute name', () => {
  expect(() => readBaseTitle('<Base data-title="Wrong" description="x">', '/x/')).toThrow(/\/x\//);
  expect(readBaseTitle('<Base data-title="Wrong"\n  title="Right">', '/x/')).toBe('Right');
});
test('decodes entities', () => {
  expect(readBaseTitle('<Base title="Q &amp; A &quot;now&quot; it&#39;s&nbsp;here">', '/x/')).toBe('Q & A "now" it\'s here');
});
test('a missing title throws and names the page', () => {
  expect(() => readBaseTitle('<Base description="x">', '/lost/')).toThrow(/\/lost\//);
});
test('the brand suffix is dropped', () => {
  expect(withoutBrand('How NaradWa works | NaradWa')).toBe('How NaradWa works');
  expect(withoutBrand('Pricing')).toBe('Pricing');
});
