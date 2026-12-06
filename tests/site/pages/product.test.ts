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

  it('shows at least six screenshots, each with real alt text', () => {
    const page = loadPages().find((p) => p.path === '/product/')!;
    const imgs = page.root.querySelectorAll('[data-shot] img');
    expect(imgs.length).toBeGreaterThanOrEqual(6);
    for (const img of imgs) {
      expect((img.getAttribute('alt') ?? '').trim().length, img.getAttribute('src') ?? '').toBeGreaterThan(20);
    }
  });

  it('says the team words exactly and nothing about roles', () => {
    const page = loadPages().find((p) => p.path === '/product/')!;
    const team = page.root.querySelector('[data-section="team"]')!;
    expect(team.structuredText.replace(/\s+/g, ' ')).toContain('Sales sees sales. Support sees support. The owner sees everything.');
    expect(team.querySelectorAll('img').length).toBe(0);
    expect(page.text).not.toMatch(/\b(Admin|Agent|Supervisor)\b/);
  });
});
