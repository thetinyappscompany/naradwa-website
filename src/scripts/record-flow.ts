// Plays the record flow once as it scrolls into view (RecordFlow.astro; sample A, the flow): the
// script arms each piece (cards hidden, links undrawn, with no fade), and when 18% of it is on screen
// (the sample's trigger) marks it to play; CSS delays give the sample's order. One observer for all
// pieces, no timers. With reduced motion or no script the finished picture stays.
const flows = [...document.querySelectorAll<HTMLElement>('[data-mock="record-flow"]:not([data-armed])')];

if (flows.length && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  for (const flow of flows) {
    flow.dataset.still = '';
    flow.dataset.armed = '';
  }
  void document.body.offsetHeight;
  requestAnimationFrame(() => flows.forEach((flow) => delete flow.dataset.still));

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.play = '';
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.18 },
  );
  flows.forEach((flow) => io.observe(flow));
}
