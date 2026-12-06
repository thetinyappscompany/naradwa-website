// Lights the words of each LitLines sentence in reading order as the line comes on screen, once
// (sample C: rootMargin keeps the line from lighting until it is well into the screen). Only when
// motion is allowed: the script arms each line (dims it, with no fade), then lights it on entry.
// Without this script, or with reduced motion, every word stays at full strength.
const lines = [...document.querySelectorAll<HTMLElement>('[data-mock="lit-lines"] [data-line]:not([data-armed])')];

if (lines.length && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  // Dim at once rather than fading down, so a line never flickers before it lights.
  for (const line of lines) {
    line.dataset.still = '';
    line.dataset.armed = '';
  }
  void document.body.offsetHeight;
  requestAnimationFrame(() => lines.forEach((line) => delete line.dataset.still));

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.lit = '';
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -25% 0px' },
  );
  lines.forEach((line) => io.observe(line));
}
