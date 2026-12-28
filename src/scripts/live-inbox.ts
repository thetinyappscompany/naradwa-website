// The live inbox (LiveInbox.astro). The HTML is the finished picture; with motion allowed this
// rewinds it and plays one chat from arrival to Resolved, over and over, with the sample's timings.
//
// One loop per inbox, guarded by one AbortController: the loop runs only while the inbox is on
// screen and the tab is visible. Leaving either aborts it; coming back starts it again from the
// beginning. The four messages are the page's own nodes, moved out and back in, never copied, so
// there can never be more than four. As in the product, the row shows no waiting pill (no waiting alert
// goes in this story), its preview shows ticks and our own words once Ananya (the viewer) has replied, and the only
// count is the status pill's number of open chats. Resolved takes the chat off the Open list: the row
// fades and the rows under it slide up, and the count goes back to 12. The list and the count change
// together, so they agree in every state.

type State = 'idle' | 'arrived' | 'assigned' | 'noted' | 'answered' | 'resolved';

const STEPS: State[] = ['arrived', 'assigned', 'noted', 'answered', 'resolved'];
const NOTE = '@Rohit is this dispatched?';
const REPLY = 'Yes, dispatched at 11 am today. Sending the LR copy now.';
// The reply box's own words (Composer.tsx): long on a laptop, short on a phone.
const PH_REPLY = ['Type a message, / for saved replies', 'Message'];
const PH_NOTE = ['Write a private note. Only your team sees it.', 'Private note'];

const reduce = matchMedia('(prefers-reduced-motion: reduce)');

/** Waits, unless the signal is aborted first; then it throws and the loop unwinds. */
function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const t = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve();
    }, ms);
    const stop = () => {
      clearTimeout(t);
      reject(signal.reason);
    };
    signal.addEventListener('abort', stop, { once: true });
  });
}

