import { test, expect } from '@playwright/test';

test('home page is served', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
});
