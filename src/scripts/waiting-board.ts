// The waiting board, time-lapsed (WaitingBoard.astro; sample A, #board; ruling R31): every step adds
// one minute to every row's wait (kept in data-m). A row shows the hourglass pill, written "N minutes" as
// the product writes it, only once it reaches the limit of the first waiting alert (10 minutes, about 6 s
// into the loop, as the sample's 5:00 was about 7 s in); before that it shows only the time of its last
// message, which never moves. Two steps after the alert the board starts again, before a second row
// could reach the limit.
// With reduced motion nothing runs and the server's finished picture stays. One interval per board,
// running only while the board is on screen and the tab is showing.
const STEP_MS = 2000;
const RESTART_AFTER = 2; // steps past the limit

/** The pill's words, only once the first alert has gone; a merely waiting row shows none. */
const pill = (m: number, limit: number) => (m >= limit ? `${m} minutes` : '');

function play(board: HTMLElement) {
  const limit = Number(board.dataset.limit);
  const rows = [...board.querySelectorAll<HTMLElement>('[data-row]')].map((row) => ({
    row,
    clock: row.querySelector<HTMLElement>('[data-clock]')!,
    start: Number(row.dataset.start),
    alerts: row.hasAttribute('data-alerts'),
    m: 0,
  }));

  const draw = () => {
    for (const r of rows) {
      r.clock.textContent = pill(r.m, limit);
      r.row.dataset.m = String(r.m);
      r.row.toggleAttribute('data-late', r.m >= limit);
    }
  };
  const rewind = () => {
    for (const r of rows) r.m = r.start;
    draw();
  };
  const tick = () => {
    if (rows.some((r) => r.alerts && r.m >= limit + RESTART_AFTER)) return rewind();
    for (const r of rows) r.m += 1;
    draw();
  };

  let timer = 0;
  let onScreen = false;
  const sync = () => {
    const run = onScreen && !document.hidden;
    if (run && !timer) timer = window.setInterval(tick, STEP_MS);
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
