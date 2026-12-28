// Takes the product screenshots for the Product page from a local demo of NaradWa that holds
// made-up people only. Run it by hand when the screens change; the PNGs it writes are committed
// in src/assets/shots/ and the build makes AVIF and WebP copies from them.
//
// NOT CURRENT: this script was written for the 0.10.3 screens. Of the pictures now in
// src/assets/shots/, only chat-note.png and numbers.png came from it. inbox.png, insights.png (it
// replaced home.png), group-reply-as.png and phone-inbox.png are stills from the 0.16.0 recordings
// made for the intro video. Before a retake, this script needs new clicks and crops: Home is now the
// Today tab of Insights, and the inbox's filters, rows and bottom bar have changed. Run as it is, it
// writes over those pictures and brings home.png back.
//
//   node scripts/shots.mjs
//
// The demo's address is NW_DEMO_URL (default http://naradwa.localhost:8041). The sign-in comes
// from NW_DEMO_USER and NW_DEMO_PASS, or, if those are unset, from the demo's own users file at
// NW_DEMO_FILE, read at run time (the sales agent's entry). No login is written in this file.
//
// What the camera does, and nothing more: it signs in, opens screens, opens a chat, opens a menu
// or a list, scrolls and crops. It never sends, saves or changes anything.
// The demo serves no live-update socket on this port, so the page's socket is answered here with
// a bare "connected" handshake; otherwise the app shows its "Live updates paused" notice, which
// is about the demo's set-up, not about the product.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const BASE = process.env.NW_DEMO_URL ?? 'http://naradwa.localhost:8041';
const FILE =
  process.env.NW_DEMO_FILE ??
  'D:/The Tiny App Compnay/Apps/NaradWa/.claude/worktrees/ch-snap/.superpowers/snap/demo-users.json';
const OUT = fileURLToPath(new URL('../src/assets/shots/', import.meta.url));

// The made-up people's chats this script opens (ids from the demo's own seed).
const AAKASH = 'knrnv5v6kb';
const GROUP = 'Monsoon orders';

function login() {
  if (process.env.NW_DEMO_USER && process.env.NW_DEMO_PASS) {
    return { usr: process.env.NW_DEMO_USER, pwd: process.env.NW_DEMO_PASS };
  }
  const { passwords } = JSON.parse(readFileSync(FILE, 'utf8'));
  // The sales agent: on the Sales and Support numbers only.
  const usr = Object.keys(passwords).find((u) => /sales/.test(u));
  if (!usr) throw new Error(`No sales user in ${FILE}`);
  return { usr, pwd: passwords[usr] };
}

/** Answers the app's socket with a socket.io handshake, so it counts as connected. */
async function quietSocket(ctx) {
  await ctx.routeWebSocket(/socket\.io/, (ws) => {
    ws.send('0{"sid":"shots","upgrades":[],"pingInterval":25000,"pingTimeout":60000,"maxPayload":1000000}');
    ws.onMessage((m) => {
      if (typeof m !== 'string') return;
      if (m.startsWith('40')) ws.send('40{"sid":"shots-io"}');
      if (m === '2') ws.send('3');
    });
  });
  // The polling fallback is never used once the socket opens; keep it from erroring meanwhile.
  await ctx.route(/socket\.io/, () => new Promise(() => {}));
}

async function newPage(browser, viewport, mobile = false) {
  const ctx = await browser.newContext({
    viewport,
    colorScheme: 'light',
    deviceScaleFactor: 2,
    isMobile: mobile,
    hasTouch: mobile,
  });
  const { usr, pwd } = login();
  const res = await ctx.request.post(`${BASE}/api/method/login`, { form: { usr, pwd } });
  if (!res.ok()) throw new Error(`Sign-in failed: ${res.status()}`);
  await quietSocket(ctx);
  return ctx.newPage();
}

const settle = (page, ms = 2500) => page.waitForTimeout(ms);

async function shot(page, name, clip) {
  await page.screenshot({ path: `${OUT}${name}`, clip, animations: 'disabled', caret: 'hide' });
  console.log('saved', name);
}

