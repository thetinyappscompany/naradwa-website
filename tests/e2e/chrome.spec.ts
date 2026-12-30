import { test, expect, type Page } from '@playwright/test';

// Tests never reach the network: every wa.me request is answered locally (ruling R7).
test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

const bar = (page: Page) => page.locator('[data-mobile-bar]');
const menuButton = (page: Page) => page.locator('[data-menu-button]');
const sheet = (page: Page) => page.locator('[data-menu-sheet]');

test.describe('phone', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'phone', 'phone only'));

  test('the bar is hidden at load, shows after scrolling 1200 px, and hides again at the bottom', async ({ page }) => {
    await page.goto('/');
    await expect(bar(page)).toBeHidden();
    await expect(bar(page)).toHaveAttribute('inert', '');
    await page.evaluate(() => scrollTo(0, 1200));
    await expect(bar(page)).toBeVisible();
    await expect(bar(page)).not.toHaveAttribute('inert');
    await expect(bar(page).getByRole('link', { name: 'Chat on WhatsApp' })).toBeVisible();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(bar(page)).toBeHidden();
    await expect(bar(page)).toHaveAttribute('inert', '');
  });

  test('the menu button opens the sheet, Escape closes it, and focus returns to the button', async ({ page }) => {
    await page.goto('/');
    const button = menuButton(page);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(sheet(page)).toBeHidden();
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page).getByRole('link', { name: 'Problems we solve' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('the phone bar is inert while the sheet is open, and back as it was after', async ({ page }) => {
    await page.goto('/');
    // Opened with the bar showing: inert while open, live again after.
    await page.evaluate(() => scrollTo(0, 1200));
    await expect(bar(page)).toBeVisible();
    await expect(bar(page)).not.toHaveAttribute('inert');
    await menuButton(page).click();
    await expect(sheet(page)).toBeVisible();
    await expect(bar(page)).toHaveAttribute('inert', '');
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toBeHidden();
    await expect(bar(page)).not.toHaveAttribute('inert');
    // Opened with the bar hidden: it stays inert after closing.
    await page.evaluate(() => scrollTo(0, 0));
    await expect(bar(page)).toBeHidden();
    await menuButton(page).click();
    await expect(bar(page)).toHaveAttribute('inert', '');
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toBeHidden();
    await expect(bar(page)).toHaveAttribute('inert', '');
  });

  test('while the sheet is open, Tab stays inside the menu and the page behind does not scroll', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    await expect(sheet(page)).toBeVisible();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => {
        const a = document.activeElement;
        return !!a && (!!a.closest('[data-menu-sheet]') || a.matches('[data-menu-button]'));
      });
      expect(inside).toBe(true);
    }
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe('hidden');
    await page.mouse.wheel(0, 600);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await menuButton(page).click();
    await expect(sheet(page)).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe('hidden');
  });
});

test.describe('desktop', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'desktop only'));

  test('Tab from the top reaches "Chat on WhatsApp" with a visible focus outline', async ({ page }) => {
    await page.goto('/');
    let reached = false;
    for (let i = 0; i < 15 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = await page.evaluate(() => document.activeElement?.textContent?.trim() === 'Chat on WhatsApp');
    }
    expect(reached).toBe(true);
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement!);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);
  });

  test('the bar and the menu button stay out of the way on a wide screen', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => scrollTo(0, 1200));
    await expect(bar(page)).toBeHidden();
    await expect(menuButton(page)).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Pricing' })).toBeVisible();
  });
});

test('the two button labels sit on one line at 360, 768, 1280 and 1440 px', async ({ page }) => {
  for (const width of [360, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const heights = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a, button')]
        .filter((el) => ['Chat on WhatsApp', 'Book a demo'].includes(el.textContent?.trim() ?? ''))
        .filter((el) => el.checkVisibility({ visibilityProperty: true }))
        .map((el) => {
          const label = el.querySelector('span') ?? el;
          return { h: label.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(label).lineHeight) };
        }),
    );
    expect(heights.length, `buttons checked at ${width} px`).toBeGreaterThan(0);
    for (const { h, lh } of heights) expect(h, `label height at ${width} px`).toBeLessThan(lh * 1.9);
  }
});

test('clicking "Chat on WhatsApp" fires nw:track with cta_whatsapp and no address', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => {
    (window as any).__seen = [];
    addEventListener('nw:track', (e) => (window as any).__seen.push((e as CustomEvent).detail));
  });
  const link = page.locator('main a', { hasText: 'Chat on WhatsApp' }).first();
  const [tab] = await Promise.all([context.waitForEvent('page'), link.click()]);
  await tab.close();
  const seen = await page.evaluate(() => (window as any).__seen);
  expect(seen).toHaveLength(1);
  expect(seen[0]).toMatchObject({ name: 'cta_whatsapp', page: 'Home', place: 'hero' });
  expect(Object.keys(seen[0]).sort()).toEqual(['name', 'page', 'place']);
  expect(JSON.stringify(seen[0])).not.toMatch(/wa\.me|https?:/);
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('the bar and menu button stay hidden; every page is still reachable from the footer', async ({ page }) => {
    await page.goto('/');
    await expect(bar(page)).toBeHidden();
    await expect(menuButton(page)).toBeHidden();
    const footer = page.locator('footer');
    for (const name of ['Problems we solve', 'Product', 'How it works', 'Guides', 'Pricing', 'Contact', 'Privacy', 'Terms']) {
      await expect(footer.getByRole('link', { name, exact: true })).toHaveCount(1);
    }
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the sheet and bar appear without moving', async ({ page }) => {
    await page.goto('/');
    const durations = await page.evaluate(() =>
      ['[data-mobile-bar]', '[data-menu-sheet]', '[data-menu-button] span']
        .map((s) => document.querySelector(s))
        .filter(Boolean)
        .map((el) => getComputedStyle(el!).transitionDuration),
    );
    expect(durations.length).toBe(3);
    for (const d of durations) expect(d.split(',').every((x) => parseFloat(x) === 0)).toBe(true);
  });
});
