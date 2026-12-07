import type { Page } from '@playwright/test';

/** The narrowest phone with the reader's text at twice its size. */
export async function bigText(page: Page, path: string) {
  await page.setViewportSize({ width: 320, height: 640 });
  // Reduced motion: every part is drawn at once in its finished state (no reveal still waiting to
  // fade in), so every part is checked.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // The text size goes into the page's own HTML, so it holds with scripts off too.
  await page.route(`**${path}`, async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace('</head>', '<style>html{font-size:200%}</style></head>');
    await route.fulfill({ response: res, body });
  });
  await page.goto(path);
  await page.waitForLoadState('load');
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
    const name = (el: Element) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`;
    const drawn = (el: Element) => {
      for (let a: Element | null = el; a; a = a.parentElement) if (getComputedStyle(a).opacity === '0') return false;
      return true;
    };
    for (const el of document.querySelectorAll(`${scope} *`)) {
      if (el.parentElement?.closest('svg')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || (r.right <= innerWidth + 1 && r.left >= -1)) continue;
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

/** Boxes under `scope` that clip part of what they hold, other than one-line text cut with "...". */
export function cutBoxes(page: Page, scope = 'main', skip?: string) {
  return page.evaluate(([scope, skip]) => {
    const bad: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>(`${scope} *`)) {
      if (skip && el.closest(skip)) continue;
      const s = getComputedStyle(el);
      // Skipped: boxes not drawn, one-line text cut with "...", and screen-reader-only text (1 px boxes).
      if (s.display === 'none' || s.textOverflow === 'ellipsis' || el.clientWidth <= 1) continue;
      const clipX = s.overflowX === 'hidden' || s.overflowX === 'clip';
      const clipY = s.overflowY === 'hidden' || s.overflowY === 'clip';
      if (clipX && el.scrollWidth > el.clientWidth + 1) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} cuts sideways`);
      if (clipY && el.scrollHeight > el.clientHeight + 1) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} cuts below`);
    }
    return bad;
  }, [scope, skip] as const);
}
