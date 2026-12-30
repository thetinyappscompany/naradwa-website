// Words and claims the site must never make. Read by src/lib/never-say.ts.
// Paths are full page paths. A path ending in `*` matches by prefix.

import { answer } from './answers';

export interface Strip {
  /** Text removed before the pattern is tested. */
  re: RegExp;
  /** Strip only on these paths. Omit to strip on every page. */
  paths?: string[];
}

export interface Pattern {
  re: RegExp;
  /** Pages where this pattern is allowed. Omit for none. */
  allow?: string[];
  strip?: Strip[];
}

export interface Rule {
  name: string;
  patterns: Pattern[];
}

const G1 = '/guides/whatsapp-business-multiple-users/';
const G2 = '/guides/whatsapp-business-more-than-4-devices/';
const G3 = '/guides/whatsapp-app-vs-api-vs-shared-inbox/';
const G4 = '/guides/manage-whatsapp-groups-as-a-team/';
const G6 = '/guides/why-whatsapp-restricts-numbers/';
const HC = '/how-naradwa-connects/';
const GR = '/whatsapp-group-management/';

const officialPages = ['/', HC, GR, '/for/*', '/guides/', G1, G2, G3, G4, G6];
const legalPages = ['/terms/', '/privacy/'];

/** A shared answer's exact words, so a word may be allowed inside that answer and nowhere else. */
const answerText = (id: string) => new RegExp(answer(id).a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');

export const neverSay: Rule[] = [
  {
    name: 'official',
    patterns: [
      { re: /\bofficial(ly)?\b/i, allow: officialPages },
      { re: /\bAPI\b/, allow: officialPages },
    ],
  },
  {
    name: 'partner',
    patterns: [{ re: /\b(whatsapp|meta)\s+(business\s+)?partner\b/i }, { re: /green tick/i }],
  },
  { name: 'verified', patterns: [{ re: /\bverified\b/i, allow: [G2] }] },
  {
    name: 'safe-claims',
    patterns: [
      {
        re: /\bno[- ]ban\b|\bban[- ]proof|\banti[- ]ban|100% safe|\bunlimited\b|\bguarantee/i,
        strip: [{ re: /Unlimited users/g }],
      },
    ],
  },
  {
    name: 'bulk',
    patterns: [
      {
        re: /\bbulk\b/i,
        allow: [HC, G3, G6],
        // Home and the trade pages may print it only in the approved answer on banned numbers.
        strip: [{ re: answerText('restricted'), paths: ['/', '/for/*'] }],
      },
    ],
  },
  { name: 'blast', patterns: [{ re: /\bblast|mass messag/i }] },
  {
    name: 'not-built',
    patterns: [
      { re: /\bAI\b/ },
      { re: /chatbot/i },
      { re: /\breports?\b/i, allow: [G6] },
      { re: /\banalytics\b/i, allow: ['/privacy/'] },
      { re: /\bwebhooks?\b/i },
      { re: /\bexport(s|ed|ing)?\s+((all|of|your|the)\s+)*(chats?|data|contacts?|messages?|conversations?|history)\b/i },
      { re: /\bexport to\b/i },
    ],
  },
  {
    name: 'price',
    patterns: [
      // "free" is about WhatsApp's own free messages on the guides, and the pre-launch offer on Home and Pricing.
      { re: /\bfree\b/i, allow: ['/', '/pricing/', G1, G2, G3] },
      { re: /\btrial\b/i },
      // A limit on people stays in the product, so it may become a price later (founder, 2026-12-30).
      { re: /\bper (person|user|seat)\b/i },
    ],
  },
  {
    // There is no store app: "Works on phone and laptop, with alerts".
    name: 'store-app',
    patterns: [{ re: /\b(phone|android|iphone|ios) app\b/i }],
  },
  {
    name: 'rivals',
    patterns: [
      {
        re: /\b(periskope|cooby|timelines\s?ai|wati|interakt|aisensy|doubletick|gallabox|zoko|delightchat|respond\.io|trengo|callbell|sleekflow|wassenger|eazybe|rocketsend|waapi|whapi)\b/i,
      },
    ],
  },
  { name: 'privacy-selling', patterns: [{ re: /deleted messages|view[- ]once/i }] },
  {
    name: 'frappe',
    patterns: [
      {
        re: /\bFrappe\b/,
        allow: legalPages,
        strip: [
          { re: /Built with the Frappe Framework\./g },
          { re: /Frappe (CRM|Helpdesk)/g, paths: ['/integrations/'] },
        ],
      },
    ],
  },
  {
    name: 'setup',
    patterns: [{ re: /\bwe (host|set ?up)\b|\bhosted\b|Frappe Cloud/i, allow: legalPages }],
  },
  { name: 'spelling', patterns: [{ re: /Whatsapp|whatsapp|WhatsAPP|\bWA\b/ }] },
  { name: 'dash', patterns: [{ re: /—/ }] },
  { name: 'wa-meaning', patterns: [{ re: /Wa"?\s+(stands for|is|means)\s+WhatsApp/i }] },
  { name: 'limits', patterns: [{ re: /150 (messages )?a day|15\s?[–-]\s?45 seconds/ }] },
  { name: 'misc', patterns: [{ re: /works offline|hide (customer )?numbers/i }] },
  // Amounts are written "Rs 45,000" (docs/claims/README.md).
  { name: 'rupee-sign', patterns: [{ re: /₹/ }] },
];
