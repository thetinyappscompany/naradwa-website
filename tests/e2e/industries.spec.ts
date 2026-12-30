import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const TRADES = ['distributors', 'service-teams', 'ca-firms', 'real-estate', 'logistics'];

// Tests never reach the network: every wa.me request is answered locally (ruling R7).
test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

/** Scrolls through the page so everything is drawn, then waits for every animation to end. */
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

// Just above the width where the menu folds away, the header must still fit.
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
      const items = [...nav.querySelectorAll(':scope > ul > li > a')];
      const buttons = [...actions.querySelectorAll('a')];
      // The number of lines a label's own text takes: distinct tops of its text's line boxes.
      const lines = (el: Element) => {
        const tops: number[] = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent!.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) if (r.width > 0) tops.push(r.top);
        }
        tops.sort((a, b) => a - b);
        return tops.filter((t, i) => i === 0 || t - tops[i - 1] > 6).length;
      };
      return {
        labels: items.map((el) => ({ text: el.textContent!.trim(), lines: lines(el) })),
        buttons: buttons.map((el) => ({ text: el.textContent!.trim(), lines: lines(el) })),
        tops: items.map((el) => Math.round(box(el).top)),
        brandRight: box(brand).right,
        navLeft: box(nav).left,
        navRight: box(nav).right,
        actionsLeft: box(actions).left,
        actionsRight: box(actions).right,
        scroll: document.documentElement.scrollWidth - innerWidth,
      };
    });
    expect(r.labels.map((l) => l.text)).toEqual(['Problems we solve', 'How it works', 'Pricing']);
    for (const l of r.labels) expect(l.lines, `"${l.text}" wraps`).toBe(1);
    expect(new Set(r.tops).size, 'menu items on one row').toBe(1);
    expect(r.brandRight).toBeLessThanOrEqual(r.navLeft);
    expect(r.navRight).toBeLessThanOrEqual(r.actionsLeft);
    expect(r.actionsRight).toBeLessThanOrEqual(width);
    expect(r.buttons).toHaveLength(1);
    for (const b of r.buttons) expect(b.lines, `"${b.text}" wraps`).toBe(1);
    expect(r.scroll).toBeLessThanOrEqual(0);
  });
}

test.describe('at 1280 px', () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  test('every industry h1 is at most two lines', async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'a desktop width check');
    for (const id of TRADES) {
      await page.goto(`/for/${id}/`);
      await page.evaluate(() => document.fonts.ready);
      const { h, line } = await page.locator('h1').evaluate((el) => ({
        h: el.getBoundingClientRect().height,
        line: parseFloat(getComputedStyle(el).lineHeight),
      }));
      expect(h / line, `${id}: lines in the h1`).toBeLessThan(2.5);
    }
  });
});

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
