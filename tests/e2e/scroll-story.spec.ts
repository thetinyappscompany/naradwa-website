import { test, expect, type Browser, type TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The scroll story on its lab page. Tests never reach the network (ruling R7).
const URL = '/lab/scroll-story/';

test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

const opacity = (el: Element) => getComputedStyle(el).opacity;

test('desktop: centring step 3 shows step 3', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  await page.goto(URL);
  const root = page.locator('[data-mock="story"]');
  const step3 = root.locator('article[data-n="3"]');
  await step3.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect(root).toHaveAttribute('data-step', '3');
  await expect(step3).toHaveClass(/\bactive\b/);
  await expect(root.locator('article.active')).toHaveCount(1);
  const card = root.locator('[data-story-card]');
  await expect(card).toBeVisible();
  await expect.poll(() => card.locator('[data-at="4"]').evaluate(opacity), { timeout: 3000 }).toBe('0');
  await expect.poll(() => card.locator('[data-at="3"]').evaluate(opacity), { timeout: 3000 }).toBe('1');
  expect(await root.locator('[data-sticky]').evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
  // The card sits below the header and inside the band.
  const box = await card.boundingBox();
  const headerH = await page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().bottom);
  expect(box!.y).toBeGreaterThanOrEqual(headerH);
});

test('phone: five steps, nothing sticky', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'phone only');
  await page.goto(URL);
  const root = page.locator('[data-mock="story"]');
  await expect(root.locator('article[data-n]')).toHaveCount(5);
  const cards = root.locator('article[data-n] [data-step-card]');
  await expect(cards).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    const card = cards.nth(i);
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();
    expect(await card.evaluate((el) => getComputedStyle(el).position)).not.toBe('sticky');
  }
  // The sticky card is not drawn on a phone.
  await expect(root.locator('[data-story-card]')).toBeHidden();
  // Each step's card shows the chat as it stands at that step: step 1 has the message only.
  await expect(cards.nth(0).locator('[data-part]')).toHaveCount(1);
  await expect(cards.nth(4).locator('[data-part]')).toHaveCount(5);
  // No sideways scroll.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

async function finishedState(browser: Browser, info: TestInfo, options: { reducedMotion?: 'reduce'; javaScriptEnabled?: boolean }) {
  const context = await browser.newContext({
    baseURL: info.project.use.baseURL,
    viewport: info.project.use.viewport,
    ...options,
  });
  const page = await context.newPage();
  await page.goto(URL);
  const root = page.locator('[data-mock="story"]');
  // Scroll a middle step into the centre: nothing should rewind.
  await root.locator('article[data-n="2"]').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(800);
  await expect(root).toHaveAttribute('data-step', '5');
  const steps = root.locator('article[data-n]');
  await expect(steps).toHaveCount(5);
  for (const o of await steps.evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity))) expect(o).toBe('1');
  const parts = root.locator('[data-at]');
  expect(await parts.count()).toBe(4);
  for (const o of await parts.evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity))) expect(o).toBe('1');
  await context.close();
}

test('reduced motion or scripts off: everything shown', async ({ browser }, info) => {
  await finishedState(browser, info, { reducedMotion: 'reduce' });
  await finishedState(browser, info, { javaScriptEnabled: false });
});

test('axe finds no serious or critical issue', async ({ page }) => {
  await page.goto(URL);
  await page.locator('[data-mock="story"] article[data-n="3"]').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1200);
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
});

test('the waiting pill shows whole minutes, never a seconds clock', async ({ page }) => {
  await page.goto(URL);
  const pills = page.locator('.pill.waiting');
  expect(await pills.count()).toBeGreaterThan(0);
  const texts = (await pills.allTextContents()).map((t) => t.trim());
  for (const t of texts) {
    expect(t).toMatch(/^Waiting\s*\d+ minutes?$/);
    expect(t).not.toMatch(/\d:\d\d/);
  }
});

test('the story fits a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(URL);
  const root = page.locator('[data-mock="story"]');
  await expect(root).toHaveAttribute('data-step', '5');
  // The phone project is a mobile emulation whose innerWidth grows to whatever the page needs, so the
  // test compares with 320 itself, not with innerWidth.
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= 320);
  expect(await fits()).toBe(true);
  await root.locator('article[data-n="3"]').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  expect(await fits()).toBe(true);
  await root.locator('article[data-n="5"]').evaluate((el) => el.scrollIntoView({ block: 'end' }));
  expect(await fits()).toBe(true);
  const past = await root.evaluate((el) =>
    [...el.querySelectorAll('*')]
      .filter((e) => e.getBoundingClientRect().right > 321)
      .map((e) => `${e.tagName.toLowerCase()}.${e.className}`),
  );
  expect(past).toEqual([]);
});

test('step 4 shows what the product shows beside a chat', async ({ page }) => {
  await page.goto(URL);
  const root = page.locator('[data-mock="story"]');
  const tiles = root.locator('.rec');
  const texts = (await tiles.allTextContents()).map((t) => t.replace(/\s+/g, ' ').trim());
  expect(texts.some((t) => t.includes('Tickets') && t.includes('1 open'))).toBe(true);
  expect(texts.some((t) => t.includes('Outstanding') && t.includes('Nothing overdue'))).toBe(true);
  expect(texts.filter((t) => t.includes('open orders') || t.includes('Opened in Helpdesk'))).toEqual([]);
  const sentence = (await root.locator('article[data-n="4"] p').first().textContent())?.trim();
  expect(sentence).toBe("Make it a ticket or a lead from the chat, beside the customer's tickets, deals and unpaid amount.");
});
