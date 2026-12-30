import { expect, test } from 'vitest';
import { answer } from '../../src/data/answers';
import { findBanned } from '../../src/lib/never-say';

const G1 = '/guides/whatsapp-business-multiple-users/';
const G2 = '/guides/whatsapp-business-more-than-4-devices/';
const G3 = '/guides/whatsapp-app-vs-api-vs-shared-inbox/';
const G4 = '/guides/manage-whatsapp-groups-as-a-team/';
const G6 = '/guides/why-whatsapp-restricts-numbers/';
const HC = '/how-naradwa-connects/';
const GR = '/whatsapp-group-management/';

const rules = (text: string, path: string) => findBanned(text, path).map((h) => h.rule);

test('"official" is banned on a product page and allowed on the honest page', () => {
  expect(findBanned('the official tool', '/product/')[0].rule).toBe('official');
  expect(findBanned('not the official WhatsApp Business API', '/how-naradwa-connects/')).toEqual([]);
});
test('official and API are allowed on the listed pages only', () => {
  for (const p of ['/', HC, GR, '/for/dispatch/', '/guides/', G1, G2, G3, G4, G6]) {
    expect(findBanned('officially, the API', p)).toEqual([]);
  }
  expect(rules('officially', '/pricing/')).toEqual(['official']);
  expect(rules('the API', '/pricing/')).toEqual(['official']);
  expect(rules('the api', '/pricing/')).toEqual([]);
});
test('partner and green tick are banned everywhere', () => {
  for (const p of ['/', HC, G2]) {
    expect(rules('a WhatsApp Business partner', p)).toEqual(['partner']);
    expect(rules('a Meta partner', p)).toEqual(['partner']);
    expect(rules('the green tick', p)).toEqual(['partner']);
  }
  expect(rules('our partners', '/')).toEqual([]);
});
test('verified is allowed on guide 2 only', () => {
  expect(rules('Meta Verified costs money', '/')).toEqual(['verified']);
  expect(findBanned('Meta Verified costs money', G2)).toEqual([]);
});
test('safe claims are banned everywhere', () => {
  for (const t of ['no ban', 'ban-proof', 'anti ban', '100% safe', 'unlimited chats', 'we guarantee']) {
    expect(rules(t, '/')).toEqual(['safe-claims']);
    expect(rules(t, G6)).toEqual(['safe-claims']);
  }
});
test('only the approved words may say unlimited, and no store app is claimed', () => {
  expect(findBanned('Unlimited users on every plan.', '/pricing/')).toEqual([]);
  expect(rules('unlimited numbers', '/pricing/')).toEqual(['safe-claims']);
  for (const t of ['our phone app', 'an Android app', 'iPhone app']) expect(rules(t, '/')).toEqual(['store-app']);
});
test('bulk is allowed on the honest page, guide 3 and guide 6', () => {
  expect(rules('bulk sending', '/pricing/')).toEqual(['bulk']);
  for (const p of [HC, G3, G6]) expect(findBanned('bulk sending', p)).toEqual([]);
});
test('on the home page and the industry pages bulk passes only inside the approved answer', () => {
  const approved = answer('restricted').a;
  for (const p of ['/', '/for/ca-firms/']) {
    expect(findBanned(`Can my number get banned? ${approved} More.`, p)).toEqual([]);
    expect(rules('Someone allowed to send bulk messages can post one notice', p)).toEqual(['bulk']);
    expect(rules(`${approved} We send bulk messages.`, p)).toEqual(['bulk']);
  }
  expect(rules(approved, '/pricing/')).toEqual(['bulk']);
});
test('blast and mass messaging are banned everywhere', () => {
  expect(rules('blast your list', '/')).toEqual(['blast']);
  expect(rules('mass messaging', G6)).toEqual(['blast']);
});
test('AI is matched as a whole word, case-sensitively', () => {
  expect(findBanned('AI replies', '/')).toHaveLength(1);
  expect(findBanned('said again, it is plain', '/')).toEqual([]);
});
test('features that are not built stay banned, with their small allowances', () => {
  expect(rules('a chatbot', G6)).toEqual(['not-built']);
  expect(rules('webhooks', '/')).toEqual(['not-built']);
  expect(rules('an export to Excel', '/')).toEqual(['not-built']);
  expect(rules('export your chats', '/privacy/')).toEqual(['not-built']);
  expect(rules('reports', '/')).toEqual(['not-built']);
  expect(findBanned('reports', G6)).toEqual([]);
  expect(rules('analytics', G6)).toEqual(['not-built']);
  expect(findBanned('analytics', '/privacy/')).toEqual([]);
  expect(rules('reports', '/privacy/')).toEqual(['not-built']);
});
test('free is allowed on guides 1 to 3, Home and Pricing; trial and a price per person are banned everywhere', () => {
  expect(rules('free', '/product/')).toEqual(['price']);
  expect(rules('you never pay per person', '/pricing/')).toEqual(['price']);
  for (const p of ['/', '/pricing/', G1, G2, G3]) {
    expect(findBanned('free', p)).toEqual([]);
    expect(rules('a trial', p)).toEqual(['price']);
  }
  expect(rules('free', G4)).toEqual(['price']);
});
test('rival names are banned everywhere', () => {
  for (const t of ['Periskope', 'Wati', 'TimelinesAI', 'respond.io', 'Interakt']) {
    expect(rules(`try ${t} instead`, '/')).toEqual(['rivals']);
  }
});
test('privacy-selling words are banned', () => {
  expect(rules('see deleted messages', '/privacy/')).toEqual(['privacy-selling']);
  expect(rules('view-once photos', '/')).toEqual(['privacy-selling']);
});
test('the footer credit is exempt but other Frappe mentions are not', () => {
  expect(findBanned('Built with the Frappe Framework.', '/')).toEqual([]);
  expect(findBanned('runs on Frappe', '/')[0].rule).toBe('frappe');
  expect(findBanned('Frappe CRM and Frappe Helpdesk', '/integrations/')).toEqual([]);
  expect(findBanned('Frappe is great', '/integrations/')[0].rule).toBe('frappe');
  expect(rules('Frappe CRM', '/product/')).toEqual(['frappe']);
  expect(findBanned('Frappe', '/terms/')).toEqual([]);
  expect(findBanned('Frappe', '/privacy/')).toEqual([]);
});
test('setup and hosting words are allowed only in the legal pages', () => {
  for (const t of ['we host it', 'we set up your site', 'it is hosted', 'on Frappe Cloud']) {
    expect(rules(t, '/pricing/')).toContain('setup');
  }
  expect(findBanned('we host it, hosted on Frappe Cloud', '/terms/')).toEqual([]);
  expect(findBanned('we setup the site', '/privacy/')).toEqual([]);
});
test('spelling and long dashes are banned everywhere', () => {
  expect(findBanned('Message us on Whatsapp', '/terms/')[0].rule).toBe('spelling');
  expect(findBanned('fast — and simple', '/privacy/')[0].rule).toBe('dash');
});
test('spelling catches whatsapp, WhatsAPP and WA but not WhatsApp or NaradWa', () => {
  expect(rules('whatsapp', '/')).toEqual(['spelling']);
  expect(rules('WhatsAPP', '/')).toEqual(['spelling']);
  expect(rules('the WA number', '/')).toEqual(['spelling']);
  expect(findBanned('WhatsApp and NaradWa', '/')).toEqual([]);
});
test('the meaning of Wa is never given', () => {
  expect(rules('Wa stands for WhatsApp', '/about/')).toEqual(['wa-meaning']);
  expect(rules('Wa is WhatsApp', '/about/')).toEqual(['wa-meaning']);
  expect(rules('Wa" means WhatsApp', '/about/')).toEqual(['wa-meaning']);
});
test('sending limits are never quoted', () => {
  expect(rules('150 messages a day', '/')).toEqual(['limits']);
  expect(rules('150 a day', '/')).toEqual(['limits']);
  expect(rules('wait 15 – 45 seconds', '/')).toEqual(['limits']);
  expect(rules('wait 15-45 seconds', '/')).toEqual(['limits']);
});
test('misc claims are banned', () => {
  expect(rules('it works offline', '/')).toEqual(['misc']);
  expect(rules('hide customer numbers', '/')).toEqual(['misc']);
  expect(rules('hide numbers', '/')).toEqual(['misc']);
});
test('a hit carries the rule and about 60 characters around the match', () => {
  const text = 'a'.repeat(100) + ' blast ' + 'b'.repeat(100);
  const hits = findBanned(text, '/');
  expect(hits).toHaveLength(1);
  expect(hits[0].rule).toBe('blast');
  expect(hits[0].excerpt).toContain('blast');
  expect(hits[0].excerpt.length).toBeLessThanOrEqual(70);
  expect(hits[0].excerpt.length).toBeGreaterThanOrEqual(50);
});
test('every match is reported, one hit each', () => {
  expect(findBanned('blast and blast', '/')).toHaveLength(2);
});
test('the exact footer lines and button labels never trigger a rule, on any path', () => {
  const lines = [
    'NaradWa is a product of The Tiny Apps Company.',
    'NaradWa is an independent product of The Tiny Apps Company. It is not affiliated with, endorsed by or sponsored by WhatsApp or Meta. WhatsApp is a trademark of its owner.',
    'Built with the Frappe Framework.',
    'Chat on WhatsApp',
    'Book a demo',
    'Talk to us to get started',
  ];
  for (const p of ['/', '/product/', '/pricing/', '/integrations/', '/terms/', '/privacy/', '/404/', G6, '/for/dispatch/']) {
    for (const l of lines) expect(findBanned(l, p)).toEqual([]);
    expect(findBanned(lines.join('\n'), p)).toEqual([]);
  }
});

