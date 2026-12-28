import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { bigText, cutBoxes, pastTheEdge } from './reach';

// The before/after switch (ChatSwitch) on its lab page.
const URL = '/lab/chat-switch/';
const root = (page: Page) => page.locator('[data-mock="switch"]');
const tab = (page: Page, name: 'One office phone' | 'With NaradWa') => page.getByRole('tab', { name, exact: true });

/** From now on, record every real change of data-mode (a value set again to itself does not count). */
async function watchModes(page: Page) {
  await page.evaluate(() => {
    const el = document.querySelector('[data-mock="switch"]')!;
    const w = window as any;
    w.__modes = [];
    w.__modeWatch?.disconnect();
    w.__modeWatch = new MutationObserver((records) => {
      for (const r of records) {
        const now = el.getAttribute('data-mode');
        if (r.oldValue !== now) w.__modes.push(now);
      }
    });
    w.__modeWatch.observe(el, { attributes: true, attributeFilter: ['data-mode'], attributeOldValue: true });
  });
}
const modeChanges = (page: Page) => page.evaluate(() => (window as any).__modes.length as number);

/** The script has started when it rewinds the server's finished picture to the "before" side. */
async function started(page: Page) {
  await page.goto(URL);
  await expect(root(page)).toHaveAttribute('data-mode', 'before');
}

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('scripts off shows the NaradWa side', async ({ page }) => {
    await page.goto(URL);
    await expect(root(page)).toHaveAttribute('data-mode', 'after');
    await expect(tab(page, 'With NaradWa')).toHaveAttribute('aria-selected', 'true');
    await expect(tab(page, 'One office phone')).toHaveAttribute('aria-selected', 'false');
  });

  test('the finished NaradWa side shows the owner and no waiting count', async ({ page }) => {
    await page.goto(URL);
    const head = root(page).locator('.cs-head');
    await expect(head.locator('.cs-sub .is-after')).toHaveText('Sales number, assigned to Divya');
    await expect(head.locator('.cs-tally .is-after')).toHaveCount(0);
    await expect(head.locator('.cs-tally .is-before')).toHaveText(/27 unread/);
    await expect(root(page).locator('[data-say="after"]')).not.toContainText('waiting');
  });
});

// The product never writes "0 waiting" (chapter 04, Filters: only the status pill shows a number).
test('no waiting count on either side, over a whole loop', async ({ page }) => {
  await started(page);
  // One loop is two flips of 3.8 s; sample every 200 ms for that and one second more.
  const end = Date.now() + 8_600;
  const modes = new Set<string>();
  while (Date.now() < end) {
    const seen = await root(page).evaluate((el) => ({ mode: el.getAttribute('data-mode') ?? '', text: el.textContent ?? '' }));
    modes.add(seen.mode);
    expect(seen.text).not.toMatch(/waiting/i);
    await page.waitForTimeout(200);
  }
  expect([...modes].sort()).toEqual(['after', 'before']);
});

// These two wait for the state itself, with plenty of time: on a busy computer a page timer can run late.
const PATIENT = { timeout: 30_000 };

test('it flips by itself', async ({ page }) => {
  test.setTimeout(90_000);
  await started(page);
  await expect(root(page)).toHaveAttribute('data-mode', 'after', PATIENT);
  await expect(tab(page, 'With NaradWa')).toHaveAttribute('aria-selected', 'true');
});

test('a click stops the flipping', async ({ page }) => {
  await started(page);
  await tab(page, 'One office phone').click();
  await expect(root(page)).toHaveAttribute('data-mode', 'before');
  await watchModes(page);
  await page.waitForTimeout(9000);
  await expect(root(page)).toHaveAttribute('data-mode', 'before');
  expect(await modeChanges(page)).toBe(0);
});

test('arrow keys move the selection', async ({ page }) => {
  await started(page);
  const one = tab(page, 'One office phone');
  const two = tab(page, 'With NaradWa');
  await one.focus();
  await page.keyboard.press('ArrowRight');
  await expect(two).toHaveAttribute('aria-selected', 'true');
  await expect(one).toHaveAttribute('aria-selected', 'false');
  await expect(two).toBeFocused();
  await expect(root(page)).toHaveAttribute('data-mode', 'after');
  // Roving tabindex: only the selected tab is in the Tab order.
  await expect(two).toHaveAttribute('tabindex', '0');
  await expect(one).toHaveAttribute('tabindex', '-1');
  await page.keyboard.press('ArrowLeft');
  await expect(one).toHaveAttribute('aria-selected', 'true');
  await expect(one).toBeFocused();
  await expect(root(page)).toHaveAttribute('data-mode', 'before');
});

test('keys pressed with Alt, Ctrl or Meta are left to the browser and not counted as use', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL);
  await expect(root(page)).toHaveAttribute('data-hint', ''); // the script has started
  const after = await tab(page, 'With NaradWa').evaluate((el) => {
    let used = 0;
    addEventListener('nw:track', () => used++);
    const taken = (['altKey', 'ctrlKey', 'metaKey'] as const).flatMap((mod) =>
      ['ArrowLeft', 'ArrowRight', 'Home', 'End']
        .filter((key) => !el.dispatchEvent(new KeyboardEvent('keydown', { key, [mod]: true, bubbles: true, cancelable: true })))
        .map((key) => `${mod} ${key}`),
    );
    return { taken, used, mode: el.closest('[data-mock="switch"]')!.getAttribute('data-mode') };
  });
  expect(after).toEqual({ taken: [], used: 0, mode: 'after' });
});

