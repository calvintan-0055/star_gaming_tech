/* ==========================================================================
   Star Gaming Tech — shared site behaviour (no dependencies)
   - Header turns solid on scroll
   - Mega menus: click / hover / keyboard, Escape and outside-click close
   - Mobile drawer: open/close, focus trap, scroll lock (html.is-locked;
     motion.js pauses Lenis while it is set)
   Scroll reveals, count-up stats and smooth scroll live in motion.js.
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const mq = (q) => window.matchMedia(q);
  const desktop = mq('(min-width: 900px)');
  const reduceMotion = mq('(prefers-reduced-motion: reduce)');

  const header = document.querySelector('[data-header]');

  /* ---- Header: solid on scroll ----------------------------------------- */
  if (header) {
    let ticking = false;
    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---- Mega menus ------------------------------------------------------- */
  const megaItems = [...document.querySelectorAll('[data-mega]')];
  const HOVER_OPEN_MS = 80;
  const HOVER_CLOSE_MS = 220;
  let hoverTimer;

  const isOpen = (item) => item.classList.contains('is-open');

  const setMega = (item, open, { returnFocus = false } = {}) => {
    const trigger = item.querySelector('.nav-trigger');
    item.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    if (!open && returnFocus) trigger.focus();
    header?.classList.toggle('has-open', megaItems.some(isOpen));
  };

  const closeMegas = (except) => {
    megaItems.forEach((item) => { if (item !== except && isOpen(item)) setMega(item, false); });
  };

  megaItems.forEach((item) => {
    const trigger = item.querySelector('.nav-trigger');
    const panel = item.querySelector('.mega');

    let clickPointer = '';
    trigger.addEventListener('pointerdown', (e) => { clickPointer = e.pointerType; });
    trigger.addEventListener('click', () => {
      // With a mouse on desktop, hover already opened it: a click keeps it open
      // rather than toggling it shut. Keyboard and touch still toggle.
      const viaMouse = clickPointer === 'mouse';
      clickPointer = '';
      if (viaMouse && desktop.matches && isOpen(item)) return;
      const open = !isOpen(item);
      closeMegas(item);
      setMega(item, open);
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        closeMegas(item);
        setMega(item, true);
        requestAnimationFrame(() => panel.querySelector('a[href]')?.focus());
      }
    });

    // Close when keyboard focus moves somewhere outside this menu.
    item.addEventListener('focusout', (e) => {
      if (e.relatedTarget && !item.contains(e.relatedTarget)) setMega(item, false);
    });

    // Hover intent on real mice only (touch taps go through click).
    item.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        if (!isOpen(item)) { closeMegas(item); setMega(item, true); }
      }, HOVER_OPEN_MS);
    });
    item.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => setMega(item, false), HOVER_CLOSE_MS);
    });
  });

  document.addEventListener('click', (e) => {
    megaItems.forEach((item) => { if (isOpen(item) && !item.contains(e.target)) setMega(item, false); });
  });

  /* ---- Mobile drawer ---------------------------------------------------- */
  const drawer = document.getElementById('drawer');
  const toggle = document.querySelector('[data-drawer-toggle]');
  const closeBtn = drawer?.querySelector('[data-drawer-close]');
  let hideTimer;

  const drawerOpen = () => drawer?.classList.contains('is-open');

  const focusables = () => [...drawer.querySelectorAll(
    'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )].filter((el) => (el.checkVisibility ? el.checkVisibility() : el.offsetParent !== null));

  const openDrawer = () => {
    clearTimeout(hideTimer);
    closeMegas();
    drawer.hidden = false;
    void drawer.offsetHeight;            // commit the start state so the transition runs
    drawer.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    root.classList.add('is-locked');
    closeBtn?.focus();
  };

  const closeDrawer = ({ returnFocus = true } = {}) => {
    drawer.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-locked');
    hideTimer = setTimeout(() => { drawer.hidden = true; }, reduceMotion.matches ? 0 : 320);
    if (returnFocus) toggle.focus();
  };

  if (drawer && toggle) {
    toggle.addEventListener('click', () => (drawerOpen() ? closeDrawer() : openDrawer()));
    closeBtn?.addEventListener('click', () => closeDrawer());

    // Following a link closes the drawer (matters for same-page #anchors).
    drawer.addEventListener('click', (e) => {
      if (e.target.closest('a[href]')) closeDrawer({ returnFocus: false });
    });

    // Keep Tab inside the open drawer.
    drawer.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // Rotating a tablet / resizing past 900px closes it.
    desktop.addEventListener('change', (e) => {
      if (e.matches && drawerOpen()) closeDrawer({ returnFocus: false });
    });
  }

  /* ---- Escape ----------------------------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawerOpen()) { closeDrawer(); return; }
    const open = megaItems.find(isOpen);
    if (open) setMega(open, false, { returnFocus: open.contains(document.activeElement) });
  });
})();