test('"no ban" is a whole phrase, not the start of "bank" or "banner"', () => {
  for (const t of ['no bank', 'no banner', 'no bandwidth']) expect(findBanned(t, '/')).toEqual([]);
  for (const t of ['no ban', 'no-ban', 'No Ban']) expect(rules(t, '/')).toEqual(['safe-claims']);
});
test('rival names match whole words only', () => {
  for (const t of ['Swati', 'Kotwati']) expect(findBanned(`ask ${t} today`, '/')).toEqual([]);
  for (const t of ['Wati', 'WATI', 'Periskope', 'TimelinesAI', 'Timelines AI', 'respond.io']) {
    expect(rules(`ask ${t} today`, '/')).toContain('rivals');
  }
});
test('export the feature is banned, export the trade word is not', () => {
  for (const t of ['export shipments', 'import-export firm', 'exports to Dubai every month', 'an export house']) {
    expect(findBanned(t, '/')).toEqual([]);
  }
  for (const t of ['export your chats', 'Export data', 'exporting the conversations', 'export to Excel']) {
    expect(rules(t, '/')).toEqual(['not-built']);
  }
});
test('export catches several small words in a row before the thing exported', () => {
  for (const t of ['export all your chats', 'export of your chats', 'export all the data', 'exports all of your messages']) {
    expect(rules(t, '/')).toEqual(['not-built']);
  }
});
test('ban-proof and anti-ban are whole words, not the end of urban', () => {
  for (const t of ['urban proof', 'suburban proofing', 'urban-proof']) expect(findBanned(t, '/')).toEqual([]);
  for (const t of ['ban-proof', 'ban proof', 'anti ban', 'anti-ban']) expect(rules(t, '/')).toEqual(['safe-claims']);
});
test('the rupee sign is never used, because the body font has no glyph for it', () => {
  for (const p of ['/', '/pricing/', '/terms/', G6]) expect(rules('₹45,000 a year', p)).toEqual(['rupee-sign']);
  expect(findBanned('Rs 45,000 a year', '/pricing/')).toEqual([]);
});
