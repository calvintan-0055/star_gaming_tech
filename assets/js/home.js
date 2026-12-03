/* ==========================================================================
   Star Gaming Tech — Home
   1. Orbit explorer (04): models orbit the platform core on tilted ellipses.
      Nodes swap between a back and a front layer as they pass the core, so
      the orrery reads in 3D. Model tabs follow the WAI-ARIA APG tabs pattern
      (automatic activation); clicking a node selects its tab.
      Runs only while on screen; paused on hover/focus; static under
      prefers-reduced-motion (the HTML ships with the static positions).
   2. Platform split (05): the layer row nearest the viewport centre lifts
      its plane in the sticky stack. Clicking a plane scrolls to its row.
   ========================================================================== */
(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- 1. Orbit explorer ------------------------------------------------ */
  const orbit = document.querySelector('[data-orbit]');
  if (orbit) {
    const svg = orbit.querySelector('.orbit__svg');
    const back = svg.querySelector('[data-layer="back"]');
    const front = svg.querySelector('[data-layer="front"]');
    const tabs = [...orbit.querySelectorAll('[role="tab"]')];
    const keys = tabs.map((t) => t.dataset.model);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));

    // Geometry shared with the SVG markup: centre, tilt, label flip point
    const CX = 360, CY = 270, PHI = (-14 * Math.PI) / 180, FLIP_X = 560;
    const PERIOD = { wl: 48, tk: 72, api: 104 };            // seconds per orbit
    const cosP = Math.cos(PHI), sinP = Math.sin(PHI);

    const nodes = [...svg.querySelectorAll('.orbit__node')].map((el) => ({
      el,
      key: el.dataset.model,
      rx: +el.dataset.rx,
      ry: +el.dataset.ry,
      t: (+el.dataset.t * Math.PI) / 180,
      label: el.querySelector('.orbit__label'),
    }));

    const place = (n) => {
      const x0 = n.rx * Math.cos(n.t), y0 = n.ry * Math.sin(n.t);
      const x = CX + x0 * cosP - y0 * sinP;
      const y = CY + x0 * sinP + y0 * cosP;
      n.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      const layer = Math.sin(n.t) > 0 ? front : back;
      if (n.el.parentNode !== layer) layer.appendChild(n.el);
      const flip = x > FLIP_X;
      if (flip !== n.flipped) {
        n.flipped = flip;
        n.label.setAttribute('x', flip ? '-16' : '16');
        n.label.setAttribute('text-anchor', flip ? 'end' : 'start');
      }
    };

    /* Tabs */
    let current = -1;
    const select = (index, focus = false) => {
      const i = (index + tabs.length) % tabs.length;
      if (i !== current) {
        tabs.forEach((t, k) => {
          const on = k === i;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          panels[k]?.classList.toggle('is-active', on);
        });
        nodes.forEach((n) => n.el.classList.toggle('is-active', n.key === keys[i]));
        svg.querySelectorAll('.orbit__arc').forEach((a) => a.classList.toggle('is-active', a.dataset.orbit === keys[i]));
        current = i;
      }
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        const map = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in map)) return;
        e.preventDefault();
        select(map[e.key], true);
      });
    });
    nodes.forEach((n) => n.el.addEventListener('click', () => select(keys.indexOf(n.key))));
    select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')));

    /* Motion: only while visible, not hovered/focused, motion allowed */
    let visible = false, held = false, raf = 0, last = 0;
    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      nodes.forEach((n) => {
        n.t = (n.t + (dt * 2 * Math.PI) / PERIOD[n.key]) % (2 * Math.PI);
        place(n);
      });
      raf = requestAnimationFrame(frame);
    };
    const update = () => {
      const run = visible && !held && !reduce.matches && !document.hidden;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    orbit.addEventListener('pointerenter', () => { held = true; update(); });
    orbit.addEventListener('pointerleave', () => { held = orbit.contains(document.activeElement); update(); });
    orbit.addEventListener('focusin', () => { held = true; update(); });
    orbit.addEventListener('focusout', (e) => { if (!orbit.contains(e.relatedTarget)) { held = false; update(); } });
    document.addEventListener('visibilitychange', update);
    reduce.addEventListener?.('change', update);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(svg);
    }
  }

  /* ---- 2. Platform split ------------------------------------------------- */
  const stack = document.querySelector('[data-pf-stack]');
  const rows = [...document.querySelectorAll('[data-pf-layer]')];
  if (stack && rows.length) {
    const planes = [...stack.querySelectorAll('[data-plane]')];
    const labels = [...stack.querySelectorAll('.pf-label')];
    let current = -1;

    const activate = (i) => {
      if (i === current) return;
      current = i;
      planes.forEach((p, k) => {
        p.classList.toggle('is-active', k === i);
        p.classList.toggle('is-above', k < i);
      });
      labels.forEach((l, k) => l.classList.toggle('is-active', k === i));
      rows.forEach((r, k) => r.classList.toggle('is-active', k === i));
    };

    // A thin band across the middle of the viewport decides the active row
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) activate(rows.indexOf(e.target)); });
      }, { rootMargin: '-45% 0px -50% 0px' });
      rows.forEach((r) => io.observe(r));
    }
    activate(0);

    planes.forEach((p, i) => p.addEventListener('click', () => {
      const lenis = window.SGT?.lenis;                     // motion.js smooth scroll, when running
      // Lenis subtracts scroll-padding-top itself; add it back to centre the row.
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (lenis) lenis.scrollTo(rows[i], { offset: pad - (window.innerHeight - rows[i].offsetHeight) / 2 });
      else rows[i].scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
      activate(i);
    }));
  }
})();
