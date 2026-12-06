// Adds `in` to each `.reveal` block as it enters the screen; base.css fades it up.
// With reduced motion, or without IntersectionObserver, every block is shown at once.
const blocks = document.querySelectorAll<HTMLElement>('.reveal:not(.in)');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (still || !('IntersectionObserver' in window)) {
  blocks.forEach((el) => el.classList.add('in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  blocks.forEach((el) => io.observe(el));
}
