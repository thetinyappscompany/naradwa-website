// The speed budget. Serves the release build with the site's own preview server and measures five
// pages with Lighthouse's mobile setting (a slow phone on a slow line, its default), in the Chromium
// that Playwright installed. Exits 1 if any page is over a limit.
//
//   npm run budget                build, then measure
//   node scripts/lighthouse.mjs   measure the build that is there
//
// Each page is measured three times and the middle value counts. Lighthouse makes a slow phone by
// slowing this computer down four times, which is right for a computer that scores about 2000 on its
// speed test (it warns at 1000, "2x weaker"). A computer busy with other work scores less, and then the
// "phone" is far slower than meant. So a run below STEADY is taken again, up to TRIES runs a page, and
// every such run is printed. The limits never change. If three steady runs cannot be had, all runs
// count, and the page can fail for it. Sizes are what came over the wire: the preview server compresses, as a real host does.
// NW_PORT changes the server's port (4798 by default).
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';

const PAGES = ['/', '/product/', '/how-it-works/', '/guides/whatsapp-business-multiple-users/', '/for/distributors/'];
const RUNS = 3;
const TRIES = 10;
const STEADY = 1500;
const KB = 1024;
const LIMITS = [
  { key: 'lcp', name: 'largest paint', max: 2500, show: (v) => `${Math.round(v)} ms` },
  { key: 'cls', name: 'layout shift', max: 0.1, show: (v) => v.toFixed(3) },
  { key: 'tbt', name: 'blocking time', max: 200, show: (v) => `${Math.round(v)} ms` },
  { key: 'script', name: 'scripts', max: 70 * KB, show: (v) => `${(v / KB).toFixed(1)} KB` },
  { key: 'total', name: 'total', max: 600 * KB, only: '/', show: (v) => `${(v / KB).toFixed(1)} KB` },
];

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.NW_PORT ?? 4798);
const BASE = `http://localhost:${PORT}`;

const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function freePort() {
  return new Promise((resolve, reject) => {
    const s = createServer().once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

const answers = (url) => fetch(url).then((r) => r.ok, () => false);

/** Starts the preview server. Never measures a server that was already there: it could be another build. */
async function serve() {
  if (await answers(BASE)) throw new Error(`Port ${PORT} is already in use. Set NW_PORT to a free port.`);
  const server = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--port', String(PORT)], {
    cwd: ROOT,
    env: { ...process.env, NW_LAB: '' },
    stdio: 'ignore',
  });
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error('The preview server stopped at once.');
    if (await answers(BASE)) return server;
    await wait(500);
  }
  server.kill();
  throw new Error(`The preview server did not answer on port ${PORT}.`);
}

async function measure(path, port) {
  const { lhr } = await lighthouse(`${BASE}${path}`, {
    port,
    logLevel: 'error',
    onlyAudits: ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'network-requests'],
  });
  if (lhr.runtimeError) throw new Error(`${path}: ${lhr.runtimeError.message}`);
  const value = (id) => {
    const v = lhr.audits[id].numericValue;
    if (typeof v !== 'number') throw new Error(`${path}: Lighthouse gave no ${id}`);
    return v;
  };
  const files = lhr.audits['network-requests'].details.items;
  const size = (list) => list.reduce((n, f) => n + (f.transferSize ?? 0), 0);
  return {
    lcp: value('largest-contentful-paint'),
    cls: value('cumulative-layout-shift'),
    tbt: value('total-blocking-time'),
    script: size(files.filter((f) => f.resourceType === 'Script')),
    total: size(files),
    speed: lhr.environment.benchmarkIndex,
  };
}

if (!existsSync(`${ROOT}dist/index.html`)) throw new Error('No release build in dist/. Run "npm run build" first.');

let over = 0;
let server;
let browser;
try {
  server = await serve();
  const port = await freePort();
  browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] });
  for (const path of PAGES) {
    const all = [];
    const steady = () => all.filter((r) => r.speed >= STEADY);
    while (steady().length < RUNS && all.length < TRIES) all.push(await measure(path, port));
    const enough = steady().length >= RUNS;
    const runs = enough ? steady() : all;
    console.log(path);
    for (const r of all.filter((r) => r.speed < STEADY)) {
      const what = enough ? 'taken again' : 'counted, too few steady runs';
      console.log(`  slow run (speed ${Math.round(r.speed)}): blocking time ${Math.round(r.tbt)} ms, ${what}`);
    }
    for (const { key, name, max, only, show } of LIMITS) {
      const v = median(runs.map((r) => r[key]));
      const counts = !only || only === path;
      const bad = counts && !(v <= max);
      if (bad) over++;
      const note = !counts ? 'no limit' : `${bad ? 'OVER' : 'ok'}, limit ${show(max)}`;
      console.log(`  ${name.padEnd(14)} ${show(v).padStart(10)}  ${note}`);
    }
  }
} finally {
  await browser?.close();
  server?.kill();
}
console.log(over ? `\nBudget failed: ${over} over the limit.` : '\nBudget passed.');
process.exitCode = over ? 1 : 0;
