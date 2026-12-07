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

test('at 1280 px the groups heading is at most two lines', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  const { h, lh } = await page.locator('[data-section="groups"] h2').evaluate((el) => ({
    h: el.getBoundingClientRect().height,
    lh: parseFloat(getComputedStyle(el).lineHeight),
  }));
  expect(h).toBeLessThanOrEqual(2.1 * lh);
});

test('at 320 px with 200% text the page does not scroll sideways, and nothing is cut off out of reach', async ({ page }) => {
  await bigText(page, '/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await pastTheEdge(page)).toEqual([]);
  // PhoneFrame is checked on its own below (a known fault in that frozen mock-up, reported).
  expect(await cutBoxes(page, 'main', '[data-mock="phone-frame"]')).toEqual([]);
});

// Known fault, reported to the controller: PhoneFrame's screen keeps its phone shape and crops its own
// inside (the filter row, and the rows and tab bar below) at 200% text. It is a frozen mock-up that
// this task may not edit; the controller rules on it. Remove fixme once PhoneFrame fits.
test.fixme('at 320 px with 200% text the phone picture cuts nothing off', async ({ page }) => {
  await bigText(page, '/');
  expect(await cutBoxes(page, '[data-mock="phone-frame"]')).toEqual([]);
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('at 320 px with 200% text a wide picture still scrolls in its own box, by CSS alone', async ({ page }) => {
    await bigText(page, '/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const boxes = await page.locator('[data-pic-box] [data-pic-in]').evaluateAll((els) =>
      els.map((e) => ({ wide: e.scrollWidth > e.clientWidth + 1, ox: getComputedStyle(e).overflowX })),
    );
    expect(boxes.some((b) => b.wide)).toBe(true);
    for (const b of boxes.filter((b) => b.wide)) expect(b.ox).toBe('auto');
  });
});

test('the worries lines need no sideways box, and each line is read once', async ({ page }) => {
  await open(page);
  const worries = page.locator('[data-section="worries"]');
  expect(await worries.locator('[data-pic-box]').count()).toBe(0);
  const lines = await worries.locator('[data-line] .big .sr-only').allTextContents();
  expect(lines.length).toBe(3);
  const snap = await worries.ariaSnapshot();
  for (const line of lines) expect(snap.split(line.trim()).length - 1, line).toBe(1);
});

test('at normal text sizes no picture box scrolls and none takes a tab stop', async ({ page }) => {
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    const boxes = await page.locator('[data-pic-box] [data-pic-in]').evaluateAll((els) =>
      els.map((e) => ({ scrolls: e.scrollWidth > e.clientWidth + 1, tab: e.getAttribute('tabindex') })),
    );
    expect(boxes.length).toBeGreaterThan(0);
    for (const b of boxes) expect(b, `at ${width} px`).toEqual({ scrolls: false, tab: null });
  }
});
