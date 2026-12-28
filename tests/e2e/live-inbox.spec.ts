import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { bigText, cutBoxes, pastTheEdge } from './reach';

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
    // The product's own words for a conversation column with no chat open (chapter 04, layout).
    await expect(inbox(page).locator('.empty')).toHaveText(/No chat selected\s*Pick a conversation from the list to start replying\./);
  });

  test('the finished picture shows the product list head and assign menu', async ({ page }) => {
    await page.goto(URL);
    const root = inbox(page);
    // Only the status pill carries a number: the open chats, while it reads Open (chapter 04, Filters).
    await expect(root.locator('[data-status-pill]')).toHaveText(/^Open\s*12$/);
    await expect(root.locator('.list-head')).not.toContainText('Waiting');
    // The row shows the time of its latest message, not a minutes pill (no alert has gone).
    await expect(root.locator('[data-new-chat] [data-meta]')).not.toContainText('min');
    // The assignee menu: Assign to me, the Team list (alphabetical, green dot only for Online), Unassign.
    const pop = root.locator('[data-pop]');
    // The picture is Ananya's own screen, and the product's Team list leaves out the viewer
    // (AssigneeMenu.tsx: `.filter((m) => m.user !== me?.user)`), under a "Team" label.
    await expect(pop.locator('[data-item] [data-label]')).toHaveText(['Assign to me', 'Imran', 'Rohit', 'Unassign']);
    await expect(pop.locator('[data-item]').nth(1)).toContainText('Gets access to this chat');
    await expect(pop.locator('p')).toHaveText('Team');
    await expect(pop.locator('[data-online]')).toHaveCount(1);
    await expect(pop.locator('[data-item]').nth(2).locator('[data-online]')).toHaveCount(1);
    await expect(pop).not.toContainText(/Sales|Dispatch|Accounts/);
    // Resolved takes the chat off the Open list (chapter 04, Chat status): the row is gone and the
    // count does not include it.
    await expect(root.locator('[data-chat-list]')).toHaveClass(/is-left/);
    await expect(root.locator('[data-new-chat]')).toHaveCSS('opacity', '0');
    // Times carry AM/PM, as the product's clock times do.
    const times = await root.locator('.meta-plain, .msg small').allTextContents();
    expect(times.length).toBeGreaterThan(4);
    for (const t of times) expect(t.trim()).toMatch(/^\d{1,2}:\d{2} (AM|PM)$/);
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
  const start = Date.now();
  let step = 0;
  while (Date.now() - start < 45_000) {
    const n = await msgs(page).count();
    max = Math.max(max, n);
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

// No alert goes in this story, so no waiting pill (chapter 04: "A chat that is merely waiting shows
// no pill"); no "Waiting N" count anywhere (only the status pill has a number); no team words in the
// assign menu. Sampled every 200 ms over one whole loop (about 20 s) and one second more.
test('no wait pill, no waiting count and no team words, over a whole loop', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto(URL);
  await expect(inbox(page)).toHaveAttribute('data-state', 'idle', { timeout: 10_000 });
  const end = Date.now() + 21_000;
  let samples = 0;
  const states = new Set<string>();
  while (Date.now() < end) {
    const seen = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>('[data-mock="inbox"]')!;
      const picture = root.querySelector('.frame')!;
      return {
        state: root.dataset.state ?? '',
        text: (picture.textContent ?? '').replace(/\s+/g, ' '),
        pop: (root.querySelector('[data-pop]')?.textContent ?? '').replace(/\s+/g, ' '),
      };
    });
    states.add(seen.state);
    expect(seen.text, 'no minutes pill').not.toMatch(/\d+ min(ute)?s?\b/);
    expect(seen.text, 'no waiting count').not.toMatch(/Waiting\s*\d|\d+\s*waiting/i);
    expect(seen.pop, 'no team words beside a name').not.toMatch(/Sales|Dispatch|Accounts/);
    samples++;
    await page.waitForTimeout(200);
  }
  expect(samples).toBeGreaterThan(50);
  expect([...states]).toEqual(expect.arrayContaining(['arrived', 'assigned', 'resolved']));
});

