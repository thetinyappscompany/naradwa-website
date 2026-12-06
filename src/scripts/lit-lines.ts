// Lights the words of each LitLines sentence in reading order as the line comes on screen, once.
// The trigger is the sample's (sample C): the screen minus its bottom 30%, with 60% of the line inside.
// One guard the sample lacks: a line taller than 60% of that area (a small phone, large text) could
// never be 60% inside, so it also lights once it fills 60% of the area. Thresholds every 5% let the
// observer notice that moment. Only when motion is allowed: the script arms each line (dims it, with
// no fade), then lights it. Without this script, or with reduced motion, every word stays at full strength.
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
        const area = entry.rootBounds?.height ?? innerHeight;
        if (entry.intersectionRatio < 0.6 && entry.intersectionRect.height < area * 0.6) continue;
        (entry.target as HTMLElement).dataset.lit = '';
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -30% 0px', threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
  );
  lines.forEach((line) => io.observe(line));
}
