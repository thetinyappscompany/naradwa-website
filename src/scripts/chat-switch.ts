// The before/after switch (ChatSwitch.astro). The server draws the finished "With NaradWa" side.
// When motion is allowed this rewinds to "One office phone" and flips sides every 3800 ms, but
// only while the switch is on screen and the tab is visible, with one timer at most. The first
// click or arrow key on a tab stops the flipping for good and counts switch_used once.
import { track } from '../lib/track';

type Mode = 'before' | 'after';
const FLIP_MS = 3800;

// The standard tab keys: Left and Right move and wrap round; Home and End jump to the ends.
const KEYS: Record<string, (here: number, count: number) => number> = {
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
};

function start(root: HTMLElement) {
  if (root.dataset.switchOn) return; // already started (the component is on the page twice)
  root.dataset.switchOn = '';

  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"][data-set]')];
  const panel = root.querySelector<HTMLElement>('[role="tabpanel"]');
  if (tabs.length !== 2 || !panel) return;

  let timer: number | undefined;
  let onScreen = false;
  let touched = false;

  const show = (mode: Mode, focus = false) => {
    root.dataset.mode = mode;
    for (const t of tabs) {
      const on = t.dataset.set === mode;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (!on) continue;
      panel.setAttribute('aria-labelledby', t.id);
      if (focus) t.focus();
    }
  };

  const stop = () => {
    if (timer === undefined) return;
    clearInterval(timer);
    timer = undefined;
  };

  // Called whenever something that decides "should it play?" changes. Never adds a second timer.
  const sync = () => {
    const play = !touched && onScreen && document.visibilityState === 'visible';
    if (!play) return stop();
    timer ??= window.setInterval(() => show(root.dataset.mode === 'before' ? 'after' : 'before'), FLIP_MS);
  };

  const used = () => {
    if (touched) return;
    touched = true;
    root.dataset.touched = '';
    stop();
    track('switch_used', { page: document.body.dataset.page ?? '', place: 'switch' });
  };

  for (const t of tabs) {
    t.addEventListener('click', () => {
      used();
      show(t.dataset.set as Mode);
    });
    t.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return; // the browser's own shortcuts, such as Alt+Left for Back
      const here = tabs.indexOf(t);
      const to = KEYS[e.key]?.(here, tabs.length);
      if (to === undefined) return;
      e.preventDefault();
      used();
      show(tabs[to].dataset.set as Mode, true);
    });
  }

  root.dataset.hint = ''; // the tabs work now, so "Tap the switch to compare" may show

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  show('before');
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  }).observe(root);
  document.addEventListener('visibilitychange', sync);
}

document.querySelectorAll<HTMLElement>('[data-mock="switch"]').forEach(start);
