import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { bigText, cutBoxes, pastTheEdge } from './reach';

// The six supporting mock-ups, each on its own lab page (Task 10).

// The waiting board (task M2). The product shows the hourglass pill "N minutes" on a row only after a
// waiting alert has gone for that wait (chapter 04, chat row: "A chat that is merely waiting shows no
// pill"); a row that is only waiting shows the time of its last message in that place.
const minutes = (t: string) => {
  const m = /^(\d+) minutes$/.exec(t.trim());
  expect(m, `"${t}" is written as whole minutes`).not.toBeNull();
  return Number(m![1]);
};
const LIMIT = 10;
const CLOCK = /^\d{1,2}:\d{2} (AM|PM)$/;

const boardRows = (page: Page) =>
  page.locator('[data-mock="waiting-board"] [data-row]').evaluateAll((rows) =>
    rows.map((row) => ({
      m: row.getAttribute('data-m') ?? '',
      time: row.querySelector('[data-time]')?.textContent?.trim() ?? '',
      pill: row.querySelector('[data-pill]')?.textContent?.trim() ?? '',
      text: (row.textContent ?? '').replace(/\s+/g, ' ').trim(),
      late: row.hasAttribute('data-late'),
      alert: row.querySelector('[data-alert]')?.textContent?.trim() ?? '',
    })),
  );

test('waiting board: only the row whose alert has gone shows the pill, and the board starts again', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/lab/waiting-board/');
  await page.locator('[data-mock="waiting-board"]').scrollIntoViewIfNeeded();
  let sawLate = false;
  let restarted = false;
  let wasLate = false;
  let times: string[] | null = null;
  for (let i = 0; i < 30; i++) {
    const rows = await boardRows(page);
    expect(rows).toHaveLength(3);
    // The time of each row's last message never moves while the minutes go by.
    times ??= rows.map((r) => r.time);
    expect(rows.map((r) => r.time)).toEqual(times);
    for (const r of rows) expect(r.time, 'each row shows the time of its last message').toMatch(CLOCK);
    const late = rows.filter((r) => r.late);
    expect(late.length, `sample ${i}: ${rows.map((r) => r.text).join(' / ')}`).toBeLessThanOrEqual(1);
    for (const r of late) {
      expect(minutes(r.pill)).toBeGreaterThanOrEqual(LIMIT);
      expect(r.alert).toBe('Ananya alerted');
    }
    for (const r of rows.filter((r) => !r.late)) expect(r.pill, `a row that is only waiting shows no pill: ${r.text}`).toBe('');
    if (late.length) sawLate = true;
    if (wasLate && !late.length) restarted = true;
    wasLate = late.length > 0;
    await page.waitForTimeout(1000);
  }
  expect(sawLate, 'a row reached the limit').toBe(true);
  expect(restarted, 'the board started again').toBe(true);
});

test('waiting board: no minutes on a row that is only waiting, over a whole loop', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/lab/waiting-board/');
  await page.locator('[data-mock="waiting-board"]').scrollIntoViewIfNeeded();
  // One loop is six steps of 2 s (the alerting row from 7 to 12 minutes, then the restart); sample
  // every 200 ms for that and one second more.
  const end = Date.now() + 13_000;
  let samples = 0;
  while (Date.now() < end) {
    const rows = await boardRows(page);
    for (const r of rows.filter((r) => !r.late)) expect(r.text, 'a merely waiting row shows no minutes').not.toMatch(/\bmin(ute)?s?\b/);
    expect(rows.filter((r) => /\bmin(ute)?s?\b/.test(r.text)).length).toBeLessThanOrEqual(1);
    samples++;
    await page.waitForTimeout(200);
  }
  expect(samples).toBeGreaterThan(30);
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
  const before = (await boardRows(page)).map((r) => r.m);
  for (const m of before) expect(m).toMatch(/^\d+$/);
  await page.waitForTimeout(4500); // more than two steps of the time-lapse
  const after = (await boardRows(page)).map((r) => r.m);
  expect(after).toEqual(before);
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('waiting board: the finished picture shows the pill only on the alerted row', async ({ page }) => {
    await page.goto('/lab/waiting-board/');
    const rows = await boardRows(page);
    expect(rows.map((r) => r.pill)).toEqual(['', '', '10 minutes']);
    expect(rows.map((r) => r.time)).toEqual(['11:48 AM', '11:45 AM', '11:42 AM']);
    expect(rows.map((r) => r.late)).toEqual([false, false, true]);
    expect(rows[2].alert).toBe('Ananya alerted');
    const sr = await page.locator('[data-mock="waiting-board"] .sr-only').textContent();
    expect(sr).not.toMatch(/Kavya Reddy 4 minutes/);
  });

  // The product's row has no owner's name, and its number is the number's own name in plain words.
  test('waiting board rows carry no owner name, and the numbers read Support and Sales', async ({ page }) => {
    for (const width of [360, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/lab/waiting-board/');
      const rows = page.locator('[data-mock="waiting-board"] [data-row]');
      for (const text of await rows.allTextContents()) expect(text, `at ${width} px`).not.toMatch(/Rohit|Ananya(?! alerted)/);
      await expect(rows.locator('[data-number]')).toHaveText(['Support', 'Sales', 'Sales']);
    }
  });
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
  // The row counts the other number in words, and the menu shows each number's phone number (0.15.3).
  await expect(mock.locator('[data-shared]')).toContainText('and 1 more');
  await expect(mock.locator('[data-shared]')).toContainText('+91 10000 99902');
  await expect(mock).not.toContainText('you reply as this');
  // A picture of the chooser, not a control: nothing in it takes focus.
  expect(await mock.locator('button, a, input, select, [tabindex]').count()).toBe(0);
});

