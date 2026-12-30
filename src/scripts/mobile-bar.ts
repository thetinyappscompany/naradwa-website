// Shows the phone bar once the page's first button pair has scrolled up out of view, and hides
// it while the closing section or the footer is on screen. IntersectionObserver only: no scroll
// listeners. Hidden means inert as well as out of sight; so does sitting under the open menu.
const bar = document.querySelector<HTMLElement>('[data-mobile-bar]');

if (bar && 'IntersectionObserver' in window) {
  // The bar's own buttons are not a pair on the page, so look in <main> only.
  const pair = document.querySelector<HTMLElement>('main [data-cta-pair]') ?? document.querySelector<HTMLElement>('main > :first-child');
  const ends = [...document.querySelectorAll<HTMLElement>('[data-section="closing"], body > footer')];

  let pairGone = false;
  const endsInView = new Set<Element>();

  const update = () => {
    const show = pairGone && endsInView.size === 0;
    bar.toggleAttribute('data-shown', show);
    // While the phone menu is open the bar sits under the sheet and must not be reached either.
    bar.toggleAttribute('inert', !show || document.documentElement.classList.contains('menu-open'));
  };
  document.addEventListener('nw:menu', update);

  if (pair) {
    new IntersectionObserver((entries) => {
      // After a quick jump several changes arrive together; the last one is where the page is now.
      const entry = entries[entries.length - 1];
      // Gone only once it has passed above the top, not while it is still below the fold.
      pairGone = !entry.isIntersecting && entry.boundingClientRect.bottom < (entry.rootBounds?.top ?? 0);
      update();
    }).observe(pair);
  }

  const endWatch = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) endsInView.add(e.target);
      else endsInView.delete(e.target);
    }
    update();
  });
  ends.forEach((el) => endWatch.observe(el));
}