test('reduced motion stays on the NaradWa side', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL);
  await expect(root(page)).toHaveAttribute('data-mode', 'after');
  await watchModes(page);
  await page.waitForTimeout(5000);
  await expect(root(page)).toHaveAttribute('data-mode', 'after');
  expect(await modeChanges(page)).toBe(0);
  // The tabs still work, without movement.
  await tab(page, 'One office phone').click();
  await expect(root(page)).toHaveAttribute('data-mode', 'before');
});

test('it pauses off screen', async ({ page }) => {
  test.setTimeout(90_000);
  await started(page);
  // The lab page is short, so push the rest of the page down to scroll the switch out of view.
  await page.evaluate(() => {
    const spacer = document.createElement('div');
    spacer.style.height = '4000px';
    document.querySelector('[data-mock="switch"]')!.after(spacer);
    scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect(root(page)).not.toBeInViewport();
  // The switch hears that it left the screen from its own observer. One made after it is told in the
  // same round and after it, so once this one has heard, the switch has too.
  await root(page).evaluate(
    (el) =>
      new Promise<void>((done) => {
        new IntersectionObserver(([entry], o) => {
          if (entry.isIntersecting) return;
          o.disconnect();
          done();
        }).observe(el);
      }),
  );
  await watchModes(page);
  await page.waitForTimeout(8000);
  expect(await modeChanges(page)).toBe(0);
  // Back on screen, it plays again.
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => modeChanges(page), PATIENT).toBeGreaterThan(0);
});

test('switch_used is counted once', async ({ page }) => {
  await started(page);
  await page.evaluate(() => {
    (window as any).__seen = [];
    addEventListener('nw:track', (e) => (window as any).__seen.push((e as CustomEvent).detail));
  });
  await tab(page, 'One office phone').click();
  await tab(page, 'With NaradWa').click();
  await tab(page, 'One office phone').click();
  await expect(root(page)).toHaveAttribute('data-mode', 'before');
  const seen = await page.evaluate(() => (window as any).__seen);
  expect(seen).toEqual([{ name: 'switch_used', page: 'Lab chat-switch', place: 'switch' }]);
});

test('one timer only, across hide and show', async ({ page }) => {
  await started(page);
  await page.evaluate(() => {
    let state: DocumentVisibilityState = 'visible';
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => state === 'hidden' });
    for (let i = 0; i < 3; i++) {
      state = 'hidden';
      document.dispatchEvent(new Event('visibilitychange'));
      state = 'visible';
      document.dispatchEvent(new Event('visibilitychange'));
    }
  });
  await watchModes(page);
  await page.waitForTimeout(12000);
  const n = await modeChanges(page);
  expect(n).toBeLessThanOrEqual(4);
  expect(n).toBeGreaterThanOrEqual(2); // still playing, not stopped
});

test('only the side on show is read out', async ({ page }) => {
  await started(page);
  await tab(page, 'With NaradWa').click();
  const panel = page.getByRole('tabpanel');
  await expect(panel).toHaveCount(1);
  await expect(panel).toHaveAccessibleName('With NaradWa');
  // The words for the side on show are there for a screen reader; the other side's are not.
  await expect(panel.locator('[data-say="after"]')).toBeVisible();
  await expect(panel.locator('[data-say="before"]')).toBeHidden();
  await tab(page, 'One office phone').click();
  await expect(panel).toHaveAccessibleName('One office phone');
  await expect(panel.locator('[data-say="before"]')).toBeVisible();
  await expect(panel.locator('[data-say="after"]')).toBeHidden();
  await expect(page.locator('[data-mock="switch"] [aria-hidden="true"] :is(a, button, input, [tabindex])')).toHaveCount(0);
});

test('axe finds no serious or critical issue, on either side', async ({ page }) => {
  await started(page);
  for (const name of ['With NaradWa', 'One office phone'] as const) {
    await tab(page, name).click();
    await page.waitForTimeout(1500); // let the picture settle
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`), name).toEqual([]);
  }
});

// Very large text on the narrowest phone: nothing of the picture is cut off out of reach, on either side.
test.describe('at 320 px with 200% text', () => {
  test.use({ reducedMotion: 'reduce' });
  for (const mode of ['after', 'before'] as const) {
    test(`the ${mode} side is all reachable, and the page does not scroll sideways`, async ({ page }) => {
      await bigText(page, URL);
      await root(page).evaluate((el, m) => el.setAttribute('data-mode', m), mode);
      await page.waitForTimeout(100);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await pastTheEdge(page)).toEqual([]);
      expect(await cutBoxes(page)).toEqual([]);
    });
  }
});

test('at normal text sizes the picture never scrolls and takes no extra tab stop', async ({ page }) => {
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    const extra = await root(page).evaluate((el) =>
      [el, ...el.querySelectorAll('*')]
        .filter((e) => e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX))
        .length + el.querySelectorAll('[tabindex="0"]:not([role="tab"])').length,
    );
    expect(extra, `at ${width} px`).toBe(0);
  }
});
