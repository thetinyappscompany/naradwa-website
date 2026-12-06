import { expect } from 'vitest';
import { loadPages, type Page } from './dist';

export interface PageShape {
  /** The page's `data-section` values, in order. */
  sections: string[];
  /** Hrefs that must appear on the page. */
  mustLink?: string[];
  /** Expect a `time[data-last-reviewed]`. */
  lastReviewed?: boolean;
  /** At least this many links inside `[data-sources]`. */
  sourcesMin?: number;
}

let cache: Page[] | undefined;
// The real build is read once; a given folder (used by the helper's own tests) is read each call.
const pages = (dist?: string) => (dist ? loadPages(dist) : (cache ??= loadPages()));

/** Asserts a built page exists and has the shape a page task promised. `dist` defaults to the real build. */
export function expectPage(path: string, o: PageShape, dist?: string): void {
  const page = pages(dist).find((p) => p.path === path);
  expect(page, `no built page at ${path}`).toBeDefined();
  const root = page!.root;

  const sections = root.querySelectorAll('[data-section]').map((el) => el.getAttribute('data-section'));
  expect(sections, `${path}: data-section values`).toEqual(o.sections);

  const hrefs = new Set(root.querySelectorAll('a[href]').map((a) => a.getAttribute('href')));
  for (const href of o.mustLink ?? []) {
    expect(hrefs.has(href), `${path}: a link to ${href}`).toBe(true);
  }

  if (o.lastReviewed) {
    const time = root.querySelector('time[data-last-reviewed]');
    expect(time, `${path}: time[data-last-reviewed]`).not.toBeNull();
    expect(time!.getAttribute('datetime'), `${path}: last-reviewed datetime`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }

  if (o.sourcesMin !== undefined) {
    const sources = root.querySelectorAll('[data-sources] a[href]');
    expect(sources.length, `${path}: links inside [data-sources]`).toBeGreaterThanOrEqual(o.sourcesMin);
  }
}
