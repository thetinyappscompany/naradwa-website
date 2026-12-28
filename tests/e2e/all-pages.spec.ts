import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import { bigText, cutBoxes, pastTheEdge } from './reach';

// The site-wide gates: every built page, whatever it is, passes the same checks. The list of pages is
// read from the build the tests are served from (dist-lab), so a new page is covered on its own.
const BUILD = join(process.cwd(), 'dist-lab');
const WIDTHS = [320, 360, 390, 768, 1280, 1440];

function builtPages(): string[] {
  if (!existsSync(BUILD)) throw new Error(`No lab build at ${BUILD}. Run "npm run build:lab" first.`);
  return readdirSync(BUILD, { recursive: true, encoding: 'utf8' })
    .map((f) => f.replaceAll('\\', '/'))
    .filter((f) => f.endsWith('.html'))
    .map((f) => `/${f.replace(/index\.html$/, '').replace(/^404\.html$/, '404/')}`)
    .sort();
}
const ALL = builtPages();
const PAGES = ALL.filter((p) => !p.startsWith('/lab/'));
const LAB = ALL.filter((p) => p.startsWith('/lab/'));

// Many short checks that share nothing: let the workers split them.
test.describe.configure({ mode: 'parallel' });

// Tests never reach the network: every wa.me request is answered locally (ruling R7).
test.beforeEach(async ({ context }) => {
  await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
});

async function open(page: Page, path: string) {
  const res = await page.goto(path);
  expect(res?.status(), `${path} status`).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

/** Scrolls from top to foot and back, so every picture loads and every script that waits for the screen runs. */
async function walk(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
    scrollTo(0, 0);
  });
}

/** How wide the page is. Compared with the width asked for, not innerWidth, which grows with a too-wide page on a phone. */
const pageWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);

test('the list holds every page of the sitemap, the 404 page and the lab pages', () => {
  const map = readFileSync(join(BUILD, 'sitemap-0.xml'), 'utf8');
  const listed = [...map.matchAll(/<loc>https:\/\/naradwa\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
  expect(listed.length).toBeGreaterThan(20);
  expect([...listed, '/404/'].sort()).toEqual(PAGES);
  expect(LAB.length).toBeGreaterThan(0);
});

for (const path of PAGES) {
  test.describe(path, () => {
    test(`no sideways scroll at ${WIDTHS.join(', ')} px`, async ({ page }) => {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        await open(page, path);
        expect(await pageWidth(page), `page width at ${width} px`).toBeLessThanOrEqual(width);
      }
    });

    test('no console error, no script error and no missing file', async ({ page }) => {
      const bad: string[] = [];
      page.on('console', (m) => m.type() === 'error' && bad.push(`console: ${m.text()}`));
      page.on('pageerror', (e) => bad.push(`script: ${e.message}`));
      page.on('response', (r) => r.status() >= 400 && bad.push(`${r.status()}: ${r.url()}`));
      await open(page, path);
      await walk(page);
      await page.waitForLoadState('networkidle');
      expect(bad).toEqual([]);
    });

    test.describe('with reduced motion', () => {
      test.use({ reducedMotion: 'reduce' });

      test('axe finds nothing serious or critical', async ({ page }) => {
        await open(page, path);
        await walk(page);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
        const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      });

      test('nothing is still moving after one second', async ({ page }) => {
        await open(page, path);
        await walk(page);
        await page.waitForTimeout(1000);
        const moving = await page.evaluate(() =>
          document
            .getAnimations()
            .filter((a) => a.playState === 'running')
            .map((a) => {
              const el = (a.effect as KeyframeEffect | null)?.target;
              return `${el?.tagName.toLowerCase()}.${el?.getAttribute('class') ?? ''}`;
            }),
        );
        expect(moving).toEqual([]);
      });
    });

    test('at 320 px with 200% text nothing scrolls the page sideways, is cut off or is out of reach', async ({ page }) => {
      await bigText(page, path);
      await expectAllInReach(page);
    });
  });
}

async function expectAllInReach(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect.soft(await pageWidth(page), 'page width').toBeLessThanOrEqual(320);
  for (const scope of ['header', 'main', 'footer']) {
    expect.soft(await pastTheEdge(page, scope), `${scope}: out of reach`).toEqual([]);
    expect.soft(await cutBoxes(page, scope), `${scope}: cut off`).toEqual([]);
  }
}

// The mock-ups start to scroll in their own box when that box is narrower than 15 rem. A reader whose
// text is only a little larger sits on either side of that switch, so those sizes are checked as well.
for (const path of ['/', ...LAB]) {
  for (const percent of [110, 115, 120]) {
    test(`${path} at 320 px with ${percent}% text: nothing is cut off or out of reach`, async ({ page }) => {
      await bigText(page, path, percent);
      await expectAllInReach(page);
    });
  }
}