// The count and the list agree in every state: 12 open chats, 13 while Meera Textiles' chat is in
// the list. After the reply the row's preview shows the ticks and then our own words, with no "You:",
// since the picture is Ananya's own screen (ChatRowItem.tsx, 0.15.3).
test('the open count matches the list, and the row shows the ticks and our words after the reply, over a whole loop', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto(URL);
  await expect(inbox(page)).toHaveAttribute('data-state', 'idle', { timeout: 10_000 });
  const end = Date.now() + 21_000;
  const states = new Set<string>();
  let sawOurs = false;
  while (Date.now() < end) {
    const seen = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>('[data-mock="inbox"]')!;
      const list = root.querySelector('[data-chat-list]')!;
      const sub = root.querySelector('[data-sub]')!;
      return {
        state: root.dataset.state ?? '',
        inList: !list.classList.contains('is-idle') && !list.classList.contains('is-left'),
        count: root.querySelector('[data-open-count]')!.textContent!.trim(),
        subOn: sub.classList.contains('is-on'),
      };
    });
    states.add(seen.state);
    expect(seen.count, `state ${seen.state}`).toBe(seen.inList ? '13' : '12');
    expect(seen.inList, `state ${seen.state}`).toBe(['arrived', 'assigned', 'noted', 'answered'].includes(seen.state));
    if (seen.state === 'answered' && seen.subOn) sawOurs = true;
    await page.waitForTimeout(200);
  }
  expect([...states]).toEqual(expect.arrayContaining(['idle', 'arrived', 'answered', 'resolved']));
  expect(sawOurs, 'the preview switched to the reply while the chat was answered').toBe(true);
  const ours = inbox(page).locator('[data-sub] > :last-child');
  await expect(ours).toHaveText(/^\s*Yes, dispatched at 11 am today/);
  await expect(ours.locator('.ticks svg')).toHaveCount(1);
});

// The product's reply box (Composer.tsx): no Reply and Private note tabs; the lock button turns the box
// into a private note, and the box says so. On a phone the words are shorter.
test('the lock button turns the reply box into a private note, in the product\'s words', async ({ page }) => {
  await page.goto(URL);
  const typed = inbox(page).locator('[data-typed]');
  await expect(typed).toHaveAttribute('data-ph', 'Type a message, / for saved replies');
  await expect(typed).toHaveAttribute('data-ph-short', 'Message');
  await expect(inbox(page).locator('[data-composer]')).not.toHaveClass(/is-note/);
  await expect(inbox(page)).toHaveAttribute('data-state', 'noted', { timeout: 20_000 });
  await expect(inbox(page).locator('[data-composer]')).toHaveClass(/is-note/);
  await expect(typed).toHaveAttribute('data-ph', 'Write a private note. Only your team sees it.');
  await expect(typed).toHaveAttribute('data-ph-short', 'Private note');
  await expect(inbox(page).locator('[data-composer] [data-lock]')).toHaveCount(1);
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

// Very large text on the narrowest phone: nothing of the inbox is cut off out of reach.
test.describe('at 320 px with 200% text', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the finished picture and the assign menu are all reachable, and the page does not scroll sideways', async ({ page }) => {
    await bigText(page, URL);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await pastTheEdge(page)).toEqual([]);
    // The assign menu, shown as it is in the story's second step.
    await inbox(page).locator('[data-pop]').evaluate((el) => el.classList.add('is-open'));
    await page.waitForTimeout(400);
    expect(await pastTheEdge(page)).toEqual([]);
    expect(await cutBoxes(page)).toEqual([]);
  });
});

test('at normal text sizes the picture never scrolls and takes no tab stop', async ({ page }) => {
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    const extra = await inbox(page).evaluate((el) =>
      [el, ...el.querySelectorAll('*')].filter(
        (e) => (e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX)) || e.getAttribute('tabindex') === '0',
      ).length,
    );
    expect(extra, `at ${width} px`).toBe(0);
  }
});
