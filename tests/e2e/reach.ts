import { expect, type Page } from '@playwright/test';

/** The narrowest phone with the reader's text at twice its size, or at another percentage of it. */
export async function bigText(page: Page, path: string, percent = 200) {
  await page.setViewportSize({ width: 320, height: 640 });
  // Reduced motion: every part is drawn at once in its finished state (nothing still waiting to
  // fade in), so every part is checked.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // The text size goes into the page's own HTML, so it holds with scripts off too.
  await page.route(`**${path}`, async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace('</head>', `<style>html{font-size:${percent}%}</style></head>`);
    await route.fulfill({ response: res, body });
  });
  await page.goto(path);
  await page.waitForLoadState('load');
  // If the size never reached the page (a changed head, a route that did not match), every check after
  // this would pass at normal text and prove nothing.
  const root = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  expect(root, `root text size on ${path}, px`).toBeCloseTo((16 * percent) / 100, 1);
  await page.waitForTimeout(400);
}

/**
 * Every element under `scope` that reaches past the left or right edge of the screen, unless it can be
 * reached: its nearest box that does not let content show past it (overflow other than visible) must be
 * a box that truly scrolls sideways, takes a tab stop and has a name, and the element must lie inside
 * that box's scroll range. A clip or hidden box never excuses anything. Not counted: the inside of an
 * icon (the svg itself is counted) and anything not drawn at this moment (opacity 0 on it or above it,
 * such as the other side of a before/after picture; a test shows such a part before it checks it).
 */
export function pastTheEdge(page: Page, scope = 'main') {
  return page.evaluate((scope) => {
    const bad: string[] = [];
    // Not innerWidth: with a phone's viewport that grows to whatever a too-wide page needs.
    const screen = document.documentElement.clientWidth;
    const name = (el: Element) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`;
    const drawn = (el: Element) => {
      for (let a: Element | null = el; a; a = a.parentElement) if (getComputedStyle(a).opacity === '0') return false;
      return true;
    };
    for (const el of document.querySelectorAll(`${scope} *`)) {
      if (el.parentElement?.closest('svg')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || (r.right <= screen + 1 && r.left >= -1)) continue;
      if (!drawn(el)) continue;
      let a = el.parentElement;
      while (a && a !== document.body && getComputedStyle(a).overflowX === 'visible') a = a.parentElement;
      if (!a || a === document.body || a === document.documentElement) {
        bad.push(`${name(el)}: nothing holds it`);
        continue;
      }
      const s = getComputedStyle(a);
      const box = a.getBoundingClientRect();
      const left = box.left - a.scrollLeft;
      const scrolls = (s.overflowX === 'auto' || s.overflowX === 'scroll') && a.scrollWidth > a.clientWidth + 1;
      const tab = a.tabIndex >= 0;
      const named = (a.getAttribute('aria-label') ?? '').trim() !== '';
      const inside = r.left >= left - 1 && r.right <= left + a.scrollWidth + 1;
      if (!(scrolls && tab && named && inside))
        bad.push(`${name(el)} in ${name(a)} [${s.overflowX}] scrolls=${scrolls} tab=${tab} named=${named} inside=${inside}`);
    }
    return bad;
  }, scope);
}

/**
 * Boxes under `scope` that clip part of what they hold. Text cut with "..." may be cut sideways, never
 * below. As in pastTheEdge, a part not drawn at this moment (opacity 0) is not counted: a box is let off
 * only when everything that reaches past it, its text included, is such a part. A box marked data-crop
 * may cut its pictures on purpose (the big product picture on Home), but only if it holds no words.
 */
export function cutBoxes(page: Page, scope = 'main') {
  return page.evaluate((scope) => {
    const bad: string[] = [];
    const drawn = (el: Element | null) => {
      for (let a = el; a; a = a.parentElement) if (getComputedStyle(a).opacity === '0') return false;
      return true;
    };
    const onlyHiddenParts = (box: HTMLElement, side: 'right' | 'bottom') => {
      const edge = box.getBoundingClientRect()[side] - parseFloat(getComputedStyle(box)[side === 'right' ? 'borderRightWidth' : 'borderBottomWidth']);
      const past: (Element | null)[] = [];
      const walk = document.createTreeWalker(box, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        // What a box in between clips by itself (screen-reader-only text, a line cut with "...") never gets here.
        let held = false;
        for (let a = n.parentElement; a && a !== box; a = a.parentElement) {
          const s = getComputedStyle(a);
          if ((side === 'right' ? s.overflowX : s.overflowY) !== 'visible') held = true;
        }
        if (held) continue;
        const range = document.createRange();
        range.selectNode(n);
        const r = n instanceof Element ? n.getBoundingClientRect() : range.getBoundingClientRect();
        if (r.width > 0 && r[side] > edge + 1) past.push(n instanceof Element ? n : n.parentElement);
      }
      return past.length > 0 && past.every((el) => !drawn(el));
    };
    for (const el of document.querySelectorAll<HTMLElement>(`${scope} *`)) {
      const s = getComputedStyle(el);
      // Skipped: boxes not drawn, and screen-reader-only text (1 px boxes).
      if (s.display === 'none' || el.clientWidth <= 1) continue;
      if (el.hasAttribute('data-crop') && !el.innerText.trim() && el.querySelector('img')) continue;
      const clipX = (s.overflowX === 'hidden' || s.overflowX === 'clip') && s.textOverflow !== 'ellipsis';
      const clipY = s.overflowY === 'hidden' || s.overflowY === 'clip';
      if (clipX && el.scrollWidth > el.clientWidth + 1 && !onlyHiddenParts(el, 'right')) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} cuts sideways`);
      if (clipY && el.scrollHeight > el.clientHeight + 1 && !onlyHiddenParts(el, 'bottom')) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} cuts below`);
    }
    return bad;
  }, scope);
}
