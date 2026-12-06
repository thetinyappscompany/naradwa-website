import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The live inbox on its lab page: a chat arrives, gets an owner, a private note, an answer, and is resolved.
const URL = '/lab/live-inbox/';
const inbox = (page: Page) => page.locator('[data-mock="inbox"]');
const msgs = (page: Page) => inbox(page).locator('.msg');

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('scripts off shows the resolved chat', async ({ page }) => {
    await page.goto(URL);
    await expect(inbox(page)).toHaveAttribute('data-state', 'resolved');
    await expect(msgs(page)).toHaveCount(4);
    await expect(inbox(page).locator('[data-captions] li').nth(4)).toHaveAttribute('aria-current', 'step');
  });
});

test('it plays to Resolved', async ({ page }) => {
  await page.goto(URL);
  await expect(inbox(page)).toHaveAttribute('data-state', 'arrived', { timeout: 20_000 });
  await expect(inbox(page)).toHaveAttribute('data-state', 'resolved', { timeout: 20_000 });
  await expect(msgs(page)).toHaveCount(4);
});

test('captions follow the state', async ({ page }) => {
  await page.goto(URL);
  const items = inbox(page).locator('ol[data-captions] > li');
  await expect(items).toHaveCount(5);
  await expect(items).toHaveText([
    'A chat arrives',
    'It gets an owner',
    'The team talks privately',
    'The customer is answered',
    'Resolved',
  ].map((t) => new RegExp(t)));
  await expect(inbox(page)).toHaveAttribute('data-state', 'noted', { timeout: 20_000 });
  await expect(items.nth(2)).toHaveAttribute('aria-current', 'step');
  await expect(inbox(page).locator('[data-captions] [aria-current]')).toHaveCount(1);
});

test('one loop only, across hide and show', async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto(URL);
  const setHidden = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);

  let max = 0;
  const start = Date.now();
  let step = 0;
  while (Date.now() - start < 45_000) {
    const n = await msgs(page).count();
    max = Math.max(max, n);
    const t = Date.now() - start;
    // Midway: hidden then visible twice, then back and forward once.
    if (step === 0 && t > 10_000) { await setHidden(true); step++; }
    else if (step === 1 && t > 11_000) { await setHidden(false); step++; }
    else if (step === 2 && t > 13_000) { await setHidden(true); step++; }
    else if (step === 3 && t > 13_500) { await setHidden(false); step++; }
    else if (step === 4 && t > 20_000) {
      await page.goto('/');
      await page.goBack();
      await page.goForward();
      await page.goBack();
      await expect(inbox(page)).toBeAttached();
      step++;
    }
    await page.waitForTimeout(250);
  }
  expect(step).toBe(5);
  expect(max).toBeGreaterThan(0);
  expect(max).toBeLessThanOrEqual(4);

  // It still plays after all that, and a hidden tab really holds it still.
  await expect(inbox(page)).toHaveAttribute('data-state', 'arrived', { timeout: 25_000 });
  await setHidden(true);
  const frozen = await inbox(page).getAttribute('data-state');
  await page.waitForTimeout(4_000);
  await expect(inbox(page)).toHaveAttribute('data-state', frozen!);
  await setHidden(false);
  await expect(inbox(page)).toHaveAttribute('data-state', 'resolved', { timeout: 25_000 });
  expect(await msgs(page).count()).toBeLessThanOrEqual(4);
});

test('the finished chat fits inside the inbox, nothing clipped', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    await page.evaluate(() => document.fonts.ready);
    const fit = await page.evaluate(() => {
      const body = document.querySelector<HTMLElement>('[data-mock="inbox"] [data-body]')!;
      return { scroll: body.scrollHeight, client: body.clientHeight, page: document.documentElement.scrollWidth };
    });
    expect(fit.scroll, `messages fit at ${width} px`).toBeLessThanOrEqual(fit.client);
    expect(fit.page, `no sideways scroll at ${width} px`).toBeLessThanOrEqual(width);
  }
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('reduced motion does not move', async ({ page }) => {
    await page.goto(URL);
    await expect(inbox(page)).toHaveAttribute('data-state', 'resolved');
    await expect(msgs(page)).toHaveCount(4);
    await page.waitForTimeout(6_000);
    await expect(inbox(page)).toHaveAttribute('data-state', 'resolved');
    await expect(msgs(page)).toHaveCount(4);
  });

  // Run with motion reduced so axe sees the settled picture, not a bubble halfway through fading in.
  test('axe finds no serious or critical issue on the lab page', async ({ page }) => {
    await page.goto(URL);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
