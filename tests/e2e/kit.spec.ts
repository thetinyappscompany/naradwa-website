import { existsSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import { bigText, pastTheEdge } from './reach';

// The page kit's showcase: every shared page part once, on a lab-only page.
const KIT = '/lab/kit/all/';

// Tests never reach the network: every wa.me request is answered locally (ruling R7).
test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

/** Opens the showcase, and fails at once if it is missing (a 404 page would pass some checks). */
async function open(page: Page, waitUntil: 'load' | 'domcontentloaded' = 'load') {
  const res = await page.goto(KIT, { waitUntil });
  expect(res?.status(), `${KIT} status`).toBe(200);
}

/** Scrolls through the page so every reveal has played, then waits for every animation to end. */
async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const step = innerHeight / 2;
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 50));
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null)));
  });
}

test('no sideways scroll at 320, 360, 768, 1280 and 1440 px', async ({ page }) => {
  for (const width of [320, 360, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    await page.evaluate(() => document.fonts.ready);
    const { doc, win } = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: innerWidth }));
    expect(doc, `page width at ${width} px`).toBeLessThanOrEqual(win);
  }
});

test('axe finds no serious or critical issue', async ({ page }) => {
  await open(page);
  await settle(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
});

test('one h1, and the hero buttons are in the first screen at 360 by 740', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  await settle(page);
  await expect(page.locator('h1')).toHaveCount(1);
  const pair = page.locator('main [data-cta-pair]').first();
  for (const name of ['Chat on WhatsApp', 'Book a demo']) {
    const box = await pair.getByRole('link', { name }).boundingBox();
    expect(box, name).not.toBeNull();
    expect(box!.y + box!.height, `${name} bottom edge`).toBeLessThanOrEqual(740);
  }
});

test('the h1 is visible at once', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const h1 = document.querySelector('h1');
      (window as any).__h1Opacity = h1 ? getComputedStyle(h1).opacity : null;
    });
  });
  await open(page, 'domcontentloaded');
  expect(await page.evaluate(() => (window as any).__h1Opacity)).toBe('1');
});

test('closing card: one data-section="closing", an h2, both buttons with the exact labels, each on one line', async ({ page }) => {
  await open(page);
  await settle(page);
  const closing = page.locator('[data-section="closing"]');
  await expect(closing).toHaveCount(1);
  await expect(closing.locator('h2')).toHaveCount(1);
  for (const name of ['Chat on WhatsApp', 'Book a demo']) {
    const link = closing.getByRole('link', { name, exact: true });
    await expect(link).toHaveCount(1);
    await expect(link).toBeVisible();
    const { h, lh } = await link.evaluate((el) => {
      const label = el.querySelector('span') ?? el;
      return { h: label.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(label).lineHeight) };
    });
    expect(h, `${name} label height`).toBeLessThan(lh * 1.9);
  }
});

test('steps are an ordered list with one item per step', async ({ page }) => {
  await open(page);
  const steps = page.locator('ol[data-steps]');
  await expect(steps).toHaveCount(1);
  await expect(steps.locator(':scope > li')).toHaveCount(4);
  for (const li of await steps.locator(':scope > li').all()) await expect(li.locator('h3')).toHaveCount(1);
});

test('sources: every link has rel noopener and a seen date like "6 December 2026"', async ({ page }) => {
  await open(page);
  const items = page.locator('ul[data-sources] > li');
  expect(await items.count()).toBeGreaterThan(0);
  for (const li of await items.all()) {
    const a = li.locator('a[href]');
    await expect(a).toHaveCount(1);
    expect((await a.getAttribute('rel')) ?? '').toMatch(/(^|\s)noopener(\s|$)/);
    await expect(li).toContainText(/seen on \d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/);
  }
});

test('reviewed: time[data-last-reviewed] has a datetime of the form YYYY-MM-DD', async ({ page }) => {
  await open(page);
  const time = page.locator('time[data-last-reviewed]');
  await expect(time).toHaveCount(1);
  await expect(time).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
  await expect(time.locator('..')).toContainText(/Last reviewed \d{1,2} [A-Z][a-z]+ \d{4}/);
});

test('a wide table scrolls inside its box at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page);
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(() => {
    const box = document.querySelector<HTMLElement>('[data-table-box]')!;
    return {
      doc: document.documentElement.scrollWidth,
      win: innerWidth,
      scroll: box.scrollWidth,
      client: box.clientWidth,
      hasTable: !!box.querySelector('table'),
    };
  });
  expect(r.doc).toBe(r.win);
  expect(r.hasTable).toBe(true);
  expect(r.scroll).toBeGreaterThan(r.client);
  // Still a real table to a screen reader.
  await expect(page.getByRole('table')).toHaveCount(1);
  await expect(page.getByRole('table').getByRole('columnheader')).toHaveCount(4);
});

