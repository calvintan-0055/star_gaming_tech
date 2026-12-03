/* ==========================================================================
   Star Gaming Tech — explorer (About)
   1. [data-tabs]: WAI-ARIA APG tabs, automatic activation. Arrow keys (both
      axes), Home and End. Sets --p (0…1) on the container so CSS can draw
      progress along a track.
   Without JS every panel is shown (see pages.css), so nothing is hidden.
   ========================================================================== */
(() => {
  'use strict';

  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    if (!tabs.length) return;
    const list = tabs[0].closest('[role="tablist"]');
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));

    const select = (index, focus = false) => {
      const i = (index + tabs.length) % tabs.length;
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[k]?.classList.toggle('is-active', on);
      });
      root.style.setProperty('--p', tabs.length > 1 ? String(i / (tabs.length - 1)) : '0');
      if (focus) tabs[i].focus();
    };

    list.addEventListener('click', (e) => {
      const t = e.target.closest('[role="tab"]');
      if (t) select(tabs.indexOf(t));
    });

    list.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      let next = null;
      if (step) next = i + step;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      select(next, true);
    });

    select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')));
  });
})();
