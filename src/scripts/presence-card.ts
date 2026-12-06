// The presence card's loop (PresenceCard.astro; sample A, the presence card): "Rohit is viewing",
// then "Rohit is writing a note" with typing dots, then the note appears; hold, and again.
// The sample's timings. With reduced motion nothing runs and the server's finished picture stays.
// One timer per card, running only while the card is on screen and the tab is showing; a paused
// step starts its hold again when the card comes back.
const steps = [
  { text: 'Rohit is viewing', dots: false, hold: 2200 },
  { text: 'Rohit is writing a note', dots: true, hold: 2400 },
  { text: 'Imran was mentioned', dots: false, hold: 4200 },
];

function play(card: HTMLElement) {
  const status = card.querySelector<HTMLElement>('[data-status]');
  const dots = card.querySelector<HTMLElement>('[data-dots]');
  if (!status || !dots) return;

  let step = 0;
  const show = () => {
    status.textContent = steps[step].text;
    dots.hidden = !steps[step].dots;
    card.dataset.step = String(step); // the note shows on the last step (CSS)
  };

  let timer = 0;
  let onScreen = false;
  const next = () => {
    step = (step + 1) % steps.length;
    show();
    timer = window.setTimeout(next, steps[step].hold);
  };
  const sync = () => {
    const run = onScreen && !document.hidden;
    card.toggleAttribute('data-paused', !run);
    if (run && !timer) timer = window.setTimeout(next, steps[step].hold);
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
