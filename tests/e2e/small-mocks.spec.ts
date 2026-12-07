import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The six supporting mock-ups, each on its own lab page (Task 10).

// The product writes every wait in whole minutes ("7 min"), never as a seconds clock (ruling R31).
const minutes = (t: string) => {
  const m = /^(\d+) min$/.exec(t.trim());
  expect(m, `"${t}" is written as whole minutes`).not.toBeNull();
  return Number(m![1]);
};
const LIMIT = 10;

const boardRows = (page: Page) =>
  page.locator('[data-mock="waiting-board"] [data-row]').evaluateAll((rows) =>
    rows.map((row) => ({
      clock: row.querySelector('[data-clock]')?.textContent ?? '',
      late: row.hasAttribute('data-late'),
      alert: row.querySelector('[data-alert]')?.textContent?.trim() ?? '',
    })),
  );

test('waiting board never shows two rows past the 10 min limit, and starts again', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/lab/waiting-board/');
  await page.locator('[data-mock="waiting-board"]').scrollIntoViewIfNeeded();
  let sawLate = false;
  let restarted = false;
  let previous: number[] | null = null;
  for (let i = 0; i < 50; i++) {
    const rows = await boardRows(page);
    expect(rows).toHaveLength(3);
    const waits = rows.map((r) => minutes(r.clock));
    const past = rows.filter((r) => minutes(r.clock) >= LIMIT);
    expect(past.length, `sample ${i}: ${rows.map((r) => r.clock).join(' / ')}`).toBeLessThanOrEqual(1);
    for (const r of past) {
      expect(r.late, `the row at ${r.clock} is marked late`).toBe(true);
      expect(r.alert).toBe('Ananya alerted');
    }
    for (const r of rows.filter((r) => minutes(r.clock) < LIMIT)) expect(r.late, `the row at ${r.clock} is not late`).toBe(false);
    if (past.length) sawLate = true;
    // The restart: the alerting row drops from past the limit back below it between two samples.
    if (previous && previous[2] > LIMIT && waits[2] < LIMIT) restarted = true;
    previous = waits;
    await page.waitForTimeout(1000);
  }
  expect(sawLate, 'a row reached the limit').toBe(true);
  expect(restarted, 'the board started again').toBe(true);
});

test('waiting board stops its clocks while it is off screen', async ({ page }) => {
  await page.goto('/lab/waiting-board/');
  await page.locator('[data-mock="waiting-board"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    document.body.style.paddingBlockEnd = '300vh';
    scrollTo(0, document.documentElement.scrollHeight);
  });
  await page.waitForTimeout(500);
  const before = (await boardRows(page)).map((r) => r.clock).join(' ');
  await page.waitForTimeout(4500); // more than two steps of the time-lapse
  const after = (await boardRows(page)).map((r) => r.clock).join(' ');
  expect(after).toBe(before);
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('lit lines are readable with scripts off', async ({ page }) => {
    await page.goto('/lab/lit-lines/');
    const words = page.locator('[data-mock="lit-lines"] [data-word]');
    expect(await words.count()).toBeGreaterThan(20);
    const opacities = await words.evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(opacities.every((o) => o === '1')).toBe(true);
    const asides = await page.locator('[data-mock="lit-lines"] aside').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(asides).toEqual(['1', '1', '1']);
  });
});

test('lit lines: each sentence is one sentence to a screen reader, and lights up once it is on screen', async ({ page }) => {
  await page.goto('/lab/lit-lines/');
  const mock = page.locator('[data-mock="lit-lines"]');
  // The accessibility tree holds each sentence whole, once; the lit word-by-word copy is not in it.
  const tree = await mock.ariaSnapshot();
  for (const sentence of [
    'When a salesperson leaves, the chats stay with the company.',
    'When a customer waits, you see it before they complain.',
    'When three people open a chat, one of them replies.',
  ]) {
    expect(tree.split(sentence).length - 1, sentence).toBe(1);
  }
  expect(tree).toContain("Every conversation lives in your company's own NaradWa, not on someone's handset.");
  const last = mock.locator('[data-line]').last();
  await last.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect(last).toHaveAttribute('data-lit', '');
  await expect(last.locator('[data-word]').last()).toHaveCSS('opacity', '1');
});

