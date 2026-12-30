import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The two supporting mock-ups, each on its own lab page (Task 10).

test('record flow plays in the sample order once on screen: card, link, card, link, card', async ({ page }) => {
  await page.goto('/lab/record-flow/');
  const flow = page.locator('[data-mock="record-flow"]');
  await flow.scrollIntoViewIfNeeded();
  await expect(flow).toHaveAttribute('data-play', '');
  const delays = await flow
    .locator('[data-card], [data-link]')
    .evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).transitionDelay)));
  expect(delays).toEqual([0.2, 0.5, 0.85, 1.1, 1.45]);
  const cards = flow.locator('[data-card]');
  for (let i = 0; i < 3; i++) await expect(cards.nth(i)).toHaveCSS('opacity', '1', { timeout: 4000 });
  for (const link of await flow.locator('[data-link]').all()) await expect(link).toHaveCSS('transform', 'none');
});

// The customer card says what the product's ERPNext customer card says (chapter 07, Overview:
// 'Line: "₹ 96,500 unpaid · 2 invoices this year"; pill "₹ 38,500 overdue"'), with amounts in Rs as
// the site writes them. The product shows no "open orders" line.
const flowText = (page: Page) =>
  page.locator('[data-mock="record-flow"]').evaluate((el) => (el.textContent ?? '').replace(/\s+/g, ' '));

test('record flow: no "open orders" or "due on the last invoice", over the whole play', async ({ page }) => {
  await page.goto('/lab/record-flow/');
  await page.locator('[data-mock="record-flow"]').scrollIntoViewIfNeeded();
  // It plays once: the last card lands at 1.45 s plus its fade; sample every 200 ms for 3 s more.
  const end = Date.now() + 3_500;
  while (Date.now() < end) {
    const text = await flowText(page);
    expect(text).not.toMatch(/open orders?/i);
    expect(text).not.toMatch(/due on the last invoice/i);
    await page.waitForTimeout(200);
  }
});

test('record flow: the finished customer card reads as the product writes it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/record-flow/');
  const card = page.locator('[data-mock="record-flow"] [data-card]').nth(2);
  await expect(card.locator('small')).toHaveText('Customer');
  await expect(card.locator('b')).toHaveText('Rs 18,400 unpaid · 2 invoices this year');
  await expect(card.locator('span').last()).toHaveText('Rs 9,200 overdue');
  const sr = await page.locator('[data-mock="record-flow"] .sr-only').textContent();
  expect(sr).toContain('Rs 18,400 unpaid');
  expect(sr).not.toMatch(/open orders/);
});

test('record flow: nothing is clipped or overlapping at 320, 360, 768 and 1280 px, with the real font', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/lab/record-flow/');
    await page.evaluate(() => document.fonts.ready);
    const bad = await page.evaluate(() => {
      const out: string[] = [];
      for (const card of document.querySelectorAll<HTMLElement>('[data-mock="record-flow"] [data-card]')) {
        const box = card.getBoundingClientRect();
        if (card.scrollHeight > card.clientHeight + 1 || card.scrollWidth > card.clientWidth + 1) out.push(`card clips: ${card.textContent}`);
        const parts = [...card.children].map((el) => ({ el, r: el.getBoundingClientRect() }));
        for (const { el, r } of parts) {
          if (el.scrollWidth > el.clientWidth + 1) out.push(`clipped: ${el.textContent}`);
          if (r.left < box.left - 0.5 || r.right > box.right + 0.5 || r.bottom > box.bottom + 0.5) out.push(`outside its card: ${el.textContent}`);
        }
        for (let i = 0; i < parts.length; i++)
          for (let j = i + 1; j < parts.length; j++) {
            const a = parts[i].r, b = parts[j].r;
            if (a.left < b.right && b.left < a.right && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5)
              out.push(`overlap: ${parts[i].el.textContent} / ${parts[j].el.textContent}`);
          }
      }
      return out;
    });
    expect(bad, `at ${width} px`).toEqual([]);
  }
});

