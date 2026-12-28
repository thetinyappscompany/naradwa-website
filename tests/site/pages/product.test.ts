import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

describe('/product/', () => {
  it('has the brief\'s sections, in order, and its links', () => {
    expectPage('/product/', {
      sections: [
        'intro', 'arrives', 'owner', 'private', 'reply', 'resolved', 'look-back',
        'numbers', 'groups', 'team', 'routine', 'phone', 'closing',
      ],
      mustLink: ['/whatsapp-group-management/', '/integrations/'],
    });
  });

  it('shows exactly six screenshots, each with real alt text', () => {
    const page = loadPages().find((p) => p.path === '/product/')!;
    const imgs = page.root.querySelectorAll('[data-shot] img');
    expect(imgs.length).toBe(6);
    for (const img of imgs) {
      expect((img.getAttribute('alt') ?? '').trim().length, img.getAttribute('src') ?? '').toBeGreaterThan(20);
    }
  });

  it('describes each picture as it now is', () => {
    const page = loadPages().find((p) => p.path === '/product/')!;
    const alts = page.root.querySelectorAll('[data-shot] img').map((i) => i.getAttribute('alt') ?? '');
    const alt = (re: RegExp) => alts.find((a) => re.test(a)) ?? '';
    // The inbox: whose chat is open, and what the details beside it show.
    expect(alt(/^The NaradWa inbox on a laptop/)).toMatch(/Meera Iyer's chat/);
    expect(alt(/^The NaradWa inbox on a laptop/)).toMatch(/an open deal of Rs 2,60,000, Rs 0 outstanding/);
    // The group: the menu, and the member count beside it.
    expect(alt(/Pune Distributors group, with/)).toMatch(/Reply as/);
    expect(alt(/Pune Distributors group, with/)).toMatch(/five members/);
    // The phone: the list ends on Sana Khan's chat, and the bar is today's.
    expect(alt(/on a phone/)).toMatch(/Sana Khan, with Inbox, Insights, Helpdesk, CRM and More/);
    // Home became the Today tab of Insights in 0.15.0.
    expect(alt(/^The Today tab in Insights/)).toMatch(/waiting for reply/);
    expect(alts.some((a) => /Home/.test(a))).toBe(false);
    // The saved-reply picture is gone.
    expect(alts.some((a) => /saved replies/i.test(a))).toBe(false);
  });

  it('says whose view the main picture is and what others read', () => {
    const page = loadPages().find((p) => p.path === '/product/')!;
    const cap = page.root.querySelector('[data-section="intro"] figcaption');
    expect(cap?.text ?? '').toContain(
      "Here the signed-in teammate can see Meera's deals and unpaid amount. For someone without that access in the CRM or ERPNext, the amounts read Hidden.",
    );
  });

  it('names the phone for the voice note, or says nothing of voice notes', () => {
    const page = loadPages().find((p) => p.path === '/product/')!;
    const lines = page.root.querySelectorAll('li, p').map((n) => n.text);
    for (const line of lines.filter((l) => /voice note/i.test(l))) {
      expect(line).toMatch(/Android/);
    }
  });

  it('says the team words exactly, then the roles and hiding a chat', () => {
    const page = loadPages().find((p) => p.path === '/product/')!;
    const team = page.root.querySelector('[data-section="team"]')!;
    const words = team.structuredText.replace(/\s+/g, ' ').trim().replace(/^Team and access\s*/, '');
    expect(words).toBe(
      'Sales sees sales. Support sees support. The owner sees everything. ' +
        'Give each person a role: Admin, Manager, Agent or Moderator, or make your own. ' +
        'An admin, or a role given that right, can hide a chat nobody needs to see. It comes back when the customer writes. ' +
        'Only an admin can erase a hidden chat for good.',
    );
    expect(team.querySelectorAll('img').length).toBe(0);
    // Supervisor was never a role of the product.
    expect(page.text).not.toMatch(/\bSupervisor\b/);
    // The team's reply times are for admins and managers only, and the page says so.
    const look = page.root.querySelector('[data-section="look-back"]')!.text.replace(/\s+/g, ' ');
    expect(look).toMatch(/Admins and managers also see how long customers usually wait/);
  });
});

it('no headline suggests a pace makes sending safe, and each alert is told once', () => {
  const page = loadPages().find((p) => p.path === '/product/')!;
  const main = page.root.querySelector('main')!.text.replace(/\s+/g, ' ');
  expect(main).not.toMatch(/safe pace/i);
  expect(page.root.querySelector('[data-section="routine"] h2')!.text).toMatch(/paced/);
  expect(main).not.toContain('Phone alerts for new messages');
  expect(main).toContain('by default stays quiet at night');
  expect(main).toContain('It is not for cold lists.');
  expect(main).not.toMatch(/nobody (replies twice|forgets)/);
});

describe('waiting marks follow the product (chapter 04: the pill shows only after a waiting alert)', () => {
  const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
  it('the product page ties the wait shown on the row to the waiting alert', () => {
    const text = squash(loadPages().find((p) => p.path === '/product/')!.text);
    expect(text).not.toContain('The inbox shows how long Aakash has waited for a reply from a person: 12 min, then 2 h.');
    expect(text).toContain('Then the row shows the wait: 12 minutes, later 2 hours.');
    expect(text).toMatch(/waiting alert/);
  });
  it('the product claims row says the same', () => {
    const claims = readFileSync('docs/claims/product.md', 'utf8');
    expect(claims).not.toContain('The inbox shows how long the customer has waited for a person\'s reply, in minutes then hours |');
    expect(claims).toMatch(/only after a waiting alert/);
  });
  it('the kit lab page shows no wait on a chat without an alert', () => {
    const src = readFileSync('src/pages/lab/kit/[view].astro', 'utf8');
    expect(src).not.toContain('<td>11 min</td>');
  });
});
