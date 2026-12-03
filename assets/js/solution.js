/* ==========================================================================
   Star Gaming Tech — solution pages (White Label / Turnkey / Game API)
   1. Orrery: module tabs + clickable orbit nodes; CSS handles rotation and
      pause-on-hover/focus.
   2. Responsibility matrix: All / Operator / SGT filter.
   3. Gantt: phases are tabs; hover (mouse), click or arrow keys reveal the
      deliverables panel.
   4. Topology (Game API): wallet-call tabs set the packet direction and light
      the provider route for that call.
   Each part runs only if its markup is on the page.
   ========================================================================== */
(() => {
  'use strict';

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---- Tabs helper (WAI-ARIA APG, automatic activation) ----------------- */
  const makeTabs = (tabEls, { onSelect, hover = false } = {}) => {
    if (!tabEls.length) return null;
    const panels = tabEls.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    let current = -1;

    const select = (index, focus = false) => {
      const i = (index + tabEls.length) % tabEls.length;
      if (i !== current) {
        tabEls.forEach((t, k) => {
          const on = k === i;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          panels[k]?.classList.toggle('is-active', on);
        });
        current = i;
        onSelect?.(i);
      }
      if (focus) tabEls[i].focus();
    };

    tabEls.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        const map = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabEls.length - 1 };
        if (!(e.key in map)) return;
        e.preventDefault();
        select(map[e.key], true);
      });
      if (hover) {
        let timer;
        t.addEventListener('pointerenter', (e) => {
          if (e.pointerType !== 'mouse' || !finePointer.matches) return;
          clearTimeout(timer);
          timer = setTimeout(() => select(i), 90);
        });
        t.addEventListener('pointerleave', () => clearTimeout(timer));
      }
    });

    select(Math.max(0, tabEls.findIndex((t) => t.getAttribute('aria-selected') === 'true')));
    return { select };
  };

  /* ---- 1. Orrery -------------------------------------------------------- */
  const orrery = document.querySelector('[data-orrery]');
  if (orrery) {
    const tabEls = [...orrery.querySelectorAll('[role="tab"]')];
    const keys = tabEls.map((t) => t.dataset.module);
    const orbs = keys.map((k) => orrery.querySelector(`.orb[data-module="${k}"]`));
    const tabs = makeTabs(tabEls, {
      onSelect: (i) => orbs.forEach((o, k) => o?.classList.toggle('is-active', k === i)),
    });
    orrery.querySelectorAll('.orb__node').forEach((node) => {
      node.addEventListener('click', () => {
        const i = keys.indexOf(node.closest('.orb').dataset.module);
        if (i !== -1) tabs.select(i);
      });
    });
  }

  /* ---- 2. Responsibility matrix ----------------------------------------- */
  const table = document.querySelector('[data-resp]');
  if (table) {
    const buttons = [...document.querySelectorAll('[data-resp-filter]')];
    const rows = [...table.querySelectorAll('tbody tr')];
    const countEl = document.querySelector('[data-resp-count]');
    const matches = (row, filter) => filter === 'all' || row.dataset.owner === 'shared' || row.dataset.owner === filter;

    buttons.forEach((b) => {
      const n = rows.filter((r) => matches(r, b.dataset.respFilter)).length;
      const span = b.querySelector('span');
      if (span) span.textContent = String(n);
    });

    const apply = (filter) => {
      table.dataset.filter = filter;
      let shown = 0;
      rows.forEach((r) => {
        const show = matches(r, filter);
        r.classList.toggle('is-filtered', !show);
        if (show) shown += 1;
      });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.respFilter === filter)));
      if (countEl) countEl.textContent = `Showing ${shown} of ${rows.length} areas`;
    };

    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.respFilter)));
    apply('all');
  }

  /* ---- 3. Gantt ---------------------------------------------------------- */
  const gantt = document.querySelector('[data-gantt]');
  if (gantt) {
    const bars = [...gantt.querySelectorAll('[role="tab"]')];
    const rows = bars.map((b) => b.closest('.gantt__row'));
    makeTabs(bars, {
      hover: true,
      onSelect: (i) => rows.forEach((r, k) => r.classList.toggle('is-active', k === i)),
    });
  }

  /* ---- 4. Topology ------------------------------------------------------- */
  const topo = document.querySelector('[data-topo]');
  if (topo) {
    const tabEls = [...topo.querySelectorAll('[role="tab"]')];
    const cats = [...topo.querySelectorAll('[data-cat]')];
    makeTabs(tabEls, {
      onSelect: (i) => {
        const { dir = 'out', route = '' } = tabEls[i].dataset;
        topo.dataset.dir = dir;
        cats.forEach((c) => c.classList.toggle('is-active', c.dataset.cat === route));
      },
    });
  }
})();
