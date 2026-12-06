import { test, expect } from '@playwright/test';

test('fonts load and the page is bone coloured', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    const fam = (sel: string) => getComputedStyle(document.querySelector(sel)!).fontFamily;
    return /Zodiak/.test(fam('h1')) && /Switzer/.test(fam('body')) && [...document.fonts].filter((f) => f.status === 'loaded').length >= 2;
  })).toBe(true);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(238, 240, 231)');
});

test('emphasis in a headline uses the true italic, never a slanted fake', async ({ page }) => {
  await page.goto('/');
  const em = page.locator('h1 em').first();
  await expect(em).toHaveCSS('font-style', 'italic');
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((f) => /Zodiak/.test(f.family) && f.style === 'italic' && f.status === 'loaded');
  })).toBe(true);
  await expect(page.locator('h1')).toHaveCSS('font-synthesis', 'none');
});

test('scripts mark the page and reveal what scrolls into view', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/\bjs\b/);
  const reveals = page.locator('.reveal');
  expect(await reveals.count()).toBeGreaterThan(0);
  for (const el of await reveals.all()) {
    await el.scrollIntoViewIfNeeded();
    await expect(el).toHaveCSS('opacity', '1');
  }
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('nothing is hidden', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
    const reveals = page.locator('.reveal');
    expect(await reveals.count()).toBeGreaterThan(0);
    for (const el of await reveals.all()) await expect(el).toHaveCSS('opacity', '1');
  });
});

test('if the reveal script never loads or throws, every block still shows', async ({ page }) => {
  await page.route('**/*.js', (r) => r.abort());
  // Small scripts are inlined by the build, so also make the reveal code throw where it starts.
  await page.addInitScript(() => {
    (window as any).IntersectionObserver = function () {
      throw new Error('broken on purpose');
    };
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/\bjs\b/);
  const reveals = page.locator('.reveal');
  expect(await reveals.count()).toBeGreaterThan(0);
  for (const el of await reveals.all()) await expect(el).toHaveCSS('opacity', '1', { timeout: 5000 });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('nothing is hidden or moved, even with scripts on', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/\bjs\b/);
    for (const el of await page.locator('.reveal').all()) {
      await expect(el).toHaveCSS('opacity', '1');
      await expect(el).toHaveCSS('transform', 'none');
    }
  });
});

test('keyboard focus shows a visible ring', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus-visible');
  await expect(focused).toHaveCount(1);
  const style = await focused.evaluate((el) => getComputedStyle(el).outlineStyle + ' ' + getComputedStyle(el).outlineWidth);
  expect(style).not.toMatch(/^none/);
  expect(parseFloat(style.split(' ')[1])).toBeGreaterThanOrEqual(2);
});

test('no sideways scroll at 320 px with 200% text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await page.addStyleTag({ content: 'html{font-size:200%}' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
