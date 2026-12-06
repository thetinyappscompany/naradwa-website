// The header's behaviour: its edge once the page scrolls, the "Who it's for" drop-down, and the
// phone menu sheet. While the sheet is open, Tab stays inside the menu (the button and the
// sheet), the page behind is inert and does not scroll, and Escape closes it, returning focus
// to the button.
const root = document.documentElement;
const header = document.querySelector<HTMLElement>('[data-header]');
const mark = document.querySelector<HTMLElement>('[data-header-sentinel]');
const button = document.querySelector<HTMLButtonElement>('[data-menu-button]');
const sheet = document.querySelector<HTMLElement>('[data-menu-sheet]');

// ---------- The header's edge ----------
if (header && mark && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => header.toggleAttribute('data-scrolled', !entry.isIntersecting)).observe(mark);
}

// ---------- "Who it's for" ----------
const drops = [...document.querySelectorAll<HTMLDetailsElement>('[data-drop]')];
document.addEventListener('click', (e) => {
  for (const d of drops) if (d.open && !d.contains(e.target as Node)) d.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  for (const d of drops) {
    if (!d.open) continue;
    d.open = false;
    d.querySelector('summary')?.focus();
  }
});

// ---------- The phone menu ----------
if (button && sheet) {
  const behind = () => document.querySelectorAll<HTMLElement>('body > .skip-link, body > main, body > footer');
  const isOpen = () => sheet.hasAttribute('data-open');
  const stops = () => [
    button,
    ...sheet.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
  ];

  const setOpen = (open: boolean, returnFocus = true) => {
    if (open === isOpen()) return;
    button.setAttribute('aria-expanded', String(open));
    sheet.toggleAttribute('data-open', open);
    sheet.toggleAttribute('inert', !open);
    root.classList.toggle('menu-open', open);
    for (const el of behind()) el.toggleAttribute('inert', open);
    // The phone bar keeps its own state: it hears this, goes inert while the menu is open, and
    // afterwards returns to whatever its own rules say (shown, or hidden and still inert).
    document.dispatchEvent(new CustomEvent('nw:menu', { detail: { open } }));
    if (open) sheet.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true });
    else if (returnFocus) button.focus({ preventScroll: true });
  };

  button.addEventListener('click', () => setOpen(!isOpen()));

  // Following a link closes the sheet (an in-page link would otherwise leave it open).
  sheet.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a[href]')) setOpen(false, false);
  });

  document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key !== 'Tab') return;
    const list = stops();
    const first = list[0];
    const last = list[list.length - 1];
    const at = document.activeElement as HTMLElement | null;
    if (!at || !list.includes(at)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && at === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // Turning a tablet or widening a window past the menu's width closes it.
  matchMedia('(min-width: 980px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false, false);
  });
}
