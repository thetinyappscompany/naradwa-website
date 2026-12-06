// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';
import { track } from '../../src/lib/track';

const seen: unknown[] = [];
const listen = (e: Event) => seen.push((e as CustomEvent).detail);
window.addEventListener('nw:track', listen);

afterEach(() => {
  seen.length = 0;
  delete window.nwAnalytics;
});

test('track emits the event without any address or typed text', () => {
  track('cta_whatsapp', { page: 'Home', place: 'hero' });
  expect(seen).toEqual([{ name: 'cta_whatsapp', page: 'Home', place: 'hero' }]);
});

test('a missing place is left out, not sent as undefined', () => {
  track('cta_demo', { page: 'Pricing' });
  expect(seen).toEqual([{ name: 'cta_demo', page: 'Pricing' }]);
  expect(Object.keys(seen[0] as object)).toEqual(['name', 'page']);
});

test('anything beyond page and place is dropped, so an address can never ride along', () => {
  const props = { page: 'Home', place: 'hero', href: 'https://wa.me/91?text=hi', typed: 'Ravi' };
  track('cta_whatsapp', props as { page: string; place?: string });
  expect(seen).toEqual([{ name: 'cta_whatsapp', page: 'Home', place: 'hero' }]);
});

test('the counting hook receives the same name and props once it is wired', () => {
  const hook = vi.fn();
  window.nwAnalytics = hook;
  track('demo_sent', { page: 'Contact', place: 'form' });
  expect(hook).toHaveBeenCalledExactlyOnceWith('demo_sent', { page: 'Contact', place: 'form' });
});

test('with no counting tool wired, track still runs quietly', () => {
  expect(() => track('switch_used', { page: 'Home' })).not.toThrow();
});
