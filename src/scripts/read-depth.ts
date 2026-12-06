// How far guides are read: when the marker three quarters of the way down the article comes
// into view, count "guide_read_75" once for this page view. IntersectionObserver only, no
// scroll listener. Only the page's name is sent (src/lib/track.ts).
import { track } from '../lib/track';

const mark = document.querySelector<HTMLElement>('[data-read-mark]');
if (mark && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    track('guide_read_75', { page: document.body.dataset.page ?? 'Guide', place: 'guide' });
  });
  io.observe(mark);
}