test('a line taller than the lighting area still lights', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 300 });
  await page.goto('/lab/lit-lines/');
  const line = page.locator('[data-mock="lit-lines"] [data-line]').first();
  const height = await line.evaluate((el) => el.getBoundingClientRect().height);
  expect(height, 'the line is taller than 60% of the lighting area').toBeGreaterThan(300 * 0.7 * 0.6);
  await line.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await expect(line).toHaveAttribute('data-lit', '', { timeout: 3000 });
});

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

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('record flow shows all three cards with reduced motion', async ({ page }) => {
    await page.goto('/lab/record-flow/');
    const cards = page.locator('[data-mock="record-flow"] [data-card]');
    await expect(cards).toHaveCount(3);
    for (const [i, text] of ['Message', 'Opened in Helpdesk', 'Customer record'].entries()) {
      const card = cards.nth(i);
      await expect(card).toContainText(text);
      await expect(card).toBeVisible();
      await expect(card).toHaveCSS('opacity', '1');
      await expect(card).toHaveCSS('transform', 'none');
    }
    for (const link of await page.locator('[data-mock="record-flow"] [data-link]').all()) await expect(link).toHaveCSS('transform', 'none');
  });

  test('lit lines are at full strength with reduced motion', async ({ page }) => {
    await page.goto('/lab/lit-lines/');
    const opacities = await page
      .locator('[data-mock="lit-lines"] [data-word]')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(opacities.length).toBeGreaterThan(20);
    expect(opacities.every((o) => o === '1')).toBe(true);
  });

  test('the board and the presence card hold their finished picture', async ({ page }) => {
    await page.goto('/lab/waiting-board/');
    const first = await boardRows(page);
    expect(first.filter((r) => r.late)).toHaveLength(1);
    await page.waitForTimeout(1500);
    expect(await boardRows(page)).toEqual(first);

    await page.goto('/lab/presence-card/');
    const card = page.locator('[data-mock="presence-card"]');
    await expect(card.locator('[data-note]')).toHaveCSS('opacity', '1');
    await expect(card.locator('[data-status]')).toHaveText('Rohit is viewing');
    await expect(card.locator('[data-note]')).toContainText('can we give him 30 days credit?');
  });
});

test('presence card shows viewing, then the private note', async ({ page }) => {
  await page.goto('/lab/presence-card/');
  const card = page.locator('[data-mock="presence-card"]');
  await card.scrollIntoViewIfNeeded();
  const status = card.locator('[data-status]');
  const note = card.locator('[data-note]');
  await expect(status).toHaveText('Rohit is viewing');
  // Step 0: the script has taken over and the note is hidden. Step 1: the note shows. The line never changes.
  await expect(card).toHaveAttribute('data-step', '0');
  await expect(note).toHaveCSS('opacity', '0');
  await expect(status).toHaveText('Rohit is viewing');
  await expect(card).toHaveAttribute('data-step', '1', { timeout: 6000 });
  await expect(note).toHaveCSS('opacity', '1', { timeout: 2000 });
  await expect(status).toHaveText('Rohit is viewing');
});

test('presence card never says writing a note or was mentioned', async ({ page }) => {
  await page.goto('/lab/presence-card/');
  const card = page.locator('[data-mock="presence-card"]');
  await card.scrollIntoViewIfNeeded();
  const seen: string[] = [];
  // One whole loop is the card going from step 0 to step 1 and back to 0 (the script sets data-step);
  // keep sampling for one second more.
  const steps: string[] = [];
  let loopEndedAt = 0;
  for (let i = 0; i < 200 && !(loopEndedAt && i >= loopEndedAt + 5); i++) {
    seen.push((await card.innerText()).replace(/\s+/g, ' '));
    const step = (await card.getAttribute('data-step')) ?? '';
    if (steps.at(-1) !== step) steps.push(step);
    if (!loopEndedAt && steps.join('') === '010') loopEndedAt = i;
    await page.waitForTimeout(200);
  }
  expect(steps.join('')).toBe('010');
  const all = seen.join(' | ');
  expect(all).not.toContain('writing a note');
  expect(all).not.toContain('was mentioned');
  expect(all).toContain('Rohit is viewing');
});

test('every mock-up gives a text equivalent and hides its picture from screen readers', async ({ page }) => {
  for (const name of ['waiting-board', 'presence-card', 'record-flow', 'group-list', 'phone-frame']) {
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
  // A picture of the chooser, not a control: nothing in it takes focus.
  expect(await mock.locator('button, a, input, select, [tabindex]').count()).toBe(0);
});

test('no mock-up pushes the page sideways', async ({ page }) => {
  for (const name of ['waiting-board', 'presence-card', 'record-flow', 'group-list', 'phone-frame', 'lit-lines']) {
    await page.goto(`/lab/${name}/`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name).toBe(true);
  }
});

for (const name of ['waiting-board', 'presence-card', 'record-flow', 'group-list', 'phone-frame', 'lit-lines']) {
  test(`axe finds no serious or critical issue on /lab/${name}/`, async ({ page }) => {
    // The presence card's note fades in and out in a loop, and axe read mid-fade sees blended colours,
    // not the page's text. So that one card is checked in its finished picture (reduced motion); every
    // other mock-up is checked as it plays, as before.
    if (name === 'presence-card') await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/lab/${name}/`);
    await expect(page.locator(`[data-mock="${name}"]`)).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    // Check the finished picture: bring every part on screen once (so lines light and cards arrive),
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
