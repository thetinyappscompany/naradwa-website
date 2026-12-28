import { expect, test } from 'vitest';
import { goLiveBlanks } from '../../src/lib/golive';
import { site } from '../../src/site.config';

const ready = {
  salesWhatsApp: '910000000000',
  email: 'hello@example.com',
  legal: { countingTool: 'A tool', webHost: 'A host', grievanceOfficer: 'A person', governingLaw: 'A law' },
  analytics: { provider: 'a-tool' },
  legalReviewed: true,
};

test('nothing is reported when all is filled in and the lawyer has read the pages', () => {
  expect(goLiveBlanks(ready)).toEqual([]);
});
test('the four blanks printed inside the legal pages are reported', () => {
  const legal = { countingTool: 'TODO:a', webHost: 'TODO:b', grievanceOfficer: 'TODO:c', governingLaw: 'TODO:d' };
  expect(goLiveBlanks({ ...ready, legal })).toEqual([
    'legal.countingTool', 'legal.webHost', 'legal.grievanceOfficer', 'legal.governingLaw',
  ]);
});
test('no counting tool, no legal read and no sales number each stop go-live', () => {
  expect(goLiveBlanks({ ...ready, analytics: { provider: 'none' } })).toEqual(['analytics: none']);
  expect(goLiveBlanks({ ...ready, legalReviewed: false })).toEqual(['legalReviewed: false']);
  expect(goLiveBlanks({ ...ready, salesWhatsApp: '' })).toEqual(['salesWhatsApp']);
  expect(goLiveBlanks({ ...ready, salesWhatsApp: 'TODO:sales-number' })).toEqual(['salesWhatsApp']);
});
test('the settings file holds the four blanks and the lawyer switch', () => {
  expect(Object.keys(site.legal)).toEqual(['countingTool', 'webHost', 'grievanceOfficer', 'governingLaw']);
  expect(typeof site.legalReviewed).toBe('boolean');
});
