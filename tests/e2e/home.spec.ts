import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';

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

/** Scrolls through the page so every reveal has played, then waits for the finite animations to end. */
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

test('with the trades switched on, who-for shows five cards to the trade pages', async ({ page }) => {
  // A lab-only page renders the section with the switch forced on; site.config.ts stays as it is.
  await open(page, '/lab/home/who-for/');
  const links = page.locator('[data-section="who-for"] a[href^="/for/"]');
  await expect(links).toHaveCount(5);
  expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual([
    '/for/distributors/',
    '/for/service-teams/',
    '/for/ca-firms/',
    '/for/real-estate/',
    '/for/logistics/',
  ]);
});
