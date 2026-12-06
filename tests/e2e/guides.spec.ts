import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const GUIDE = '/guides/whatsapp-business-multiple-users/';

/** Record every nw:track event the page sends from now on. */
async function watchTrack(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__track = [];
    window.addEventListener('nw:track', (e) => w.__track.push((e as CustomEvent).detail));
  });
}
/** Scrolls through the page so every reveal has played, then waits for every animation to end. */
async function settle(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const step = innerHeight / 2;
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 50));
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null)));
  });
}
const reads = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as any).__track.filter((d: { name: string }) => d.name === 'guide_read_75'));

test('reading three quarters of a guide counts guide_read_75 once, with no address', async ({ page }) => {
  await page.goto(GUIDE);
  await watchTrack(page);
  expect(await reads(page)).toEqual([]);
  await page.locator('[data-read-mark]').scrollIntoViewIfNeeded();
  await expect.poll(async () => (await reads(page)).length).toBe(1);
  await page.mouse.wheel(0, -4000);
  await page.locator('[data-read-mark]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const sent = await reads(page);
  expect(sent).toHaveLength(1);
  expect(Object.keys(sent[0]).sort()).toEqual(['name', 'page', 'place']);
});

test('axe finds no serious or critical issue on a guide or the guides index', async ({ page }) => {
  for (const url of [GUIDE, '/guides/']) {
    await page.goto(url);
    await settle(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${url}: ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  }
});

test('no sideways scroll on a guide', async ({ page }) => {
  await page.goto(GUIDE);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(over).toBeLessThanOrEqual(0);
});

test.describe('at 1280 px', () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  for (const id of ['whatsapp-business-multiple-users', 'whatsapp-business-more-than-4-devices', 'whatsapp-app-vs-api-vs-shared-inbox']) {
    test(`every table on ${id} shows all its columns without sideways scrolling`, async ({ page }, info) => {
      test.skip(info.project.name === 'phone', 'a desktop width check');
      await page.goto(`/guides/${id}/`);
      await page.evaluate(() => document.fonts.ready);
      const boxes = await page.locator('[data-table-box]').evaluateAll((els) =>
        els.map((el) => ({ scroll: el.scrollWidth, client: el.clientWidth })),
      );
      expect(boxes.length).toBeGreaterThan(0);
      for (const b of boxes) expect(b.scroll).toBeLessThanOrEqual(b.client);
    });
  }
});
