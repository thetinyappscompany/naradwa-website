import { test, expect } from '@playwright/test';

test('fonts load and the page is white', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    const fam = (sel: string) => getComputedStyle(document.querySelector(sel)!).fontFamily;
    return /Anek Latin/.test(fam('h1')) && /Geist/.test(fam('body')) && [...document.fonts].filter((f) => f.status === 'loaded').length >= 2;
  })).toBe(true);
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});

test('headings never use a slanted or emboldened fake', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCSS('font-synthesis', 'none');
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
