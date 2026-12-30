// Plays a picture's short scene once, when it comes into view. The scene's animations wait, paused,
// until [data-play] gets the class "play"; the CSS asks for them only with scripts on and motion
// allowed, so without either the finished picture shows. A scene already scrolled past also plays.
const scenes = [...document.querySelectorAll<HTMLElement>('[data-play]')];

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        e.target.classList.add('play');
        io.unobserve(e.target);
      }
    },
    { threshold: 0.3 },
  );
  scenes.forEach((s) => io.observe(s));
} else {
  scenes.forEach((s) => s.classList.add('play'));
}
