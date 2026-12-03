/* ==========================================================================
   Star Gaming Tech — motion controller (GSAP + Lenis, self-hosted)
   Loads after the vendor files in assets/js/vendor/ (all `defer`, in order):
   lenis → gsap → ScrollTrigger → SplitText → DrawSVGPlugin → motion.js

   1. Guard      prefers-reduced-motion or a missing library → exit, nothing runs.
   2. Lenis      smooth wheel scroll on gsap.ticker, synced with ScrollTrigger;
                 same-page #anchors scroll + move focus; stops while the mobile
                 drawer locks the page (html.is-locked, set by main.js).
   3. Hero       one load timeline (< 1.1s): masked SplitText lines on the H1,
                 then label, lead, CTAs / facts and the hero visual.
   4. Reveals    ScrollTrigger.batch on hairline rows, comparison rows and
                 feature blocks (start 'top 85%', once).
   5. Count-up   [data-count] numbers count up when they enter.
   6. DrawSVG    orbit rings, constellation lines and stack glyphs draw in.

   Fail-safe: nothing is hidden in CSS. Only content still below the trigger
   line at start-up is hidden, by JS, and any error restores everything.
   ========================================================================== */
(() => {
  'use strict';

  /* ---- 1. Guard ----------------------------------------------------------- */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, Lenis } = window;
  if (!gsap || !ScrollTrigger) return;

  const plugins = [ScrollTrigger, SplitText, DrawSVGPlugin].filter(Boolean);
  gsap.registerPlugin(...plugins);
  gsap.defaults({ ease: 'power3.out' });
  gsap.config({ nullTargetWarn: false });          // shared selectors match nothing on some pages

  const root = document.documentElement;
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const TRIGGER_LINE = 0.85;                       // matches start: 'top 85%'
  const belowLine = (el) => el.getBoundingClientRect().top > window.innerHeight * TRIGGER_LINE;

  // Everything JS hides or rewrites is recorded so a failure can put it back.
  const touched = new Set();
  const restoreText = new Map();
  const restoreAll = () => {
    ScrollTrigger.getAll().forEach((t) => t.kill());
    touched.forEach((el) => gsap.set(el, { clearProps: 'opacity,visibility,transform,strokeDasharray,strokeDashoffset' }));
    restoreText.forEach((text, el) => { el.textContent = text; });
  };

  const SGT = (window.SGT = window.SGT || {});

  // Start once every deferred script has run (page scripts set up their tabs
  // and panels first), which is still before DOMContentLoaded paints.
  const start = () => { try {
    /* ---- 2. Lenis -------------------------------------------------------- */
    let lenis = null;
    if (Lenis) {
      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        allowNestedScroll: true,                   // drawer body, TOC, horizontal rails scroll natively
        autoRaf: false,
      });
      SGT.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);

      // Mobile drawer: main.js locks the page with html.is-locked.
      const syncLock = () => (root.classList.contains('is-locked') ? lenis.stop() : lenis.start());
      new MutationObserver(syncLock).observe(root, { attributes: true, attributeFilter: ['class'] });
      syncLock();

      // Same-page anchors (skip link, legal TOC, "Menu" fallback, #tokens CTAs).
      // Runs on document in the bubble phase, so tabs and other widgets that
      // call preventDefault() on their own links are left alone.
      // Lenis subtracts the root scroll-padding-top and the target's
      // scroll-margin-top itself (same landing spot as a native jump).
      document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest('a[href*="#"]');
        if (!a || a.target === '_blank') return;
        const url = new URL(a.href, location.href);
        if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1, easing: (t) => 1 - Math.pow(1 - t, 4) });
        if (location.hash !== url.hash) history.pushState(null, '', url.hash);
        if (!target.matches('a[href], button, input, select, textarea, summary, [tabindex]')) {
          target.setAttribute('tabindex', '-1');
          target.setAttribute('data-anchor-target', '');      // base.css: no focus ring on a landmark
        }
        target.focus({ preventScroll: true });
      });
    }

    /* ---- 3. Hero ----------------------------------------------------------- */
    const h1 = document.querySelector('main h1');
    const hero = h1?.closest('main > section') || null;
    const heroTl = gsap.timeline();

    const outermost = (els) => [...new Set(els)].filter((el, _, all) => !all.some((o) => o !== el && o.contains(el)));

    if (hero) {
      const pre = outermost($$('.breadcrumb, .section-index, .eyebrow', hero));
      const lead = outermost($$('.lead, [class*="__lead"]', hero)).filter((el) => el !== h1);
      const rest = outermost($$('[class*="__ctas"], .facts, .tally, .spec, .lg-meta, .lg-docs, .nf__path, .nf__routes > li', hero));
      const visual = outermost($$('figure, .orrery', hero));
      // Home: the console mock rises out of the hero horizon on large screens.
      const consoleMock = document.querySelector('.console .dash-mock');
      if (hero.classList.contains('hero') && consoleMock && !belowLine(consoleMock)) visual.push(consoleMock);
      [...pre, ...lead, ...rest, ...visual].forEach((el) => touched.add(el));

      const lift = { y: 16, autoAlpha: 0, duration: 0.5 };
      heroTl
        .from(pre, { ...lift, y: 10, duration: 0.45, stagger: { amount: 0.1 } }, 0)
        .from(lead, { ...lift }, 0.3)
        .from(rest, { ...lift, stagger: { amount: 0.15 } }, 0.4)
        .from(visual, { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.35);

      // Masked line reveal. Split with the real font: if it is still loading,
      // hold the H1 (JS-only, max 400ms) so lines aren't measured on a fallback.
      const splitH1 = () => {
        if (!SplitText) { gsap.from(h1, { y: 20, autoAlpha: 0, duration: 0.6 }); return; }
        const split = SplitText.create(h1, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
        gsap.set(h1, { autoAlpha: 1 });
        const lines = {
          yPercent: 105,
          duration: 0.7,
          stagger: { amount: Math.min(0.2, 0.08 * (split.lines.length - 1)) },   // 0.08 each, capped
          onComplete: () => split.revert(),          // back to plain text: reflows cleanly on resize
        };
        // Split late (fonts were loading): play on its own rather than joining
        // the timeline mid-flight, which would skip the start of the reveal.
        if (heroTl.time() > 0.05) gsap.from(split.lines, lines);
        else heroTl.from(split.lines, lines, 0.05);
      };
      touched.add(h1);
      if (document.fonts && document.fonts.status !== 'loaded') {
        gsap.set(h1, { autoAlpha: 0 });
        Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]).then(() => {
          try { splitH1(); } catch (err) { gsap.set(h1, { clearProps: 'opacity,visibility' }); }
        });
      } else {
        splitH1();
      }
    }

    /* ---- 6. DrawSVG (declared before reveals so hero SVGs join heroTl) --- */
    const DRAW = [
      '.orbit__arc', '.orbit__core-ring',                     // Home orbit explorer
      '.orb__ring', '.orr-halo', '.orr-tick',                 // White Label orrery
      '.nf-ring', '.nf-lead', '.nf__svg line:not([class])',   // 404 constellation
      '.pl-glyph',                                            // Home + Platform layer stack
    ].join(',');

    if (DrawSVGPlugin) {
      const uniform = (el) => {
        const m = el.getScreenCTM?.();
        if (!m) return false;
        return Math.abs(Math.hypot(m.a, m.b) - Math.hypot(m.c, m.d)) < 0.01;
      };
      // Dashed strokes keep their pattern (DrawSVG would replace it). Paths with
      // non-scaling strokes need a uniformly scaled SVG to be measured, so the
      // 3D-tilted stack planes draw their rects and circles but not their paths.
      const drawable = (el) => getComputedStyle(el).strokeDasharray === 'none'
        && !(el.tagName.toLowerCase() === 'path' && !uniform(el))
        && el.closest('svg')?.getBoundingClientRect().width > 0;

      const groups = new Map();
      $$(DRAW).filter(drawable).forEach((el) => {
        const svg = el.closest('svg');
        if (!groups.has(svg)) groups.set(svg, []);
        groups.get(svg).push(el);
      });

      groups.forEach((els, svg) => {
        els.forEach((el) => touched.add(el));
        const clear = () => gsap.set(els, { clearProps: 'strokeDasharray,strokeDashoffset' });  // non-scaling dashes go stale on resize
        if (hero && hero.contains(svg)) {
          heroTl.from(els, { drawSVG: '0%', duration: 0.7, ease: 'power2.inOut', stagger: { amount: 0.1 }, onComplete: clear }, 0.3);
          return;
        }
        const later = belowLine(svg);                          // in view already: draw now
        const tl = gsap.timeline({ paused: later, onComplete: clear });
        tl.from(els, { drawSVG: '0%', duration: 0.9, ease: 'power2.inOut', stagger: { amount: Math.min(0.6, els.length * 0.03) } });
        if (later) {
          ScrollTrigger.create({ trigger: svg, start: 'top 85%', once: true, onEnter: () => tl.play(), onLeave: () => tl.play() });
        }
      });
    }

    // Keep the whole hero sequence under 1.1s even with many items.
    if (heroTl.duration() > 1.1) heroTl.timeScale(heroTl.duration() / 1.1);

    /* ---- 4. Section reveals ------------------------------------------------ */
    const REVEAL = [
      '.section-head',                                         // section headers
      '.wl-index__row', '.stat', '.val', '.ab-reg__row',       // hairline grid rows / cells
      '.layer-card', '.pf-layer', '.wl-profile', '.wl-manifest__group',
      '.cmp tbody tr', '.resp tbody tr', '.cap tbody tr', '.pillars tbody tr', '.lg-table tbody tr',  // comparison rows
      '.lf__block', '.faq > details', '.phase',                // feature blocks
      '.cta-band__copy', '.cta-band__ctas', '.cta-band__aside',
    ].join(',');

    // An item inside a scrolling wrapper (overflow-x: auto tables, rails) would
    // overflow it while offset by y: 20, add a scrollbar and reflow the table.
    // Reveal the wrapper as one block instead.
    const scroller = (el) => {
      for (let p = el.parentElement; p && p !== document.body && p.tagName !== 'SECTION'; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (/auto|scroll/.test(cs.overflowX + cs.overflowY)) return p;
      }
      return el;
    };
    const revealItems = outermost($$(REVEAL).filter((el) =>
      !(hero && hero.contains(el)) && !el.closest('[data-header], #drawer, footer, .pv-list')).map(scroller))
      .filter(belowLine);                                      // above the line at start-up: leave as is

    if (revealItems.length) {
      revealItems.forEach((el) => touched.add(el));
      gsap.set(revealItems, { autoAlpha: 0, y: 20 });
      const show = (batch) => gsap.to(batch, {
        autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.06, overwrite: true,
        onComplete: () => gsap.set(batch, { clearProps: 'opacity,visibility,transform' }),
      });
      // onLeave covers a jump past the whole item (restored scroll, anchor jump).
      ScrollTrigger.batch(revealItems, { start: 'top 85%', once: true, onEnter: show, onLeave: show });
    }

    /* ---- 5. Count-up ------------------------------------------------------- */
    // <span data-count="12000" data-from="0" data-decimals="0">12,000</span>
    // The HTML holds the final value (no JS, reduced motion, crawlers).
    $$('[data-count]').forEach((el) => {
      const to = parseFloat(el.dataset.count);
      if (!Number.isFinite(to)) return;
      const from = parseFloat(el.dataset.from || '0');
      const dec = Number(el.dataset.decimals || 0);
      const fmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      const final = el.textContent;
      const counter = { v: from };
      restoreText.set(el, final);
      el.style.minWidth = `${final.length}ch`;              // tabular figures: no width jitter
      el.textContent = fmt.format(from);
      const run = () => gsap.to(counter, {
        v: to, duration: 1.4, ease: 'power4.out',
        onUpdate: () => { el.textContent = fmt.format(counter.v); },
        onComplete: () => { el.textContent = final; el.style.minWidth = ''; restoreText.delete(el); },
      });
      if (belowLine(el)) ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: run, onLeave: run });
      else run();
    });

    /* ---- Housekeeping ------------------------------------------------------ */
    // Late layout changes (fonts, images, the Games list fetch) move triggers.
    let refreshTimer;
    const refresh = () => { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 200); };
    if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(document.body);
    document.fonts?.ready.then(refresh);

    root.classList.add('has-motion');
  } catch (err) {
    restoreAll();
    SGT.lenis?.destroy();
    delete SGT.lenis;
    console.warn('[motion] disabled after an error; content restored.', err);
  } };

  if (document.readyState === 'loading' || document.readyState === 'interactive') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
