/* ==========================================================================
   Star Gaming Tech — platform layer stack (platform/index.html)
   Tabs pattern (WAI-ARIA APG): labels are role="tab", spec panels are
   role="tabpanel". Arrow keys / Home / End move between layers.
   - Hovering a label (mouse) selects it after a short intent delay.
   - Clicking a plane selects it.
   - "Connects to" chips jump to that layer.
   - The selected layer is kept in the URL hash (#payments) for deep links.
   ========================================================================== */
(() => {
  'use strict';

  const root = document.querySelector('[data-layer-stack]');
  if (!root) return;

  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const planes = [...root.querySelectorAll('[data-plane]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const keys = tabs.map((t) => t.dataset.layer);
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  let current = -1;

  const select = (index, { focus = false, updateHash = true } = {}) => {
    const i = (index + tabs.length) % tabs.length;
    if (i !== current) {
      tabs.forEach((tab, k) => {
        const on = k === i;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[k]?.classList.toggle('is-active', on);
        planes[k]?.classList.toggle('is-active', on);
        planes[k]?.classList.toggle('is-above', k < i);
      });
      current = i;
      if (updateHash) history.replaceState(null, '', `#${keys[i]}`);
    }
    if (focus) tabs[i].focus();
  };

  /* Keyboard: roving tabindex across the tablist */
  root.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i === -1) return;
    const map = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    select(map[e.key], { focus: true });
  });

  /* Click on a label or a plane */
  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));
  planes.forEach((plane, i) => plane.addEventListener('click', () => select(i)));

  /* Hover intent on labels (mouse only) */
  let hoverTimer;
  tabs.forEach((tab, i) => {
    tab.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !finePointer.matches) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => select(i), 90);
    });
    tab.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
  });

  /* "Connects to" chips inside panels */
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-goto]');
    if (!chip) return;
    const i = keys.indexOf(chip.dataset.goto);
    if (i !== -1) select(i, { focus: true });
  });

  /* Initial layer: URL hash if it names one, else the first */
  const fromHash = keys.indexOf(location.hash.slice(1));
  select(fromHash === -1 ? 0 : fromHash, { updateHash: false });
  window.addEventListener('hashchange', () => {
    const i = keys.indexOf(location.hash.slice(1));
    if (i !== -1) select(i, { updateHash: false });
  });
})();
