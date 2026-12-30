// Honest answers to the questions buyers ask, reused word for word on several pages
// (home, /how-naradwa-connects/, the industry pages). Source: chapter 18 of the product
// document, "Honest answers to hard questions". Outside facts follow docs/facts-sheet.md.
// Each answer has a row in docs/claims/answers.md.

export interface Answer {
  id: string;
  q: string;
  a: string;
  /** The product-document chapter the answer comes from. */
  chapter: string;
}

const CH18 = '18-marketing-and-sales-messages';

export const ANSWERS: Answer[] = [
  {
    id: 'official',
    q: 'Is this the official WhatsApp API?',
    a: 'No. NaradWa links your number the way WhatsApp Web does. So you keep your number, your groups and your chats, and WhatsApp charges no per-message fee on this route. It also means you do not get approved message templates.',
    chapter: CH18,
  },
  {
    id: 'restricted',
    q: 'Can my number get banned?',
    a: 'WhatsApp can restrict any number that sends bulk or automated messages, with any tool. NaradWa is built for conversations with customers. Its automatic messages are paced, limited per day, quiet at night, and can be paused with one switch. Use a dedicated business number, and chat normally for the first week or two on a new number.',
    chapter: CH18,
  },
  {
    id: 'phone-on',
    q: 'Does the phone need to stay on?',
    a: 'Yes. The phone that owns the number must stay switched on and open WhatsApp from time to time, just as with WhatsApp Web.',
    chapter: CH18,
  },
  {
    id: 'data',
    q: 'Where is our data kept?',
    a: "In your company's own NaradWa, not on anyone's handset. Your customer history belongs to the company.",
    chapter: CH18,
  },
  {
    id: 'access',
    q: 'Can every agent see every chat?',
    a: 'No. Each person sees only what you allow. Sales sees sales. Support sees support. The owner sees everything. When you assign a chat to someone, or bring them into it, they can see that chat.',
    chapter: CH18,
  },
  {
    id: 'needs-erp',
    q: 'Do we need ERPNext, a CRM or a helpdesk?',
    a: 'No. NaradWa works alone. Helpdesk, CRM and ERPNext connect when those apps run on the same set-up as NaradWa, so talk to us first if any of them runs somewhere else.',
    chapter: CH18,
  },
  {
    id: 'groups',
    q: 'Does it work with our WhatsApp groups?',
    a: 'Yes, including groups that several of your numbers are in. Such a group shows as one chat, and you choose which number replies.',
    chapter: CH18,
  },
  {
    id: 'outage',
    q: 'What if our internet or NaradWa is down for a while?',
    a: 'After a short outage, messages that waited at WhatsApp come in when the connection returns. A very long gap is different: if the phone that owns the number stays unused for about two weeks, WhatsApp logs the link out. Then you scan the QR code again.',
    chapter: CH18,
  },
  {
    id: 'numbers-users',
    q: 'How many numbers and team members can we add?',
    a: 'Unlimited users on every plan. Our price list goes up to 10 WhatsApp numbers; for more, message us.',
    chapter: CH18,
  },
];

/** The answer with this id. Throws if there is none, so a page never prints a gap. */
export function answer(id: string): Answer {
  const found = ANSWERS.find((x) => x.id === id);
  if (!found) throw new Error(`No answer with id "${id}"`);
  return found;
}