test('the phone frame shows the product\'s filters and tab bar', async ({ page }) => {
  await page.goto('/lab/phone-frame/');
  const mock = page.locator('[data-mock="phone-frame"]');
  expect((await mock.locator('.filters .pill').allTextContents()).map((t) => t.trim())).toEqual(['Views', 'Open', 'Assignee', 'Waiting']);
  expect((await mock.locator('.tab').allTextContents()).map((t) => t.trim())).toEqual(['Inbox', 'Insights', 'Contacts', 'Broadcasts', 'More']);
  await expect(mock.locator('.clock')).toHaveText(/^\s*12 minutes\s*$/);
  // Every filter on show is whole: none is cut by the edge of the phone, on the narrowest screen too.
  const whole = () => mock.locator('.filters').evaluate((el) => el.scrollWidth <= el.clientWidth);
  expect(await whole()).toBe(true);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await whole()).toBe(true);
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

test('lit lines: at 320 px with 200% text a long word wraps, so nothing reaches past the screen', async ({ page }) => {
  await bigText(page, '/lab/lit-lines/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await pastTheEdge(page)).toEqual([]);
  expect(await cutBoxes(page)).toEqual([]);
});

test.describe('phone frame at 320 px with 200% text', () => {
  test.use({ reducedMotion: 'reduce' });
  test('nothing of the phone picture is hidden out of reach, and the page does not scroll sideways', async ({ page }) => {
    await bigText(page, '/lab/phone-frame/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await pastTheEdge(page)).toEqual([]);
    expect(await cutBoxes(page)).toEqual([]);
  });
});

test('phone frame: at normal text sizes the picture never scrolls and takes no tab stop', async ({ page }) => {
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/lab/phone-frame/');
    const extra = await page.locator('[data-mock="phone-frame"]').evaluate((el) =>
      [el, ...el.querySelectorAll('*')].filter(
        (e) => (e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX)) || e.getAttribute('tabindex') === '0',
      ).length,
    );
    expect(extra, `at ${width} px`).toBe(0);
  }
});

test('a picture box takes a tab stop and a name only when it can really scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/lab/phone-frame/');
  const box = page.locator('.phone-scroll').first();
  await expect(box).toHaveAttribute('data-scroll-box', '');
  const setInside = (width: string, overflow: string) =>
    box.evaluate(
      async (el, [width, overflow]) => {
        el.style.overflowX = overflow;
        (el.firstElementChild as HTMLElement).style.inlineSize = width;
        // Two frames: the size watcher has run by then.
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      },
      [width, overflow],
    );
  // Too wide, but the box does not scroll: there is nothing for a keyboard to do here.
  await setInside('60rem', 'visible');
  expect(await box.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  for (const a of ['tabindex', 'role', 'aria-label', 'data-scrolls']) await expect(box).not.toHaveAttribute(a);
  // Now it scrolls.
  await setInside('61rem', 'auto');
  await expect(box).toHaveAttribute('tabindex', '0');
  await expect(box).toHaveAttribute('role', 'group');
  await expect(box).toHaveAttribute('aria-label', /scrolls sideways/);
  // And it fits again.
  await setInside('10rem', 'auto');
  for (const a of ['tabindex', 'role', 'aria-label', 'data-scrolls']) await expect(box).not.toHaveAttribute(a);
});
