import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HtmlValidate } from 'html-validate';
import { expect, test } from 'vitest';
import { loadPages } from './dist';

const DIST = fileURLToPath(new URL('../../dist', import.meta.url));

// The standard preset stays on in full. A rule goes off only when it objects to something deliberate
// or to the way Astro writes HTML, one rule at a time, each with its reason beside it.
const validator = new HtmlValidate({
  extends: ['html-validate:standard'],
  rules: {},
});

const file = (path: string) => join(DIST, path === '/404/' ? '404.html' : `${path.slice(1)}index.html`);

const pages = loadPages();

test('the build has pages to validate', () => {
  expect(pages.length).toBeGreaterThan(0);
});

test.each(pages)('$path is valid HTML', async (p) => {
  const report = await validator.validateString(readFileSync(file(p.path), 'utf8'), p.path);
  const errors = report.results.flatMap((r) => r.messages.map((m) => `${m.ruleId} ${m.line}:${m.column} ${m.message}`));
  expect(errors).toEqual([]);
});
