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
