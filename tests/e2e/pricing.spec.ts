import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

test('the price follows the numbers and the way to pay, and so does the message', async ({ page }) => {
  await page.goto('/pricing/');
  const picker = page.locator('[data-price-picker]');
  await expect(picker.locator('.amount')).toHaveText('Rs 2,499 a month');
  const slider = picker.getByRole('slider');
  await slider.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await expect(picker.locator('.amount')).toHaveText('Rs 10,495 a month');
  await expect(slider).toHaveAttribute('aria-valuetext', '5 numbers');
  await picker.getByRole('radio', { name: 'Yearly' }).check();
  await expect(picker.locator('.amount')).toHaveText('Rs 1,04,950 a year');
  await expect(picker.locator('.note')).toHaveText('For 5 numbers, with 50 GB storage. You pay for 10 months and get 12.');
  const href = await picker.getByRole('link', { name: 'Chat on WhatsApp' }).getAttribute('href');
  expect(new URL(href!).searchParams.get('text')).toContain('5 WhatsApp numbers and would pay yearly');
});

test('with scripts off the first price and the whole list still show', async ({ browser }, info) => {
  const context = await browser.newContext({ baseURL: info.project.use.baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/pricing/');
  await expect(page.locator('.amount')).toHaveText('Rs 2,499 a month');
  await expect(page.getByRole('slider')).toBeHidden();
  await expect(page.locator('.list dd')).toHaveCount(3);
  await context.close();
});
