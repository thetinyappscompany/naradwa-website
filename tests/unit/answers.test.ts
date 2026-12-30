import { PRICE } from '../../src/data/prices';
import { expect, test } from 'vitest';
import { ANSWERS, answer } from '../../src/data/answers';
import { findBanned } from '../../src/lib/never-say';

// The chapter files of the product document (NaradWa repository, docs/product/).
const CHAPTERS = [
  '01-product-overview',
  '02-how-it-works',
  '03-numbers-and-connection',
  '04-inbox-and-chats',
  '05-messaging',
  '06-groups',
  '07-contacts-and-people',
  '08-team-roles-and-access',
  '09-automation-and-bulk',
  '10-integrations',
  '11-phone-app-and-notifications',
  '12-settings-reference',
  '13-errors-and-limits',
  '14-lesser-known-features',
  '15-feature-links-map',
  '16-technical-reference',
  '17-roadmap-and-open-items',
  '18-marketing-and-sales-messages',
  '19-glossary',
];

const IDS = ['official', 'restricted', 'phone-on', 'data', 'access', 'needs-erp', 'groups', 'outage', 'numbers-users'];

test('the nine answers, in order, with no duplicates', () => {
  expect(ANSWERS.map((x) => x.id)).toEqual(IDS);
  expect(new Set(ANSWERS.map((x) => x.id)).size).toBe(IDS.length);
});

test.each(ANSWERS)('$id: question and answer pass the never-say check on the honest page', ({ q, a }) => {
  expect(findBanned(q, '/how-naradwa-connects/')).toEqual([]);
  expect(findBanned(a, '/how-naradwa-connects/')).toEqual([]);
});

test.each(ANSWERS)('$id: no version number, rupee sign or long dash', ({ q, a }) => {
  for (const text of [q, a]) {
    expect(text).not.toMatch(/\b\d+\.\d+(\.\d+)?\b/);
    expect(text).not.toContain('₹');
    expect(text).not.toMatch(/[—–]/);
  }
});

test.each(ANSWERS)('$id: names a real chapter of the product document', ({ chapter }) => {
  expect(typeof chapter).toBe('string');
  expect(chapter.length).toBeGreaterThan(0);
  expect(CHAPTERS).toContain(chapter);
});

test.each(ANSWERS)('$id: answer is at most about 60 words and the question ends with a question mark', ({ q, a }) => {
  expect(a.trim().split(/\s+/).length).toBeLessThanOrEqual(60);
  expect(q.trim().endsWith('?')).toBe(true);
});

test('the official answer starts with No.', () => {
  expect(answer('official').a.startsWith('No.')).toBe(true);
});

test('data and needs-erp open with the founder-approved words', () => {
  expect(answer('data').a.startsWith("In your company's own NaradWa, not on anyone's handset.")).toBe(true);
  expect(answer('needs-erp').a.startsWith('No. NaradWa works alone.')).toBe(true);
});

test('the inactivity log-out is "about two weeks", never a hard 14 days', () => {
  const all = ANSWERS.map((x) => x.a).join('\n');
  expect(all).not.toMatch(/\b14\b|fourteen/i);
});

test('restricted keeps to the source: the first week or two, not a few weeks', () => {
  expect(answer('restricted').a).toContain('first week or two');
  expect(answer('restricted').a).not.toContain('few weeks');
});

test('numbers-users agrees with the price list', () => {
  expect(answer('numbers-users').a).toBe(`Unlimited users on every plan. Our price list goes up to ${PRICE.maxNumbers} WhatsApp numbers; for more, message us.`);
});

test('answer() throws on an unknown id', () => {
  expect(() => answer('nope')).toThrow();
});