test('a linked card is one link with a visible focus ring', async ({ page }) => {
  await open(page);
  const card = page.locator('a[data-card]').first();
  await expect(card).toHaveCount(1);
  await expect(card.locator('a')).toHaveCount(0);
  let reached = false;
  for (let i = 0; i < 40 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => !!document.activeElement?.matches('a[data-card]'));
  }
  expect(reached).toBe(true);
  const ring = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement!);
    return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
  });
  expect(ring.style).not.toBe('none');
  expect(ring.width).toBeGreaterThanOrEqual(2);
});

test.describe('scripts off', () => {
  test.use({ javaScriptEnabled: false });
  test('scripts off: every part is visible', async ({ page }) => {
    await open(page);
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main *')]
        .filter((el) => getComputedStyle(el).opacity === '0')
        .map((el) => el.tagName + '.' + el.className),
    );
    expect(hidden).toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('reduced motion: nothing animates', async ({ page }) => {
    await open(page);
    const moving = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main *')]
        .filter((el) => {
          const s = getComputedStyle(el);
          const still = (v: string) => v.split(',').every((x) => parseFloat(x) === 0);
          return s.animationName !== 'none' || !still(s.transitionDuration) || s.opacity === '0';
        })
        .map((el) => el.tagName + '.' + el.className),
    );
    expect(moving).toEqual([]);
  });
});

test('the release build has no kit page', async () => {
  const dist = join(process.cwd(), 'dist');
  test.skip(!existsSync(dist), 'no release build to check');
  expect(existsSync(join(dist, 'lab'))).toBe(false);
});

test('split: the words keep their rhythm with no CSS on the page', async ({ page }) => {
  await open(page);
  const gaps = await page.evaluate(() => {
    const words = document.querySelector('[data-section="split"] .split-words')!;
    const [h2, lede, list] = ['h2', '.lede', 'ul[data-checks]'].map((s) => words.querySelector(s)!.getBoundingClientRect());
    return { headToLede: lede.top - h2.bottom, ledeToList: list.top - lede.bottom };
  });
  expect(gaps.headToLede).toBeGreaterThanOrEqual(16);
  expect(gaps.ledeToList).toBeGreaterThanOrEqual(32);
});

// The no-picture hero, built exactly as docs/page-kit.md shows it (title and after slots only).
test.describe('plain hero', () => {
  const PLAIN = '/lab/kit/plain/';

  test('answers 200, has one h1, and is one column with no empty picture or tray at 1280 px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const res = await page.goto(PLAIN);
    expect(res?.status()).toBe(200);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveCount(1);
    const hero = page.locator('[data-section="hero"]');
    await expect(hero.locator('.hero-visual')).toHaveCount(0);
    await expect(hero.locator('.tray')).toHaveCount(0);
    const r = await page.evaluate(() => {
      const box = document.querySelector<HTMLElement>('.page-hero')!;
      const words = box.querySelector<HTMLElement>('.hero-words')!;
      const lede = box.querySelector<HTMLElement>('.lede')!;
      const h1 = box.querySelector<HTMLElement>('h1')!;
      const em = (el: HTMLElement) => parseFloat(getComputedStyle(el).fontSize);
      return {
        tracks: getComputedStyle(box).gridTemplateColumns.split(' ').length,
        heroW: box.getBoundingClientRect().width,
        wordsW: words.getBoundingClientRect().width,
        ledeW: lede.getBoundingClientRect().width,
        ledeMax: em(lede) * 30,
        h1W: h1.getBoundingClientRect().width,
        h1Max: em(h1) * 13,
      };
    });
    expect(r.tracks).toBe(1);
    expect(r.wordsW).toBeCloseTo(r.heroW, 0);
    expect(r.ledeW).toBeLessThanOrEqual(r.ledeMax + 1);
    expect(r.h1W).toBeLessThanOrEqual(r.h1Max + 1);
    await expect(page.locator('[data-section="hero"] .hero-after')).toContainText('Every plan includes');
    await expect(page.locator('[data-section="closing"]')).toHaveCount(1);
  });
});

test('sources: each site name is marked as an address and nothing else is', async ({ page }) => {
  await open(page);
  const rows = page.locator('[data-sources] li');
  const n = await rows.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const row = rows.nth(i);
    await expect(row.locator('[data-ns-skip]')).toHaveCount(1);
    const skip = row.locator('.seen [data-ns-skip]');
    await expect(skip).toHaveCount(1);
    const host = new URL((await row.locator('a').first().getAttribute('href')) ?? '').hostname.replace(/^www\./, '');
    expect((await skip.textContent())?.trim()).toBe(host);
    await expect(row.locator('a').first().locator('xpath=ancestor-or-self::*[@data-ns-skip]')).toHaveCount(0);
    await expect(row.locator('time').locator('xpath=ancestor-or-self::*[@data-ns-skip]')).toHaveCount(0);
    const seen = ((await row.locator('.seen').innerText()) ?? '').trim();
    expect(seen).toMatch(/^\S+, seen on \d{1,2} \w+ \d{4}$/);
  }
});

