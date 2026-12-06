// The scroll story (ScrollStory.astro): on a wide screen with motion allowed, the sticky chat card
// follows the step in the middle of the screen. The page is served finished (data-step="5", all
// shown); this script rewinds it only when it can play, and puts it back to finished when it can't
// (the screen narrows or reduced motion is switched on). IntersectionObserver only, no scroll
// listener, and nothing runs on a timer, so there is nothing to pause off screen.
const WIDE = '(min-width: 981px)';
const STILL = '(prefers-reduced-motion: reduce)';
const LAST = 5;

function setUp(root: HTMLElement): void {
  if (root.dataset.storyReady) return; // on the page twice, or this file loaded twice
  root.dataset.storyReady = '1';

  const steps = [...root.querySelectorAll<HTMLElement>('article[data-n]')];
  const parts = [...root.querySelectorAll<HTMLElement>('[data-at]')];
  if (!steps.length) return;
  const wide = matchMedia(WIDE);
  const still = matchMedia(STILL);
  let io: IntersectionObserver | null = null;

  const setStep = (n: number, active: boolean): void => {
    root.dataset.step = String(n);
    for (const p of parts) p.classList.toggle('on', Number(p.dataset.at) <= n);
    for (const s of steps) s.classList.toggle('active', active && Number(s.dataset.n) === n);
  };

  const play = (): void => {
    if (io) return;
    // Rewind without a fade, then let later changes animate.
    root.classList.add('instant', 'playing');
    setStep(1, true);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('instant')));
    let first = true;
    io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setStep(Number((hit.target as HTMLElement).dataset.n), true);
        else if (first) {
          // Opened (or reloaded) below the story: show it finished rather than rewound.
          const end = steps[steps.length - 1].getBoundingClientRect().bottom;
          if (end < innerHeight / 2) setStep(LAST, true);
        }
        first = false;
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    for (const s of steps) io.observe(s);
  };

  const finish = (): void => {
    io?.disconnect();
    io = null;
    root.classList.remove('playing', 'instant');
    setStep(LAST, false);
  };

  const decide = (): void => (wide.matches && !still.matches && 'IntersectionObserver' in window ? play() : finish());
  wide.addEventListener('change', decide);
  still.addEventListener('change', decide);
  decide();
}

document.querySelectorAll<HTMLElement>('[data-mock="story"]').forEach(setUp);
