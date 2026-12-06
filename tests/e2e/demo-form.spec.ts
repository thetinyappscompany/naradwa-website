import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';

// The new tab never reaches WhatsApp: every wa.me request is answered locally (ruling R7).
test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

const DETAILS = { name: 'Meera Iyer', company: 'A & B Traders', teamSize: '8 people', goodTime: 'Monday 4 pm' };

async function fill(page: Page, values: Partial<typeof DETAILS> = DETAILS) {
  const form = page.locator('#demo form[data-demo-form]');
  for (const [name, value] of Object.entries(values)) await form.locator(`input[name="${name}"]`).fill(value);
  return form;
}

/** Collects every nw:track event the page fires from now on. */
async function listen(page: Page) {
  await page.evaluate(() => {
    (window as any).__seen = [];
    window.addEventListener('nw:track', (e) => (window as any).__seen.push((e as CustomEvent).detail));
  });
}
const seen = (page: Page) => page.evaluate(() => (window as any).__seen as Record<string, string>[]);

test('submitting opens WhatsApp with the details', async ({ page, context }) => {
  await page.goto('/contact/#demo');
  await fill(page);
  const [popup] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('button', { name: 'Book a demo' }).click(),
  ]);
  await popup.waitForURL(/wa\.me/);
  const url = decodeURIComponent(popup.url());
  expect(url).toMatch(/^https:\/\/wa\.me\//);
  expect(url).toContain('Name: Meera Iyer');
  expect(url).toContain('Company: A & B Traders');
  expect(url).toContain('Team size: 8 people');
  expect(url).toContain('Good time: Monday 4 pm');
  expect(url).toContain('(Demo form, Contact)');
});

test('after a good submit this page keeps its own address, and the status line says what to do next', async ({ page, context }) => {
  await page.goto('/contact/#demo');
  const before = page.url();
  await fill(page);
  const [popup] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('button', { name: 'Book a demo' }).click(),
  ]);
  await popup.close();
  await page.waitForTimeout(300);
  expect(page.url()).toBe(before);
  expect(page.url()).not.toContain('?');
  for (const v of Object.values(DETAILS)) expect(decodeURIComponent(page.url())).not.toContain(v);
  const status = page.locator('#demo [role="status"]');
  await expect(status).toContainText('WhatsApp should have opened in a new tab with your answers typed in.');
  await expect(status).toContainText('Press send there.');
  await expect(status).toContainText('If nothing opened, use the Chat on WhatsApp link.');
});

test('an empty field blocks sending', async ({ page, context }) => {
  await page.goto('/contact/#demo');
  const form = await fill(page, { name: 'Meera Iyer', company: 'A & B Traders', teamSize: '8 people' });
  let opened = false;
  context.on('page', () => (opened = true));
  await page.getByRole('button', { name: 'Book a demo' }).click();
  await page.waitForTimeout(500);
  expect(opened).toBe(false);
  await expect(form.locator('input[name="goodTime"]')).toHaveJSProperty('validity.valid', false);
  expect(await form.locator('input[name="goodTime"]').evaluate((el) => el.matches(':invalid'))).toBe(true);
});

test('a field of only spaces also blocks sending', async ({ page, context }) => {
  await page.goto('/contact/#demo');
  const form = await fill(page, { ...DETAILS, company: '   ' });
  let opened = false;
  context.on('page', () => (opened = true));
  await page.getByRole('button', { name: 'Book a demo' }).click();
  await page.waitForTimeout(500);
  expect(opened).toBe(false);
  expect(await form.locator('input[name="company"]').evaluate((el) => el.matches(':invalid'))).toBe(true);
});

test('the count carries no typed text', async ({ page, context }) => {
  await page.goto('/contact/#demo');
  await listen(page);
  await fill(page);
  const [popup] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('button', { name: 'Book a demo' }).click(),
  ]);
  await popup.close();
  const events = (await seen(page)).filter((d) => d.name === 'demo_sent');
  expect(events).toEqual([{ name: 'demo_sent', page: 'Contact' }]);
  const all = JSON.stringify(await seen(page));
  for (const v of Object.values(DETAILS)) expect(all).not.toContain(v);
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });

  test('the block still shows a Chat on WhatsApp link, and the email and phone', async ({ page }) => {
    await page.goto('/contact/');
    const block = page.locator('#demo');
    await expect(block.getByRole('link', { name: 'Chat on WhatsApp' })).toBeVisible();
    await expect(block.locator('a[href^="mailto:"], [data-placeholder="email"]').first()).toBeVisible();
    await expect(block.locator('a[href^="tel:"], [data-placeholder="phone"]').first()).toBeVisible();
    const note = block.locator('noscript .nojs');
    await expect(note).toBeVisible();
    await expect(note).toContainText('needs scripts');
  });

  test('the note sits above the first field', async ({ page }) => {
    await page.goto('/contact/');
    const note = await page.locator('#demo noscript .nojs').boundingBox();
    const first = await page.locator('#demo input[name="name"]').boundingBox();
    expect(note && first && note.y + note.height <= first.y).toBe(true);
  });

  test('the fields take typing, and Book a demo sends nothing and keeps the address', async ({ page, context }) => {
    await page.goto('/contact/');
    const before = page.url();
    await fill(page);
    for (const [name, value] of Object.entries(DETAILS)) {
      await expect(page.locator(`#demo input[name="${name}"]`)).toHaveValue(value);
    }
    let opened = false;
    context.on('page', () => (opened = true));
    const origin = new URL(before).origin;
    const requests: string[] = [];
    page.on('request', (r) => {
      if (r.url().startsWith(origin)) requests.push(r.url());
    });
    await page.getByRole('button', { name: 'Book a demo' }).click();
    await page.waitForTimeout(800);
    expect(opened).toBe(false);
    expect(page.url()).toBe(before);
    expect(page.url()).not.toContain('?');
    expect(requests).toEqual([]);
  });
});

test.describe('the three pages of Task 14', () => {
  const narrowest: Record<string, number> = { '/how-it-works/': 320, '/whatsapp-group-management/': 320, '/contact/': 320 };
  for (const [path, width] of Object.entries(narrowest)) {
    test(`${path}: no sideways scroll at ${width} px, and axe finds no serious or critical issue`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      const { doc, win } = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: innerWidth }));
      expect(doc).toBeLessThanOrEqual(win);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.reload();
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});
