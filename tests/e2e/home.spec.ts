import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import { bigText, cutBoxes, pastTheEdge } from './reach';

// The home page, from the lab build (the same page as the release build, plus lab pages).

// Tests never reach the network: every wa.me request is answered locally (ruling R7).
test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

async function open(page: Page, path = '/') {
  const res = await page.goto(path);
  expect(res?.status(), `${path} status`).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

/** Scrolls through the page so everything is drawn, then waits for the finite animations to end. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    const step = innerHeight / 2;
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 50));
    const finite = document.getAnimations().filter((a) => {
      const t = a.effect?.getComputedTiming();
      return t && Number.isFinite(t.endTime as number);
    });
    await Promise.all(finite.map((a) => a.finished.catch(() => null)));
  });
}

test('at 1280 px the h1 is at most two lines', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  const { h, lh } = await page.locator('h1').evaluate((el) => ({
    h: el.getBoundingClientRect().height,
    lh: parseFloat(getComputedStyle(el).lineHeight),
  }));
  expect(h).toBeLessThanOrEqual(2.1 * lh);
});

test('no sideways scroll at 320, 360, 390, 768, 1280 and 1440 px', async ({ page }) => {
  for (const width of [320, 360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    const { doc, win } = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: innerWidth }));
    expect(doc, `page width at ${width} px`).toBeLessThanOrEqual(win);
  }
});

test('the hero buttons are in the first screen at 360 by 740', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  await settle(page);
  const pair = page.locator('[data-section="hero"] [data-cta-pair]').first();
  for (const name of ['Chat on WhatsApp', 'Book a demo']) {
    const box = await pair.getByRole('link', { name }).boundingBox();
    expect(box, name).not.toBeNull();
    expect(box!.y + box!.height, `${name} bottom edge`).toBeLessThanOrEqual(740);
  }
});

test('axe finds no serious or critical issue', async ({ page }) => {
  await open(page);
  await settle(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
});

test('at 320 px with 200% text the page does not scroll sideways, and nothing is cut off out of reach', async ({ page }) => {
  await bigText(page, '/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await pastTheEdge(page)).toEqual([]);
  expect(await cutBoxes(page)).toEqual([]);
});

test('on a phone the phone picture shows, on a computer both do', async ({ page }) => {
  for (const [width, desk] of [[360, false], [1280, true]] as const) {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    await expect(page.locator('.stage img.desk')).toBeVisible({ visible: desk });
    await expect(page.locator('.stage img.phone')).toBeVisible();
  }
});

test('the chats gather into the list as the page scrolls, and stay finished with less motion', async ({ page }) => {
  await open(page);
  const chat = page.locator('.sort .chat').first();
  const moved = () => chat.evaluate((el) => getComputedStyle(el).transform);
  expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).not.toContain(await moved());
  await page.locator('[data-section="benefits"]').evaluate((el) => el.scrollIntoView());
  await expect.poll(moved).toMatch(/^none$|^matrix\(1, 0, 0, 1, 0, 0\)$/);
  await expect(page.locator('.sort .own').first()).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  expect(await moved()).toBe('none');
  await expect(page.locator('.sort .tag').first()).toHaveCSS('opacity', '0');
});

test('a scene waits, plays once in view and ends finished; one jumped past plays on the way back', async ({ page }) => {
  await open(page);
  const reply = page.locator('.tiles .reply .pop');
  await expect(reply).toHaveCSS('opacity', '0');
  await reply.scrollIntoViewIfNeeded();
  await expect(reply).toHaveCSS('opacity', '1', { timeout: 6000 });
  await open(page);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.locator('.steps').scrollIntoViewIfNeeded();
  await expect(page.locator('.steps .icon').last()).toHaveCSS('opacity', '1', { timeout: 6000 });
});

test('with scripts off everything on the page is drawn', async ({ browser }, info) => {
  const context = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: info.project.use.viewport, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  for (const el of await page.locator('.tiles .pop, .tiles .task, .steps .icon').all()) await expect(el).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-first-message] fieldset')).toBeHidden();
  await context.close();
});

test('a team size changes the words shown and the message the button opens', async ({ page }) => {
  await open(page);
  await page.getByRole('radio', { name: '6 to 15' }).check();
  await expect(page.locator('[data-words]')).toHaveText("Hi, I'd like to know more about NaradWa. 6 to 15 people reply to our customers.");
  const href = await page.locator('[data-first-message] .go a').getAttribute('href');
  expect(new URL(href!).searchParams.get('text')).toContain('6 to 15 people');
});

test('a question opens on a tap and closes the one before', async ({ page }) => {
  await open(page);
  await page.getByText('Can my number get banned?').click();
  await expect(page.getByText('WhatsApp can restrict any number')).toBeVisible();
  await page.getByText('What does it cost?').click();
  await expect(page.getByText('The price depends on how many people')).toBeVisible();
  await expect(page.locator('.asks details[open]')).toHaveCount(1);
});
