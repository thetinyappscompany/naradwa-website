// The presence card's loop (PresenceCard.astro; sample A, the presence card): the line reads
// "Rohit is viewing" and no note shows; then the private note from Rohit appears under the same
// line; hold, and again. The line never changes: the product shows no typing signal while a
// private note is written. With reduced motion nothing runs and the server's finished picture stays.
// One timer per card, running only while the card is on screen and the tab is showing; a paused
// step starts its hold again when the card comes back.
// How long each step holds, in ms: the line alone, then the line with the note.
const holds = [2200, 4200];

function play(card: HTMLElement) {
  let step = 0;
  const show = () => {
    card.dataset.step = String(step); // the note shows on step 1 (CSS)
  };

  let timer = 0;
  let onScreen = false;
  const next = () => {
    step = (step + 1) % holds.length;
    show();
    timer = window.setTimeout(next, holds[step]);
  };
  const sync = () => {
    const run = onScreen && !document.hidden;
    card.toggleAttribute('data-paused', !run);
    if (run && !timer) timer = window.setTimeout(next, holds[step]);
    if (!run && timer) {
      clearTimeout(timer);
      timer = 0;
    }
  };

  show();
  sync();
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  }).observe(card);
  document.addEventListener('visibilitychange', sync);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  for (const card of document.querySelectorAll<HTMLElement>('[data-mock="presence-card"]:not([data-playing])')) {
    card.dataset.playing = '';
    play(card);
  }
}
