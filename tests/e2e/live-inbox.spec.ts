import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The live inbox on its lab page: a chat arrives, gets an owner, a private note, an answer, and is resolved.
const URL = '/lab/live-inbox/';
const inbox = (page: Page) => page.locator('[data-mock="inbox"]');
const msgs = (page: Page) => inbox(page).locator('.msg');

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('scripts off shows the resolved chat', async ({ page }) => {
    await page.goto(URL);
    await expect(inbox(page)).toHaveAttribute('data-state', 'resolved');
    await expect(msgs(page)).toHaveCount(4);
    await expect(inbox(page).locator('[data-captions] li').nth(4)).toHaveAttribute('aria-current', 'step');
    // The product's own words for an empty inbox, and its way of counting a wait.
    await expect(inbox(page).locator('.empty')).toHaveText(/You're all caught up\s*No one is waiting for a reply\./);
    await expect(inbox(page).locator('[data-new-chat] .wait')).toHaveText(/^\d+ min$/);
  });
});

test('it plays to Resolved', async ({ page }) => {
  await page.goto(URL);
  await expect(inbox(page)).toHaveAttribute('data-state', 'arrived', { timeout: 20_000 });
  await expect(inbox(page)).toHaveAttribute('data-state', 'resolved', { timeout: 20_000 });
  await expect(msgs(page)).toHaveCount(4);
});

test('captions follow the state', async ({ page }) => {
  await page.goto(URL);
  const items = inbox(page).locator('ol[data-captions] > li');
  await expect(items).toHaveCount(5);
  await expect(items).toHaveText([
    'A chat arrives',
    'It gets an owner',
    'The team talks privately',
    'The customer is answered',
    'Resolved',
  ].map((t) => new RegExp(t)));
  await expect(inbox(page)).toHaveAttribute('data-state', 'noted', { timeout: 20_000 });
  await expect(items.nth(2)).toHaveAttribute('aria-current', 'step');
  await expect(inbox(page).locator('[data-captions] [aria-current]')).toHaveCount(1);
});

