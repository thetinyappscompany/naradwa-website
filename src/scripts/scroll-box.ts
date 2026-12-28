// A box whose CSS lets it scroll sideways (overflow-x: auto at very large text on a narrow screen) gets
// a tab stop, the role "group" and a name only while it truly scrolls, so keyboard users can scroll
// it too. At normal sizes it never scrolls and stays a plain block with no tab stop. The name comes
// from the box's data-label. The box also gets data-scrolls, which CSS may use as a fallback: it is set
// first, so a box whose CSS then lets it scroll counts, and it is taken off again where nothing scrolls.
// Content that is only too wide, in a box that shows it or clips it, gives no tab stop: there would be
// nothing for the keyboard to do there.
export function watchScrollBoxes(boxes: Iterable<HTMLElement>) {
  const check = (box: HTMLElement) => {
    box.removeAttribute('data-scrolls');
    const wide = box.scrollWidth > box.clientWidth + 1;
    if (wide) box.setAttribute('data-scrolls', '');
    if (wide && /auto|scroll/.test(getComputedStyle(box).overflowX)) {
      box.tabIndex = 0;
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', box.dataset.label ?? '');
    } else {
      box.removeAttribute('data-scrolls');
      box.removeAttribute('tabindex');
      box.removeAttribute('role');
      box.removeAttribute('aria-label');
    }
  };
  // The box and what it holds are both watched; either changing size checks the box again.
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const box = (e.target as HTMLElement).closest<HTMLElement>('[data-scroll-box]');
      if (box) check(box);
    }
  });
  for (const box of boxes) {
    box.setAttribute('data-scroll-box', '');
    ro.observe(box);
    if (box.firstElementChild) ro.observe(box.firstElementChild);
  }
}
