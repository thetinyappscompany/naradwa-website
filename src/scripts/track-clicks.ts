// One delegated listener counts clicks on anything marked data-track. It reads only the event
// name, the place (data-place) and the page name (the nearest data-page); never the href.
import { track, TRACK_EVENTS, type TrackEvent } from '../lib/track';

const known = new Set<string>(TRACK_EVENTS);

function onClick(e: MouseEvent) {
  if (e.button > 1) return;
  const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]');
  if (!el) return;
  const name = el.dataset.track ?? '';
  if (!known.has(name)) return;
  const page = el.closest<HTMLElement>('[data-page]')?.dataset.page ?? document.body.dataset.page ?? '';
  track(name as TrackEvent, { page, place: el.dataset.place });
}

document.addEventListener('click', onClick);
// A middle click opens the link too, so it counts.
document.addEventListener('auxclick', onClick);
