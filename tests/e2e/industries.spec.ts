import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const TRADES = ['distributors', 'service-teams', 'ca-firms', 'real-estate', 'logistics'];

// Tests never reach the network: every wa.me request is answered locally (ruling R7).
test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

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

// Carried from Task 5's review: with "Who it's for" in the menu, the header must still fit.
for (const width of [980, 1024]) {
  test(`at ${width} px the header fits on one line, with no wrapped label and no overlap`, async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'a desktop width check');
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/for/distributors/');
    await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(() => {
      const box = (el: Element) => el.getBoundingClientRect();
      const header = document.querySelector('[data-header]')!;
      const brand = header.querySelector('.brand')!;
      const nav = header.querySelector('nav[aria-label="Main"]')!;
      const actions = header.querySelector('.actions')!;
      const items = [...nav.querySelectorAll(':scope > ul > li > a, summary')];
      const buttons = [...actions.querySelectorAll('a')];
      const lineHeight = (el: Element) => parseFloat(getComputedStyle(el).lineHeight) || 24;
      return {
        labels: items.map((el) => ({ text: el.textContent!.trim(), h: box(el).height, line: lineHeight(el) })),
        buttons: buttons.map((el) => ({ text: el.textContent!.trim(), h: box(el).height })),
        tops: items.map((el) => Math.round(box(el).top)),
        brandRight: box(brand).right,
        navLeft: box(nav).left,
        navRight: box(nav).right,
        actionsLeft: box(actions).left,
        actionsRight: box(actions).right,
        scroll: document.documentElement.scrollWidth - innerWidth,
      };
    });
    expect(r.labels.map((l) => l.text)).toContain("Who it's for");
    for (const l of r.labels) expect(l.h, `"${l.text}" wraps`).toBeLessThan(l.line * 2 + 16);
    expect(new Set(r.tops).size, 'menu items on one row').toBe(1);
    expect(r.brandRight).toBeLessThanOrEqual(r.navLeft);
    expect(r.navRight).toBeLessThanOrEqual(r.actionsLeft);
    expect(r.actionsRight).toBeLessThanOrEqual(width);
    const [demo, wa] = r.buttons;
    expect(Math.abs(demo.h - wa.h), 'both buttons on one line').toBeLessThan(2);
    expect(r.scroll).toBeLessThanOrEqual(0);
  });
}

test('no sideways scroll on any industry page', async ({ page }) => {
  for (const id of TRADES) {
    await page.goto(`/for/${id}/`);
    await page.evaluate(() => document.fonts.ready);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, id).toBeLessThanOrEqual(0);
  }
});

test('no sideways scroll at 320 px with text at 200%', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'a phone check');
  await page.setViewportSize({ width: 320, height: 740 });
  for (const id of TRADES) {
    await page.goto(`/for/${id}/`);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.evaluate(() => document.fonts.ready);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, id).toBeLessThanOrEqual(0);
  }
});

test('axe finds no serious or critical issue on an industry page', async ({ page }) => {
  for (const id of ['distributors', 'logistics']) {
    await page.goto(`/for/${id}/`);
    await settle(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${id}: ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
    ).toEqual([]);
  }
});
