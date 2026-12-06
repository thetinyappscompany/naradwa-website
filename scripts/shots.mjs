// Takes the product screenshots for the Product page from a local demo of NaradWa that holds
// made-up people only. Run it by hand when the screens change; the PNGs it writes are committed
// in src/assets/shots/ and the build makes AVIF and WebP copies from them.
//
//   node scripts/shots.mjs
//
// The demo's address is NW_DEMO_URL (default http://naradwa.localhost:8041). The sign-in comes
// from NW_DEMO_USER and NW_DEMO_PASS, or, if those are unset, from the demo's own users file at
// NW_DEMO_FILE, read at run time (the sales agent's entry). No login is written in this file.
//
// What the camera does, and nothing more: it signs in, opens screens, opens a chat, opens a menu
// or the saved-reply list, scrolls a list and crops. It never sends, saves or changes anything.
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

  // inbox.png: the whole inbox, Aakash Shah's chat open, his details beside it. The window is
  // a little shorter so the list ends on the made-up people's last chat.
  await page.setViewportSize({ width: 1440, height: 846 });
  await page.goto(`${BASE}/naradwa/inbox/${AAKASH}`);
  await settle(page, 5000);
  await tidyList(page, 250, 500);
  await page.mouse.move(1439, 845); // out of the way: no hover menu on a message
  await shot(page, 'inbox.png');
  await page.setViewportSize({ width: 1440, height: 900 });
  await settle(page, 800);

  // chat-note.png: the reply box switched to a private note, in the same chat.
  await page.getByRole('button', { name: 'Private note' }).click();
  await settle(page, 800);
  await shot(page, 'chat-note.png', { x: 444, y: 255, width: 640, height: 645 });
  await page.getByRole('button', { name: 'Private note' }).click();
  await settle(page, 500);

  // saved-reply.png: "/" in the reply box opens the saved replies. Nothing is picked or sent.
  await page.getByLabel('Message', { exact: true }).fill('/');
  await settle(page, 1500);
  await shot(page, 'saved-reply.png', { x: 444, y: 462, width: 640, height: 438 });
  await page.getByLabel('Message', { exact: true }).fill('');

  // group-reply-as.png: a group both numbers are in, as one chat; "Reply as" opened.
  await page.getByText(GROUP).first().click();
  await settle(page, 4000);
  await page.getByRole('button', { name: /^Reply as Sales/ }).click();
  await settle(page, 1000);
  await shot(page, 'group-reply-as.png', { x: 444, y: 0, width: 988, height: 900 });
  await page.keyboard.press('Escape');

  // home.png and numbers.png: the Home screen, and its list of numbers.
  await page.goto(`${BASE}/naradwa/home`);
  await settle(page, 4000);
  await shot(page, 'home.png', { x: 381, y: 24, width: 736, height: 664 });
  const sales = page.getByText('Sales', { exact: true }).last();
  const note = page.getByText('Groups shared by several numbers are counted under each.');
  await note.scrollIntoViewIfNeeded();
  await settle(page, 800);
  const top = (await sales.boundingBox()).y - 22;
  const bottom = (await note.boundingBox()).y + 40;
  await shot(page, 'numbers.png', { x: 381, y: top, width: 736, height: bottom - top });
  await page.context().close();

  // phone-inbox.png: the same inbox on a phone.
  const phone = await newPage(browser, { width: 390, height: 844 }, true);
  await phone.goto(`${BASE}/naradwa/inbox`);
  await settle(phone, 5000);
  await tidyList(phone, 195, 500);
  await shot(phone, 'phone-inbox.png');
  await phone.context().close();
} finally {
  await browser.close();
}
