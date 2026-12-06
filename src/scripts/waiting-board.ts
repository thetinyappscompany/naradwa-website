// The waiting board's clocks (WaitingBoard.astro; sample A, #board). One second of play is one
// second on the clocks. The row that alerts is marked late once it reaches the limit, and 25 seconds
// later the board starts again, long before a second row could reach the limit.
// With reduced motion nothing runs and the server's finished picture stays. One interval per board,
// running only while the board is on screen and the tab is showing.
const RESTART_AFTER = 25;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function play(board: HTMLElement) {
  const limit = Number(board.dataset.limit);
  const rows = [...board.querySelectorAll<HTMLElement>('[data-row]')].map((row) => ({
    row,
    clock: row.querySelector<HTMLElement>('[data-clock]')!,
    start: Number(row.dataset.start),
    alerts: row.hasAttribute('data-alerts'),
    s: 0,
  }));

  const draw = () => {
    for (const r of rows) {
      r.clock.textContent = clock(r.s);
      r.row.toggleAttribute('data-late', r.s >= limit);
    }
  };
  const rewind = () => {
    for (const r of rows) r.s = r.start;
    draw();
  };
  const tick = () => {
    if (rows.some((r) => r.alerts && r.s >= limit + RESTART_AFTER)) return rewind();
    for (const r of rows) r.s += 1;
    draw();
  };

  let timer = 0;
  let onScreen = false;
  const sync = () => {
    const run = onScreen && !document.hidden;
    if (run && !timer) timer = window.setInterval(tick, 1000);
    if (!run && timer) {
      clearInterval(timer);
      timer = 0;
    }
  };

  rewind();
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  }).observe(board);
  document.addEventListener('visibilitychange', sync);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  for (const board of document.querySelectorAll<HTMLElement>('[data-mock="waiting-board"]:not([data-playing])')) {
    board.dataset.playing = '';
    play(board);
  }
}
