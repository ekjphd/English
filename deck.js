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

  // Auto mode plays on its own and loops, for a table display. Each screen fills the screen
  // and pans slowly and slightly from left to right while it shows. Reveals come every STEP seconds after the first SHOW
  // seconds, and the screen holds HOLD seconds before fading to the next. After the last
  // screen it starts again at the title. Screens with data-auto="skip" are left out.
  // Space or the on-screen button pauses and resumes.
  if (AUTO) {
    const SHOW = 3, STEP = 3, HOLD = 4;
    document.body.classList.add('auto');
    const pages = screens.map((s, n) => n).filter((n) => screens[n].dataset.auto !== 'skip');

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

    // Page turn. The showing screen becomes a sheet of paper made of narrow strips joined
    // edge to edge, hinged at the left edge of the screen. Its outer edge lifts first, so the
    // sheet bends into a rounded curl as it turns over and away, uncovering the next screen.
    const STRIPS = 24, TURN = 2, W = 1920 / STRIPS, LEAD = 0.7;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const turner = document.createElement('div');
    turner.id = 'turner';
    document.getElementById('frame').appendChild(turner);
    const shadow = document.createElement('div');
    shadow.className = 'turn-shadow';
    turner.appendChild(shadow);
    const ease = (q) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
    const clamp = (q) => Math.max(0, Math.min(1, q));
    // Angle of the sheet at a point x (0 at the hinge, 1 at the outer edge) at progress p.
    const angle = (x, p) => -180 * ease(clamp(p * (1 + LEAD) - LEAD * (1 - x)));

    const pageTurn = (from, transform, done) => {
      turner.querySelectorAll('.strip').forEach((d) => d.remove());
      const strips = [];
      let parent = turner;
      for (let k = 0; k < STRIPS; k++) {
        const strip = document.createElement('div');
        strip.className = 'strip';
        if (k) strip.style.left = `calc(${W} * var(--u))`;
        const front = document.createElement('div');
        front.className = 'face front';
        const copy = from.cloneNode(true);
        copy.classList.add('active');
        copy.classList.remove('zoom');
        copy.style.transform = transform;
        copy.style.left = `calc(${-k * W} * var(--u))`;
        copy.setAttribute('aria-hidden', 'true');
        front.appendChild(copy);
        const back = document.createElement('div');
        back.className = 'face back';
        strip.append(front, back);
        parent.appendChild(strip);
        strips.push(strip);
        parent = strip;
      }
      const apply = (p) => {
        let prev = 0;
        strips.forEach((strip, k) => {
          const a = angle(k / STRIPS, p);
          strip.style.transform = `rotateY(${a - prev}deg)`;
          // Light falls off as the paper tips toward the viewer and over.
          const b = angle((k + 1) / STRIPS, p);
          const lit = (x) => (Math.sin((-x * Math.PI) / 180) * 0.3).toFixed(3);
          strip.style.setProperty('--s0', lit(a));
          strip.style.setProperty('--s1', lit(b));
          prev = a;
        });
        shadow.style.opacity = (Math.sin(Math.PI * p) * 0.5).toFixed(3);
      };
      apply(0);
      turner.classList.add('on');
      done();                                // show the next screen underneath
      // The timer drives the turn; animation frames only draw it, so the show never stalls.
      if (still) { turner.classList.remove('on'); return Promise.resolve(); }
      let t = 0, last = performance.now(), live = true;
      const tick = (now) => {
        if (!live) return;
        if (!paused) t += (now - last) / 1000;
        last = now;
        apply(Math.min(1, t / TURN));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      return wait(TURN).then(() => {
        live = false;
        turner.classList.remove('on');
        turner.querySelectorAll('.strip').forEach((d) => d.remove());
      });
    };

    // Show one screen: turn the page over it, restart its slow zoom, add its reveals, hold.
    const showPage = async (n, prev) => {
      const s = screens[n];
      const start = () => {
        s.classList.remove('zoom');
        void s.offsetWidth;
        s.classList.add('zoom');
        go(n, 0);
      };
      if (prev === undefined) start();
      else await pageTurn(screens[prev], getComputedStyle(screens[prev]).transform, start);
      const len = steps[n].length;
      if (!len) { await wait(SHOW + HOLD); return; }
      await wait(SHOW);
      for (let k = 1; k <= len; k++) {
        go(n, k);
        await wait(k < len ? STEP : HOLD);
      }
    };

    const run = async (j) => {
      let prev;
      for (;;) {
        for (; j < pages.length; j++) { await showPage(pages[j], prev); prev = pages[j]; }
        j = 0;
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