test('the closing card and long headlines fit a 320 px screen at 200% text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page);
  await page.addStyleTag({ content: 'html{font-size:200%}' });
  // The lab page has no headline with a long word, so set one on an existing h2.
  await page.evaluate(() => {
    const h = document.querySelector('main h2');
    if (h) h.textContent = 'All your customer groups, organised, even when several of your numbers are in the same group.';
  });
  await settle(page);
  // The buttons sit inside the card (1 px tolerance).
  const inside = await page.evaluate(() => {
    const card = document.querySelector('[data-section="closing"] .closing')!.getBoundingClientRect();
    return [...document.querySelectorAll('[data-section="closing"] .closing a, [data-section="closing"] .closing button')].map((el) => {
      const r = el.getBoundingClientRect();
      return { what: (el.textContent ?? '').trim(), left: r.left - card.left, right: card.right - r.right };
    });
  });
  expect(inside.length).toBe(2);
  for (const b of inside) {
    expect(b.left, `${b.what}: inside the card on the left`).toBeGreaterThanOrEqual(-1);
    expect(b.right, `${b.what}: inside the card on the right`).toBeGreaterThanOrEqual(-1);
  }
  // Compare with the constant 320: the phone project's innerWidth can grow to whatever the page needs.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const edges = await page.evaluate(() => {
    const els = [
      ...document.querySelectorAll('h1, h2, h3'),
      ...document.querySelectorAll('.note, [data-section="closing"] .closing, [data-section="closing"] a, [data-section="closing"] button'),
    ];
    return els.map((el) => {
      const r = el.getBoundingClientRect();
      return { what: `${el.tagName.toLowerCase()} ${(el.textContent ?? '').trim().slice(0, 40)}`, left: r.left, right: r.right };
    });
  });
  expect(edges.length).toBeGreaterThan(3);
  for (const e of edges) {
    expect(e.right, `${e.what}: right edge`).toBeLessThanOrEqual(321);
    expect(e.left, `${e.what}: left edge`).toBeGreaterThanOrEqual(-1);
  }
  const closing = page.locator('[data-section="closing"]');
  for (const name of ['Chat on WhatsApp', 'Book a demo']) {
    await expect(closing.getByRole('link', { name })).toBeVisible();
  }
});

test('a grid of cards fits a 320 px screen at 200% text: no card is wider than its column', async ({ page }) => {
  await bigText(page, KIT);
  // A long word in a card, as a trade card's line has ("manufacturers,").
  const line = page.locator('[data-grid] [data-card] p');
  expect(await line.count(), 'a card in the grid with a line of text').toBeGreaterThan(0);
  await line.first().evaluate((p) => {
    p.textContent = 'For distributors, wholesalers and manufacturers who sell to dealers and retailers.';
  });
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await pastTheEdge(page, '[data-grid]')).toEqual([]);
  const cells = await page.locator('[data-grid] > *').evaluateAll((els) =>
    els.map((e) => ({ cell: e.getBoundingClientRect().width, grid: e.parentElement!.getBoundingClientRect().width, card: (e.querySelector('[data-card]') ?? e).getBoundingClientRect().width })),
  );
  expect(cells.length).toBeGreaterThan(0);
  for (const c of cells) {
    expect(c.cell).toBeLessThanOrEqual(c.grid + 1);
    expect(c.card).toBeLessThanOrEqual(c.cell + 1);
  }
});

test('a long word in a headline breaks inside a grid or a flex cell, and never pushes the page wide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page);
  for (const display of ['grid', 'flex']) {
    for (const level of ['h1', 'h2', 'h3']) {
      const r = await page.evaluate(
        ([display, level]) => {
          const box = document.createElement('div');
          box.style.display = display;
          const cell = document.createElement('div');
          const h = document.createElement(level);
          h.textContent = 'Wholesaler-and-manufacturerrepresentativesassociation';
          cell.append(h);
          box.append(cell);
          document.querySelector('main .wrap')!.append(box);
          const out = { head: h.getBoundingClientRect().width, box: box.getBoundingClientRect().width, page: document.documentElement.scrollWidth };
          box.remove();
          return out;
        },
        [display, level],
      );
      expect(r.head, `${level} in ${display}`).toBeLessThanOrEqual(r.box + 1);
      expect(r.page, `page with ${level} in ${display}`).toBeLessThanOrEqual(320);
    }
  }
});