/** Scrolls the chat list so the first row is a person's chat with words of their own. */
async function tidyList(page, x, y) {
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, 76);
  await settle(page, 800);
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await newPage(browser, { width: 1440, height: 900 });

  // inbox.png: the whole inbox, Aakash Shah's chat open, his details beside it. The list is
  // scrolled one row and the window cut to end on a whole row, the Vikram Rao chat on Support,
  // so no person shows twice (he writes to both numbers) and no row is half hidden.
  await page.goto(`${BASE}/naradwa/inbox/${AAKASH}`);
  await settle(page, 5000);
  await tidyList(page, 250, 500);
  const rowBottom = await page
    .getByText('Vikram Rao')
    .first()
    .evaluate((el) => el.closest('a, li, [role="option"], [role="button"]').getBoundingClientRect().bottom);
  // The window is made taller than that row, so the round "new chat" button (which floats at the
  // bottom of the list) sits below it, and the picture is cut at the row's foot.
  await page.setViewportSize({ width: 1440, height: Math.round(rowBottom + 120) });
  await settle(page, 1500);
  // The conversation is scrolled (newest first) to the first place where no message is cut by the
  // top edge, none sits under the floating date at the top, and none is cut by the picture's foot.
  const chatScroll = await page
    .getByText('The last delivery was short')
    .first()
    .evaluate((el, line) => {
      let box = el.parentElement;
      while (box && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) {
        box = box.parentElement;
      }
      const sticky = (n) => {
        for (let e = n; e && e !== box; e = e.parentElement) if (getComputedStyle(e).position === 'sticky') return true;
        return false;
      };
      const cards = [...box.querySelectorAll('*')].filter((n) => {
        const cs = getComputedStyle(n);
        return (
          parseFloat(cs.borderTopLeftRadius) >= 10 &&
          !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) &&
          n.getBoundingClientRect().height >= 28 &&
          n.textContent.trim() &&
          !sticky(n)
        );
      });
      const chips = [...box.querySelectorAll('*')].filter((n) => {
        const cs = getComputedStyle(n);
        return cs.position === 'sticky' && n.textContent.trim();
      });
      // The chat's title bar floats over the top of the conversation: its foot is the real top.
      let bar = [...document.querySelectorAll('div, span, p')].find((n) => /^via\s/.test(n.textContent.trim()) && n.children.length === 0);
      while (bar && bar.getBoundingClientRect().width < 600) bar = bar.parentElement;
      const ok = () => {
        const top = bar.getBoundingClientRect().bottom;
        const clearTop = cards.every((n) => {
          const r = n.getBoundingClientRect();
          return !(r.top < top + 52 && r.bottom > top - 40);
        });
        const clearFoot = [...cards, ...chips].every((n) => {
          const r = n.getBoundingClientRect();
          return !(r.top < line && r.bottom > line - 8);
        });
        return clearTop && clearFoot;
      };
      for (let s = box.scrollHeight - box.clientHeight; s >= 0; s--) {
        box.scrollTop = s;
        if (ok()) return s;
      }
      return -1;
    }, rowBottom);
  console.log('chat scrolled to', chatScroll);
  if (chatScroll < 0) throw new Error('No clean place to scroll the conversation to');
  // The details beside it are scrolled so the picture's foot falls in the space under the notes box,
  // the end of a section, rather than through a heading.
  const panelScroll = await page
    .getByText('Purchase Manager at Shah Traders')
    .first()
    .evaluate((el, line) => {
      let box = el.parentElement;
      while (box && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) {
        box = box.parentElement;
      }
      const note = box.querySelector('textarea');
      const want = Math.max(0, box.scrollTop + note.getBoundingClientRect().bottom - (line - 10));
      box.scrollTop = want;
      return want;
    }, rowBottom);
  console.log('details scrolled to', panelScroll);
  await settle(page, 800);
  await page.mouse.move(1439, 10); // out of the way: no hover menu on a message
  await shot(page, 'inbox.png', { x: 0, y: 0, width: 1440, height: Math.round(rowBottom) });
  await page.setViewportSize({ width: 1440, height: 900 });
  await settle(page, 800);

  // chat-note.png: the reply box switched to a private note, in the same chat.
  await page.getByRole('button', { name: 'Private note' }).click();
  await settle(page, 800);
  await shot(page, 'chat-note.png', { x: 444, y: 255, width: 640, height: 645 });
  await page.getByRole('button', { name: 'Private note' }).click();
  await settle(page, 500);

  // group-reply-as.png: a group both numbers are in, as one chat; "Reply as" opened.
  await page.getByText(GROUP).first().click();
  await settle(page, 4000);
  await page.getByRole('button', { name: /^Reply as Sales/ }).click();
  await settle(page, 1000);
  // Cut under the first member's whole row, inside the gap before the next one, so no row is half
  // shown; the reply box above the cut stays whole.
  const member = await page
    .getByText('Meera Iyer')
    .last()
    .evaluate((el) => el.closest('li').getBoundingClientRect().bottom);
  await shot(page, 'group-reply-as.png', { x: 444, y: 0, width: 988, height: Math.min(900, Math.round(member + 6)) });
  await page.keyboard.press('Escape');

  // home.png and numbers.png: the Home screen, and its list of numbers.
  await page.goto(`${BASE}/naradwa/home`);
  await settle(page, 4000);
  await shot(page, 'home.png', { x: 381, y: 24, width: 736, height: 664 });
  const sales = page.getByText('Sales', { exact: true }).last();
  const note = page.getByText('Groups shared by several numbers are counted under each.');
  await note.scrollIntoViewIfNeeded();
  await settle(page, 800);
  // Start on the hairline above the Sales row, a clean line across the card.
  const top = (await sales.evaluate((el) => el.closest('a, li, button, [role="button"]').getBoundingClientRect().top)) - 1;
  const bottom = (await note.boundingBox()).y + 40;
  await shot(page, 'numbers.png', { x: 381, y: top, width: 736, height: bottom - top });
  await page.context().close();

  // phone-inbox.png: the same inbox on a phone, cut before Vikram Rao's second chat shows.
  const phone = await newPage(browser, { width: 390, height: 740 }, true);
  await phone.goto(`${BASE}/naradwa/inbox`);
  await settle(phone, 5000);
  await tidyList(phone, 195, 500);
  await shot(phone, 'phone-inbox.png');
  await phone.context().close();
} finally {
  await browser.close();
}
