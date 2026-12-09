// English at UCF: screen engine.
// Space, right arrow, or click: next. Left arrow: back. F: fullscreen.
// In auto mode, Space or the on-screen button pauses and resumes; F is fullscreen.
// Screens are section.screen elements. data-part on a screen starts a section tab.
// .reveal elements appear one click at a time (see data-step below).
// Auto mode: see the end of this file.
(function () {
  const SITE = 'ekjphd.com/English';
  const deck = document.getElementById('deck');
  const tabs = document.getElementById('tabs');
  const screens = Array.from(deck.querySelectorAll('.screen'));
  const N = screens.length;
  let i = 0;
  let st = 0; // reveal steps shown on the current screen
  // Auto mode (ekjphd.com/English/auto, or ?auto). Elements marked .auto-reveal
  // appear one at a time only in auto mode.
  const AUTO = window.DECK_AUTO || /[?&]auto\b/.test(location.search);
  if (AUTO) deck.querySelectorAll('.auto-reveal').forEach((el) => el.classList.add('reveal'));


  // Group each screen's reveals into steps. With data-step="n", elements that share
  // a number appear together; without it, each element is its own step.
  const steps = screens.map((s) => {
    const els = Array.from(s.querySelectorAll('.reveal'));
    if (!els.some((el) => el.dataset.step)) return els.map((el) => [el]);
    const by = new Map();
    els.forEach((el) => {
      const k = Number(el.dataset.step) || 0;
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(el);
    });
    return Array.from(by.keys()).sort((a, b) => a - b).map((k) => by.get(k));
  });

  const u = document.createElement('div');
  u.className = 'site-url';
  u.textContent = SITE;
  document.getElementById('bar').appendChild(u);

  // Section tabs
  const parts = [];
  screens.forEach((s, n) => { if (s.dataset.part) parts.push({ name: s.dataset.part, n }); });
  parts.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.name;
    b.onclick = () => go(p.n);
    tabs.appendChild(b);
  });

  function go(n, s = 0) {
    i = Math.max(0, Math.min(N - 1, n));
    st = Math.max(0, Math.min(steps[i].length, s));
    screens.forEach((sc, k) => sc.classList.toggle('active', k === i));
    steps[i].forEach((g, k) => g.forEach((el) => el.classList.toggle('shown', k < st)));
    let cur = -1;
    parts.forEach((p, k) => { if (p.n <= i) cur = k; });
    Array.from(tabs.children).forEach((b, k) => b.classList.toggle('on', k === cur));
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#' + (i + 1));
  }
  const next = () => (st < steps[i].length ? go(i, st + 1) : go(i + 1, 0));
  const prev = () => (st > 0 ? go(i, st - 1) : go(i - 1, i > 0 ? steps[i - 1].length : 0));

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (AUTO && k !== 'f' && k !== 'F') return; // auto mode: only F here; Space pauses (see below)
    if ([' ', 'ArrowRight', 'ArrowDown', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(N - 1);
    else if (k === 'f' || k === 'F') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    }
  });
  deck.addEventListener('click', (e) => {
    if (!e.target.closest('a, button') && !window.getSelection().toString()) next();
  });
  let x0 = null;
  document.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (x0 === null || AUTO) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) (dx < 0 ? next() : prev());
    x0 = null;
  });

  // QR codes
  document.querySelectorAll('.qr[data-url]').forEach((el) => {
    if (typeof QRCode === 'undefined') return;
    el.innerHTML = '';
    new QRCode(el, { text: el.dataset.url, width: 480, height: 480, colorDark: '#14213D', colorLight: '#FFFFFF', correctLevel: QRCode.CorrectLevel.M });
    el.removeAttribute('title');
  });

  go((parseInt(location.hash.slice(1), 10) || 1) - 1);

  // Auto mode plays on its own and loops, for a table display, as an open book.
  // The title is on the left page and the first screen on the right. The camera starts on the
  // title, pans slowly across the spine once, and then stays on the right page: each later
  // screen is revealed by turning the page. On each page the camera drifts in over the book
  // (PAN seconds), reveals come every STEP seconds, and the page holds HOLD seconds.
  // After the last screen the book fades and opens again at the title.
  // Screens with data-auto="skip" are left out. Space or the on-screen button pauses and resumes.
  if (AUTO) {
    const PAN = 3, STEP = 3, HOLD = 4, MOVE = 1.6, ACROSS = 3.5, FADE = 0.8;
    document.body.classList.add('auto');
    const frame = document.getElementById('frame');
    const pages = screens.map((s, n) => n).filter((n) => screens[n].dataset.auto !== 'skip');
    const spreads = Math.ceil(pages.length / 2);

    // The book: two leaves, plus a turning leaf with a front and a back.
    const el = (cls, parent) => { const d = document.createElement('div'); d.className = cls; if (parent) parent.appendChild(d); return d; };
    const book = el('tome');
    book.id = 'spread';
    const leftLeaf = el('leaf left', book);
    const rightLeaf = el('leaf right', book);
    const flip = el('flip', book);
    const front = el('face front leaf right', flip);
    const back = el('face back leaf left', flip);
    const slot = { left: el('slot', leftLeaf), right: el('slot', rightLeaf), front: el('slot', front), back: el('slot', back) };
    frame.insertBefore(book, deck);

    const park = (s) => s && deck.appendChild(s);
    const place = (where, n) => {
      Array.from(slot[where].children).forEach(park);
      if (n === undefined) return;
      const s = screens[n];
      steps[n].forEach((g) => g.forEach((x) => x.classList.remove('shown')));
      s.classList.remove('pan');
      slot[where].appendChild(s);
    };

    // Pausable waits
    let paused = false;
    let pending = null;
    const startPending = () => {
      if (paused || !pending || pending.t) return;
      pending.at = performance.now();
      pending.t = setTimeout(() => { const p = pending; pending = null; p.done(); }, pending.left);
    };
    const wait = (secs) => new Promise((done) => { pending = { done, left: secs * 1000, t: null }; startPending(); });

    // Pause button and Space
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pause';
    document.getElementById('bar').insertBefore(btn, u);
    const label = () => {
      btn.textContent = paused ? '▶ Resume' : '❚❚ Pause';
      btn.setAttribute('aria-pressed', String(paused));
      document.body.classList.toggle('paused', paused);
    };
    const toggle = () => {
      paused = !paused;
      label();
      if (paused && pending && pending.t) {
        clearTimeout(pending.t);
        pending.t = null;
        pending.left -= performance.now() - pending.at;
      } else startPending();
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); btn.blur(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); toggle(); }
    });

    // The camera moves over the whole book. At rest it frames one page with a sliver of the
    // facing page and the spine at the edge (REST), so the book always reads as open. Arriving
    // on a page, it comes in slightly close (ZOOM) and off to one side, then drifts to rest,
    // from a different direction on each page.
    const REST = 50, ZOOM = 1.08;
    const DRIFTS = [[-60, 35], [70, 0], [0, 40], [60, -35], [-70, 0], [0, -40], [-60, -35], [60, 35]];
    const EASE_MOVE = 'cubic-bezier(0.45, 0, 0.25, 1)', EASE_DRIFT = 'cubic-bezier(0.25, 0.1, 0.25, 1)';
    const cam = (side, n, start, dur, ease) => {
      const base = side ? -(1920 - REST) : -REST;
      const [dx, dy] = start ? DRIFTS[n % DRIFTS.length] : [0, 0];
      book.style.transition = (dur ? `transform ${dur}s ${ease || EASE_MOVE}, ` : '') + `opacity ${FADE}s ease`;
      book.style.transformOrigin = `calc(${side ? 2880 : 960} * var(--u)) 50%`;
      // Center the page in the screen, whatever its shape.
      book.style.transform = `translate(calc(${base + dx} * var(--u) + (100vw - 1920 * var(--u)) / 2), calc(${dy} * var(--u) + (100vh - 1080 * var(--u)) / 2)) scale(${start ? ZOOM : 1})`;
    };

    // Read one page: drift to rest, add its reveals, hold.
    const readPage = async (n, side) => {
      go(n, 0);
      cam(side, n, false, PAN, EASE_DRIFT);
      const len = steps[n].length;
      if (!len) { await wait(PAN + HOLD); return; }
      await wait(PAN);
      for (let s = 1; s <= len; s++) {
        go(n, s);
        await wait(s < len ? STEP : HOLD);
      }
    };

    // Open the book at its first spread: the title on the left, the first screen on the right.
    // Starting partway (for testing, like #8): a blank left page and that screen on the right.
    const openAt = (j) => {
      place('front'); place('back');
      place('left', j <= 1 ? pages[0] : undefined);
      place('right', pages[Math.max(1, j)]);
    };

    // Turn the right page over to reveal screen n beneath it. The back of the turned page is
    // blank and lands on the left page. The camera stays on the right page.
    const turnTo = async (n) => {
      const cur = slot.right.firstElementChild;
      slot.front.appendChild(cur);           // the page being turned
      place('back');                         // its back is blank paper
      place('right', n);                     // revealed underneath
      flip.classList.add('on');
      void flip.offsetWidth;
      flip.classList.add('turned');
      cam(1, n, true, MOVE);                 // settle in for the new page
      await wait(MOVE);
      place('left');                         // the turned page now covers the left side
      park(cur);
      flip.classList.remove('on', 'turned');
    };

    const run = async (j) => {
      for (;;) {
        openAt(j);
        if (j === 0) {
          cam(0, pages[0], true, 0);
          await readPage(pages[0], 0);       // the title, on the left page
          j = 1;
          cam(1, pages[1], true, ACROSS);    // the one slow pan, across to the right page
          await wait(ACROSS);
        } else cam(1, pages[j], true, 0);
        for (;;) {
          await readPage(pages[j], 1);
          if (j + 1 >= pages.length) break;
          j += 1;
          await turnTo(pages[j]);
        }
        // End of the book: fade, then open again at the title.
        book.classList.add('fade');
        await wait(FADE);
        j = 0;
        openAt(0);
        cam(0, pages[0], true, 0);
        void book.offsetWidth;
        book.classList.remove('fade');
        await wait(FADE);
      }
    };

    // Show the pointer only while the mouse moves, so the button can be clicked.
    let idle = null;
    document.addEventListener('mousemove', () => {
      document.body.classList.add('pointer');
      clearTimeout(idle);
      idle = setTimeout(() => document.body.classList.remove('pointer'), 2500);
    });

    label();
    // Start at the title, unless the address names a later screen (for example #8).
    const at = Math.max(0, pages.indexOf(i));
    run(at);
  }
})();
