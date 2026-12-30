// Microsoft Clarity, run without cookies. It loads only on the real website, never on a preview or
// this computer, and only once site.analytics.clarityId is filled in. The refusal of cookies is the
// first thing said to it; the Clarity project's own "cookies" switch must be off as well
// (docs/go-live.md, section 5).
import { clarityOn, type ClarityWindow } from '../lib/clarity';
import { site } from '../site.config';

if (clarityOn(site.analytics, location.hostname, site.url)) {
  const w = window as ClarityWindow;
  // Clarity's own queue: calls made before its script arrives wait in clarity.q.
  const clarity = (w.clarity ??= Object.assign((...args: unknown[]) => void clarity.q!.push(args), { q: [] as unknown[][] }));
  clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
  // Our own counts pass on the action's name only.
  window.nwAnalytics = (name) => clarity('event', name);

  const load = () => {
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.clarity.ms/tag/${site.analytics.clarityId}`;
    document.head.append(tag);
  };
  // After the page has finished loading, so it never slows the first view.
  if (document.readyState === 'complete') load();
  else addEventListener('load', load, { once: true });
}
