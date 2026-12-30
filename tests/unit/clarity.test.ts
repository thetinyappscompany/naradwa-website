// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';
import { clarityOn, type ClarityWindow } from '../../src/lib/clarity';

const URL_ = 'https://naradwa.com';
const on = { provider: 'clarity', clarityId: 'abc123xyz' };

test('Clarity runs only with a real ID, and only on the real address', () => {
  expect(clarityOn(on, 'naradwa.com', URL_)).toBe(true);
  expect(clarityOn(on, 'www.naradwa.com', URL_)).toBe(true);
  for (const host of ['localhost', 'site.vercel.app', 'naradwa.com.example.org', 'my.naradwa.com']) {
    expect(clarityOn(on, host, URL_), host).toBe(false);
  }
  expect(clarityOn({ ...on, clarityId: 'TODO:clarity-id' }, 'naradwa.com', URL_)).toBe(false);
  expect(clarityOn({ ...on, clarityId: 'a/../b' }, 'naradwa.com', URL_)).toBe(false);
  expect(clarityOn({ ...on, provider: 'none' }, 'naradwa.com', URL_)).toBe(false);
});

afterEach(() => {
  vi.resetModules();
  vi.doUnmock('../../src/site.config');
  delete (window as ClarityWindow).clarity;
  delete window.nwAnalytics;
  document.head.innerHTML = '';
});

const run = async (clarityId: string) => {
  vi.doMock('../../src/site.config', () => ({ site: { url: `http://${location.hostname}`, analytics: { provider: 'clarity', clarityId } } }));
  await import('../../src/scripts/clarity');
  window.dispatchEvent(new Event('load'));
};

test('cookies are refused before anything else, and an event passes on its name only', async () => {
  await run('abc123xyz');
  window.nwAnalytics!('cta_whatsapp', { page: 'Home', place: 'hero' });
  expect((window as ClarityWindow).clarity!.q).toEqual([
    ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }],
    ['event', 'cta_whatsapp'],
  ]);
  expect(document.head.querySelector('script')?.src).toBe('https://www.clarity.ms/tag/abc123xyz');
});

test('with no ID nothing is loaded', async () => {
  await run('TODO:clarity-id');
  expect((window as ClarityWindow).clarity).toBeUndefined();
  expect(document.head.querySelector('script')).toBeNull();
});