test('record flow: no fitted width ranges, the customer line simply wraps', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/lab/record-flow/');
  await page.evaluate(() => document.fonts.ready);
  const card = page.locator('[data-mock="record-flow"] [data-card]').nth(2);
  // The pill keeps its own line under the customer line at every width, and the rows keep their gap.
  const [b, pill] = await Promise.all([card.locator('b').boundingBox(), card.locator('.pill').boundingBox()]);
  expect(pill!.y).toBeGreaterThan(b!.y + b!.height);
  await expect(card).not.toHaveCSS('row-gap', '0px');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('record flow shows all three cards with reduced motion', async ({ page }) => {
    await page.goto('/lab/record-flow/');
    const cards = page.locator('[data-mock="record-flow"] [data-card]');
    await expect(cards).toHaveCount(3);
    for (const [i, text] of ['Message', 'Opened in Helpdesk', 'Customer'].entries()) {
      const card = cards.nth(i);
      await expect(card).toContainText(text);
      await expect(card).toBeVisible();
      await expect(card).toHaveCSS('opacity', '1');
      await expect(card).toHaveCSS('transform', 'none');
    }
    for (const link of await page.locator('[data-mock="record-flow"] [data-link]').all()) await expect(link).toHaveCSS('transform', 'none');
  });

});

test('every mock-up gives a text equivalent and hides its picture from screen readers', async ({ page }) => {
  for (const name of ['record-flow', 'group-list']) {
    await page.goto(`/lab/${name}/`);
    const mock = page.locator(`[data-mock="${name}"]`);
    await expect(mock).toHaveCount(1);
    await expect(mock.locator('[aria-hidden="true"]').first()).toBeAttached();
    const text = (await mock.locator('.sr-only').first().textContent())?.trim() ?? '';
    expect(text.length, `${name} text equivalent`).toBeGreaterThan(20);
  }
});

test('the group list shows three groups, one shared by two numbers with a Reply as chooser', async ({ page }) => {
  await page.goto('/lab/group-list/');
  const mock = page.locator('[data-mock="group-list"]');
  await expect(mock.locator('[data-group]')).toHaveCount(3);
  await expect(mock.locator('[data-group][data-shared]')).toHaveCount(1);
  await expect(mock.locator('[data-shared]')).toContainText('Reply as');
  // The row counts the other number in words, and the menu shows each number's phone number (0.15.3).
  await expect(mock.locator('[data-shared]')).toContainText('and 1 more');
  await expect(mock.locator('[data-shared]')).toContainText('+91 10000 99902');
  await expect(mock).not.toContainText('you reply as this');
  // A picture of the chooser, not a control: nothing in it takes focus.
  expect(await mock.locator('button, a, input, select, [tabindex]').count()).toBe(0);
});

test('the open group\'s reply box and menu stay inside its card on a narrow phone', async ({ page }) => {
  await page.goto('/lab/group-list/');
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 800 });
    const past = await page.locator('[data-mock="group-list"] [data-shared]').evaluate((card) => {
      const edge = card.getBoundingClientRect().right;
      return [...card.querySelectorAll('*')].filter((el) => el.getBoundingClientRect().right > edge + 0.5).map((el) => String(el.getAttribute('class')));
    });
    expect(past, `at ${width} px`).toEqual([]);
  }
});

test('no mock-up pushes the page sideways', async ({ page }) => {
  for (const name of ['record-flow', 'group-list']) {
    await page.goto(`/lab/${name}/`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name).toBe(true);
  }
});

for (const name of ['record-flow', 'group-list']) {
  test(`axe finds no serious or critical issue on /lab/${name}/`, async ({ page }) => {
    await page.goto(`/lab/${name}/`);
    await expect(page.locator(`[data-mock="${name}"]`)).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    // Check the finished picture: bring every part on screen once (so cards arrive),
    // then let the fades end. A word or card mid-fade is a moment of motion, not the page's text.
    for (const part of await page.locator('[data-mock] :is([data-line], [data-card], [data-row], [data-group])').all()) {
      await part.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(2000);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}
