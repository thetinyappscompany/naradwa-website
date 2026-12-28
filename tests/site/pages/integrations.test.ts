import { expect, test } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const page = () => loadPages().find((p) => p.path === '/integrations/')!;

test('/integrations/ has its sections in order', () => {
  expectPage('/integrations/', {
    sections: ['intro', 'helpdesk', 'crm', 'erpnext', 'works-alone', 'closing'],
    mustLink: ['/product/'],
  });
});

test('/integrations/ names Frappe CRM and Frappe Helpdesk in full', () => {
  expect(page().text).toContain('Frappe CRM');
  expect(page().text).toContain('Frappe Helpdesk');
});

test('/integrations/ has the agreed title', () => {
  expect(page().root.querySelector('title')?.text).toBe('Integrations: ERPNext, CRM, Helpdesk | NaradWa');
});

const count = (s: string, re: RegExp) => (s.match(new RegExp(re.source, 'g' + re.flags.replace('g', ''))) ?? []).length;

test('/integrations/ ERPNext heading says only what sits beside the chat (R43)', () => {
  const h2 = page().root.querySelector('[data-section="erpnext"] h2')!.text.replace(/\s+/g, ' ').trim();
  expect(h2).toBe('What the customer owes, beside the chat.');
  expect(page().text).not.toMatch(/Orders[^.]*beside the chat/);
});

test('/integrations/ claims no more than chapter 10 about statuses', () => {
  expect(page().text).not.toContain('never out of date');
  expect(page().text).toContain('each time the panel is drawn');
});

test('/integrations/ says each fact once', () => {
  expect(count(page().text, /by phone number/)).toBeLessThanOrEqual(1);
  expect(count(page().text, /agent's name|lead's owner/)).toBeLessThanOrEqual(1);
});

test('/integrations/ says what 0.14.0 does: roles, messages to the customer, same set-up only', () => {
  const text = page().text.replace(/\s+/g, ' ');
  expect(text).not.toContain('writes nothing more into CRM');
  expect(text).not.toContain('or opening one, needs a login there');
  // Where the work is done is told once for tickets and once for leads, in the two ledes.
  expect(count(text, /in Helpdesk or in NaradWa/)).toBe(1);
  expect(count(text, /in CRM or in NaradWa/)).toBe(1);
  expect(text).toContain('CRM changes only when someone on your team changes it.');
  expect(text).not.toMatch(/NaradWa's CRM screen|inside NaradWa/);
  expect(text).toContain("Each person's role decides whether they may open tickets, leads and deals. Opening an ERPNext record still needs an ERPNext login.");
  expect(count(text, /rating from 1 to 5/)).toBe(1);
  expect(text).toContain('Helpdesk, CRM and ERPNext connect when they run together with NaradWa, on the same set-up, so talk to us first if any of them runs somewhere else.');
  expect(text).not.toMatch(/same site as/);
});

test('/integrations/ says quiet hours are a default and linking needs CRM access', () => {
  expect(page().text).toMatch(/by default/);
  expect(page().text).toMatch(/with CRM access links/);
});