function setup(root: HTMLElement) {
  if (root.dataset.inboxReady) return;
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s);
  const app = $('[data-app]');
  const list = $('[data-chat-list]');
  const row = $('[data-new-chat]');
  const meta = $('[data-meta]');
  const sub = $('[data-sub]');
  const count = $('[data-open-count]');
  const owner = $('[data-owner]');
  const status = $('[data-status]');
  const body = $('[data-body]');
  const composer = $('[data-composer]');
  const typed = $('[data-typed]');
  const pop = $('[data-pop]');
  const pick = $('[data-pick]');
  if (!app || !list || !row || !meta || !sub || !count || !owner || !status || !body || !composer || !typed) return;
  if (!pop || !pick) return;
  const msgs = [...body.querySelectorAll<HTMLElement>('.msg')];
  if (msgs.length !== 4) return;
  root.dataset.inboxReady = '1';
  const [mIn, mNote, mThem, mOut] = msgs;
  const open = Number(count.dataset.open); // open chats besides this one
  const setOpen = (n: number) => (count!.textContent = String(n));
  const captions = [...root.querySelectorAll<HTMLElement>('[data-captions] > li')];

  function setState(s: State) {
    root.dataset.state = s;
    const i = STEPS.indexOf(s);
    captions.forEach((li, k) => (k === i ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current')));
  }
  /** Change the picture at once, with no transitions. */
  function snap(change: () => void) {
    app!.classList.add('is-snap');
    change();
    void app!.offsetWidth;
    app!.classList.remove('is-snap');
  }
  /** The lock button: on, the box is a private note; off, it is a reply. */
  function lock(note: boolean) {
    composer!.classList.toggle('is-note', note);
    [typed!.dataset.ph, typed!.dataset.phShort] = note ? PH_NOTE : PH_REPLY;
  }
  function add(m: HTMLElement) {
    m.classList.add('is-new');
    body!.append(m);
  }
  async function type(text: string, signal: AbortSignal) {
    typed!.textContent = '';
    composer!.classList.add('is-typing');
    for (const ch of text) {
      typed!.textContent += ch;
      typed!.scrollLeft = typed!.scrollWidth; // a long line shows its end, as in a real field
      await sleep(22 + Math.random() * 34, signal);
    }
    await sleep(320, signal);
    typed!.textContent = '';
    composer!.classList.remove('is-typing');
  }

  /** The start: no chat yet, none open. */
  function reset() {
    snap(() => {
      for (const m of msgs) {
        m.remove();
        m.classList.remove('is-new');
      }
      mOut.classList.remove('is-read');
      typed!.textContent = '';
      composer!.classList.remove('is-typing');
      lock(false);
      owner!.classList.remove('is-on', 'is-new');
      status!.classList.remove('is-on');
      pop!.classList.remove('is-open');
      pick!.classList.remove('is-pick');
      list!.classList.remove('is-left');
      list!.classList.add('is-idle');
      row!.classList.remove('is-new');
      meta!.classList.remove('is-on');
      sub!.classList.remove('is-on');
      setOpen(open);
      app!.classList.add('is-empty');
      setState('idle');
    });
  }

  /** The end, as the HTML first drew it (used when motion is turned off part way). */
  function finish() {
    snap(() => {
      app!.classList.remove('is-out', 'is-empty');
      list!.classList.remove('is-idle');
      list!.classList.add('is-left');
      row!.classList.remove('is-new');
      for (const m of msgs) {
        m.classList.remove('is-new');
        body!.append(m);
      }
      mOut.classList.add('is-read');
      typed!.textContent = '';
      composer!.classList.remove('is-typing');
      lock(false);
      pop!.classList.remove('is-open');
      pick!.classList.remove('is-pick');
      owner!.classList.remove('is-new');
      owner!.classList.add('is-on');
      status!.classList.add('is-on');
      meta!.classList.add('is-on');
      sub!.classList.add('is-on');
      setOpen(open);
      setState('resolved');
    });
  }

  function arrive() {
    list!.classList.remove('is-idle');
    row!.classList.add('is-new');
    setOpen(open + 1);
    app!.classList.remove('is-empty');
    add(mIn);
    setState('arrived');
  }

  /** One chat, from arrival to Resolved. */
  async function once(signal: AbortSignal) {
    if (root.dataset.state !== 'idle') {
      app!.classList.add('is-out');
      await sleep(650, signal);
    }
    reset();
    app!.classList.remove('is-out');
    await sleep(1500, signal);
    arrive();
    await sleep(1700, signal);
    pop!.classList.add('is-open');
    await sleep(800, signal);
    pick!.classList.add('is-pick');
    await sleep(650, signal);
    pop!.classList.remove('is-open');
    owner!.classList.add('is-on', 'is-new');
    setState('assigned');
    await sleep(900, signal);
    lock(true);
    setState('noted');
    await type(NOTE, signal);
    add(mNote);
    await sleep(1500, signal);
    add(mThem);
    await sleep(1300, signal);
    lock(false);
    setState('answered');
    await type(REPLY, signal);
    add(mOut);
    meta!.classList.add('is-on');
    sub!.classList.add('is-on');
    await sleep(900, signal);
    mOut.classList.add('is-read');
    await sleep(700, signal);
    status!.classList.add('is-on');
    row!.classList.remove('is-new'); // its drop-in animation would hold it in place
    list!.classList.add('is-left'); // Resolved leaves the Open list
    setOpen(open);
    setState('resolved');
    await sleep(3600, signal);
  }

  // ---------- The one loop ----------
  let ctrl: AbortController | null = null;
  let onScreen = !('IntersectionObserver' in window);
  let pageShown = true;

  async function loop(c: AbortController) {
    try {
      while (!c.signal.aborted) await once(c.signal);
    } catch (e) {
      if (!c.signal.aborted) throw e;
    } finally {
      if (ctrl === c) ctrl = null;
    }
  }
  function update() {
    const run = !reduce.matches && onScreen && pageShown && document.visibilityState !== 'hidden';
    if (run && !ctrl) {
      ctrl = new AbortController();
      void loop(ctrl);
    } else if (!run && ctrl) {
      ctrl.abort();
      ctrl = null;
    }
  }

  if (!reduce.matches) reset();

  if ('IntersectionObserver' in window) {
    // Starts once a third of it shows; stops only when it has left the screen entirely.
    new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.3) onScreen = true;
        else if (!e.isIntersecting) onScreen = false;
        update();
      },
      { threshold: [0, 0.3] },
    ).observe(app);
  }
  document.addEventListener('visibilitychange', update);
  addEventListener('pagehide', () => {
    pageShown = false;
    update();
  });
  addEventListener('pageshow', () => {
    pageShown = true;
    update();
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      update();
      finish();
    } else {
      reset();
      update();
    }
  });
  update();
}

document.querySelectorAll<HTMLElement>('[data-mock="inbox"]').forEach(setup);
