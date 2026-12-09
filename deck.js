// English at UCF: screen engine.
// Space, right arrow, or click: next. Left arrow: back. F: fullscreen.
// In auto mode, Space or the on-screen button pauses and resumes.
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
    if (AUTO && k === ' ') return; // in auto mode, Space pauses (see below)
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
    if (x0 === null) return;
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

  // Auto mode plays on its own and loops, for a table display. The stage is an open book.
  // The left page holds the title screen; the right page holds every other screen in turn.
  // The camera starts on the left page, pans across to the right page, and stays there:
  // each screen pans in slightly (PAN seconds, from its own direction), adds its reveals every
  // STEP seconds, holds HOLD seconds, then the right page turns on the spine to the next screen.
  // After the last screen the camera pans back to the title page and the loop starts again.
  // Screens with data-auto="skip" are left out. Space or the on-screen button pauses and resumes.
  if (AUTO) {
    const PAN = 3, STEP = 3, HOLD = 4, TURN = 1.2, CAM = 1.8;
    document.body.classList.add('auto');
    const frame = document.getElementById('frame');
    const playable = (n) => n !== 0 && screens[n].dataset.auto !== 'skip';
    const first = screens.findIndex((s, n) => playable(n));
    let timer = null;
    let paused = false;
    let onTitle = true;

    // Build the spread: left page (a copy of the title screen) and right page (the deck).
    const spread = document.createElement('div');
    spread.id = 'spread';
    const left = document.createElement('div');
    left.className = 'leaf left';
    const leftIn = document.createElement('div');
    leftIn.className = 'leaf-in';
    const title = screens[0].cloneNode(true);
    title.classList.add('active');
    title.removeAttribute('data-part');
    leftIn.appendChild(title);
    left.appendChild(leftIn);
    const right = document.createElement('div');
    right.className = 'leaf right';
    frame.insertBefore(spread, deck);
    right.appendChild(deck);
    spread.append(left, right);

    // Pause button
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
      if (paused) clearTimeout(timer);
      else schedule();
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); btn.blur(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); toggle(); }
    });

    // Each screen pans in from its own direction: sideways, up or down, or corner to corner.
    const PANS = [[-3, 2], [3.5, 0], [0, 3.5], [3, -3], [-3.5, 0], [0, -3.5], [-3, -3], [3, 3]];
    const panIn = (s, k) => {
      const [px, py] = PANS[k % PANS.length];
      s.style.setProperty('--px', px + '%');
      s.style.setProperty('--py', py + '%');
      s.classList.remove('pan');
      void s.offsetWidth; // restart the animation
      s.classList.add('pan');
    };
    const camera = (toRight) => spread.classList.toggle('right', toRight);

    const nextPlayable = () => {
      let n = i;
      do { n = (n + 1) % N; } while (!playable(n) && n !== i);
      return n;
    };
    const turnTo = (n) => {
      const old = screens[i];
      old.classList.add('turning');
      setTimeout(() => old.classList.remove('turning'), TURN * 1000 + 100);
      go(n, 0);
      panIn(screens[i], i);
    };
    const later = (secs, fn) => { clearTimeout(timer); timer = setTimeout(fn, secs * 1000); };

    const tick = () => {
      if (onTitle) {
        // Pan across to the right page, then start its screen.
        onTitle = false;
        camera(true);
        later(CAM, () => { panIn(screens[i], i); schedule(); });
        return;
      }
      if (st < steps[i].length) { go(i, st + 1); schedule(); return; }
      const n = nextPlayable();
      if (n <= i) {
        // End of the loop: pan back to the title page, then reset the right page.
        onTitle = true;
        camera(false);
        later(CAM, () => { go(first, 0); panIn(title, 0); schedule(); });
        return;
      }
      turnTo(n);
      schedule();
    };
    function schedule() {
      clearTimeout(timer);
      if (paused) return;
      let secs;
      if (onTitle) secs = PAN + HOLD;
      else {
        const len = steps[i].length;
        if (st < len) secs = st === 0 ? PAN : STEP;
        else secs = len === 0 ? PAN + HOLD : HOLD;
      }
      timer = setTimeout(tick, secs * 1000);
    }
    ['keydown', 'click', 'touchend'].forEach((t) => document.addEventListener(t, () => setTimeout(schedule, 0)));

    // Show the pointer only while the mouse moves, so the button can be clicked.
    let idle = null;
    document.addEventListener('mousemove', () => {
      document.body.classList.add('pointer');
      clearTimeout(idle);
      idle = setTimeout(() => document.body.classList.remove('pointer'), 2500);
    });

    label();
    // Start on the title page, unless the address names a later screen (for example #8).
    spread.style.transition = 'none';
    if (i > 0 && playable(i)) {
      onTitle = false;
      camera(true);
      go(i, 0);
      panIn(screens[i], i);
    } else {
      go(first, 0);
      panIn(title, 0);
    }
    void spread.offsetWidth;
    spread.style.transition = '';
    schedule();
  }
})();
