import { expect, test } from 'vitest';
import { loadPages } from '../dist';
import { expectPage } from '../expect-page';

const PATH = '/contact/';
const page = () => loadPages().find((p) => p.path === PATH)!;

test('Contact has its sections in order', () => {
  expectPage(PATH, { sections: ['ways', 'demo', 'closing'] });
});

test('title is as the brief gives it', () => {
  expect(page().root.querySelector('title')?.text).toBe('Contact and demo | NaradWa');
});

test('email and phone are links, or bracketed placeholders', () => {
  const root = page().root;
  expect(root.querySelector('main a[href^="mailto:"]') ?? root.querySelector('main [data-placeholder="email"]')).not.toBeNull();
  expect(root.querySelector('main a[href^="tel:"]') ?? root.querySelector('main [data-placeholder="phone"]')).not.toBeNull();
});

test('the demo form has four required fields of at most 120 characters and a Book a demo button', () => {
  const form = page().root.querySelector('#demo form[data-demo-form]')!;
  expect(form).not.toBeNull();
  const fields = form.querySelectorAll('input');
  expect(fields.map((f) => f.getAttribute('name'))).toEqual(['name', 'company', 'teamSize', 'goodTime']);
  for (const f of fields) {
    expect(f.hasAttribute('required')).toBe(true);
    expect(f.getAttribute('maxlength')).toBe('120');
    const id = f.getAttribute('id');
    expect(form.querySelector(`label[for="${id}"]`), `label for ${id}`).not.toBeNull();
  }
  const button = form.querySelector('button[type="submit"]')!;
  expect(button.text.replace(/\s+/g, ' ').trim()).toBe('Book a demo');
});

test('beside the form: a plain Chat on WhatsApp link, the email, the phone, and a noscript note', () => {
  const block = page().root.querySelector('#demo')!;
  const wa = block.querySelectorAll('a').filter((a) => a.text.replace(/\s+/g, ' ').trim() === 'Chat on WhatsApp');
  expect(wa.length).toBeGreaterThan(0);
  expect(block.querySelector('a[href^="mailto:"]') ?? block.querySelector('[data-placeholder="email"]')).not.toBeNull();
  expect(block.querySelector('a[href^="tel:"]') ?? block.querySelector('[data-placeholder="phone"]')).not.toBeNull();
  expect(block.querySelector('noscript')).not.toBeNull();
});