test('one loop only, across hide and show', async ({ page }) => {
  test.setTimeout(150_000);
  // Record every data-state change in every document the tab loads. Two loops running side by side
  // move the same four nodes, so the count alone cannot see them; the order of states can.
  const log: { doc: string; from: string | null; to: string; t: number }[] = [];
  await page.exposeFunction('__inboxState', (doc: string, from: string | null, to: string, t: number) => {
    log.push({ doc, from, to, t });
  });
  await page.addInitScript(() => {
    const doc = Math.random().toString(36).slice(2);
    new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target as HTMLElement;
        if (el.dataset.mock !== 'inbox') continue;
        (window as any).__inboxState(doc, r.oldValue, el.dataset.state, performance.now());
      }
    }).observe(document, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['data-state'] });
  });
  await page.goto(URL);
  const setHidden = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);

  // One loop means one story at a time: each change is the next step, or a fresh start at idle
  // (a restart after hiding is allowed); never a step backwards or sideways, and never two steps
  // closer together than the quickest step of the story (900 ms, assigned to noted).
  const NEXT: Record<string, string> = {
    idle: 'arrived', arrived: 'assigned', assigned: 'noted', noted: 'answered', answered: 'resolved', resolved: 'idle',
  };
  const MIN_GAP = 800;
  const checkSequence = (minResolved: number) => {
    const bad: string[] = [];
    const last = new Map<string, { state: string; t: number }>();
    for (const { doc, from, to, t } of log) {
      if (from === to) continue; // the same value written again (reset() while already idle)
      const prev = last.get(doc) ?? { state: 'resolved', t: -Infinity }; // each document starts as the HTML drew it
      if (to !== 'idle' && to !== NEXT[prev.state]) bad.push(`${prev.state} -> ${to}`);
      if (to !== 'idle' && t - prev.t < MIN_GAP) bad.push(`${prev.state} -> ${to} after ${Math.round(t - prev.t)} ms`);
      last.set(doc, { state: to, t });
    }
    expect(bad, 'data-state changes out of story order: a second loop is running').toEqual([]);
    // It cannot pass empty: the log saw the story told to the end (once by 45 s, twice by the finish).
    expect(log.filter((r) => r.to === 'resolved' && r.from !== 'resolved').length).toBeGreaterThanOrEqual(minResolved);
  };

  let max = 0;
  let waitsSeen = 0;
  const start = Date.now();
  let step = 0;
  while (Date.now() - start < 45_000) {
    const n = await msgs(page).count();
    max = Math.max(max, n);
    // The product counts a wait in whole minutes: whenever the row's waiting chip shows, it reads "N min".
    const wait = await page.evaluate(() => {
      const meta = document.querySelector('[data-mock="inbox"] [data-meta]');
      return meta && !meta.classList.contains('is-on') ? meta.querySelector('.wait')!.textContent!.trim() : null;
    });
    if (wait !== null) {
      waitsSeen++;
      expect(wait).toMatch(/^\d+ min$/);
    }
    const t = Date.now() - start;
    // Midway: hidden then visible twice, then back and forward once.
    if (step === 0 && t > 10_000) { await setHidden(true); step++; }
    else if (step === 1 && t > 11_000) { await setHidden(false); step++; }
    else if (step === 2 && t > 13_000) { await setHidden(true); step++; }
    else if (step === 3 && t > 13_500) { await setHidden(false); step++; }
    else if (step === 4 && t > 20_000) {
      await page.goto('/');
      await page.goBack();
      await page.goForward();
      await page.goBack();
      await expect(inbox(page)).toBeAttached();
      step++;
    }
    // While it plays, things that must NOT start a second loop: a "visible" event while already
    // visible, and a scroll that crosses the on-screen threshold without leaving the screen.
    else if (step === 5 && t > 27_000) { await setHidden(false); step++; }
    else if (step === 6 && t > 30_000) {
      await page.evaluate(async () => {
        const r = document.querySelector('[data-mock="inbox"] [data-app]')!.getBoundingClientRect();
        const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
        scrollBy(0, r.top + r.height * 0.85); // about 15% still on screen
        await frame();
        scrollTo(0, 0);
        await frame();
      });
      step++;
    }
    await page.waitForTimeout(250);
  }
  expect(step).toBe(7);
  expect(max).toBeGreaterThan(0);
  expect(max).toBeLessThanOrEqual(4);
  expect(waitsSeen, 'the waiting chip was seen while the chat waited').toBeGreaterThan(0);
  checkSequence(1);

  // It still plays after all that, and a hidden tab really holds it still.
  await expect(inbox(page)).toHaveAttribute('data-state', 'arrived', { timeout: 25_000 });
  await setHidden(true);
  const frozen = await inbox(page).getAttribute('data-state');
  await page.waitForTimeout(4_000);
  await expect(inbox(page)).toHaveAttribute('data-state', frozen!);
  await setHidden(false);
  await expect(inbox(page)).toHaveAttribute('data-state', 'resolved', { timeout: 25_000 });
  expect(await msgs(page).count()).toBeLessThanOrEqual(4);

  checkSequence(2);
});

test('the finished chat fits inside the inbox, nothing clipped', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    await page.evaluate(() => document.fonts.ready);
    const fit = await page.evaluate(() => {
      const body = document.querySelector<HTMLElement>('[data-mock="inbox"] [data-body]')!;
      return { scroll: body.scrollHeight, client: body.clientHeight, page: document.documentElement.scrollWidth };
    });
    expect(fit.scroll, `messages fit at ${width} px`).toBeLessThanOrEqual(fit.client);
    expect(fit.page, `no sideways scroll at ${width} px`).toBeLessThanOrEqual(width);
  }
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('reduced motion does not move', async ({ page }) => {
    await page.goto(URL);
    await expect(inbox(page)).toHaveAttribute('data-state', 'resolved');
    await expect(msgs(page)).toHaveCount(4);
    await page.waitForTimeout(6_000);
    await expect(inbox(page)).toHaveAttribute('data-state', 'resolved');
    await expect(msgs(page)).toHaveCount(4);
  });

  // Run with motion reduced so axe sees the settled picture, not a bubble halfway through fading in.
  // axe does not reliably judge contrast inside the aria-hidden picture; that is checked by hand
  // (see the task 8 report). This test is about the page and the parts readers reach: the hidden
  // story paragraph and the captions.
  test('axe finds no serious or critical issue on the lab page', async ({ page }) => {
    await page.goto(URL);
    // It cannot pass on an empty or missing page.
    await expect(inbox(page)).toBeVisible();
    expect(await msgs(page).count()).toBe(4);
    await expect(inbox(page).locator('[data-captions] > li')).toHaveCount(5);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
