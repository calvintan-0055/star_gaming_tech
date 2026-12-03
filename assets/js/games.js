/* ==========================================================================
   Star Gaming Tech — Games: provider index
   Loads assets/data/providers.json, then filters client-side:
   - Category chips (single select, aria-pressed), counts from the data
   - Instant search over name, code, categories and note ("/" focuses it,
     Escape clears it)
   - Sort: most games / A–Z
   - State mirrors to the URL (?cat=slots&q=dragon&sort=az) for shareable views
   ========================================================================== */
(() => {
  'use strict';

  const root = document.querySelector('[data-providers]');
  if (!root) return;

  const list = root.querySelector('[data-pv-list]');
  const chipsEl = root.querySelector('[data-pv-chips]');
  const search = root.querySelector('[data-pv-search]');
  const sortEl = root.querySelector('[data-pv-sort]');
  const countEl = root.querySelector('[data-pv-count]');
  const resetEls = [...root.querySelectorAll('[data-pv-reset]')];
  const empty = root.querySelector('[data-pv-empty]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const int = new Intl.NumberFormat('en-US');

  let providers = [];
  let labels = {};
  const state = { cat: 'all', q: '', sort: 'games' };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  // Wrap the first match of q in <mark>, escaping everything else
  const hl = (text, q) => {
    if (!q) return esc(text);
    const i = norm(text).indexOf(q);
    if (i === -1) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  };

  /* ---- URL state -------------------------------------------------------- */
  const readURL = () => {
    const p = new URLSearchParams(location.search);
    if (p.get('cat') && (p.get('cat') === 'all' || labels[p.get('cat')])) state.cat = p.get('cat');
    if (p.get('q')) state.q = p.get('q').slice(0, 60);
    if (['games', 'az'].includes(p.get('sort'))) state.sort = p.get('sort');
  };
  const writeURL = () => {
    const p = new URLSearchParams();
    if (state.cat !== 'all') p.set('cat', state.cat);
    if (state.q) p.set('q', state.q);
    if (state.sort !== 'games') p.set('sort', state.sort);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  };

  /* ---- Render ----------------------------------------------------------- */
  const matches = (p, q) => !q || norm([p.name, p.code, p.note, ...p.categories.map((c) => labels[c])].join(' ')).includes(q);

  const renderChips = () => {
    const q = norm(state.q.trim());
    const pool = providers.filter((p) => matches(p, q));
    const count = (id) => (id === 'all' ? pool.length : pool.filter((p) => p.categories.includes(id)).length);
    const ids = ['all', ...Object.keys(labels)];
    chipsEl.innerHTML = ids.map((id) => `
      <li><button class="chip" type="button" data-cat="${id}" aria-pressed="${id === state.cat}">
        ${id === 'all' ? 'All' : esc(labels[id])}<span class="chip__n">${count(id)}</span>
      </button></li>`).join('');
  };

  const row = (p, q) => `
    <li class="pv-row${reduce.matches ? '' : ' is-in'}">
      <span class="pv-code">${hl(p.code, q)}</span>
      <div class="pv-main">
        <h3 class="pv-name">${hl(p.name, q)}</h3>
        <p class="pv-note">${esc(p.note)}</p>
        ${p.tags.length ? `<ul class="pv-tags" aria-label="Tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      </div>
      <ul class="pv-cats" aria-label="Categories">${p.categories.map((c) => `<li>${esc(labels[c])}</li>`).join('')}</ul>
      <span class="pv-games"><span class="visually-hidden">Games: </span>${int.format(p.games)}</span>
    </li>`;

  const render = () => {
    const q = norm(state.q.trim());
    const rows = providers
      .filter((p) => (state.cat === 'all' || p.categories.includes(state.cat)) && matches(p, q))
      .sort((a, b) => (
        state.sort === 'az' ? a.name.localeCompare(b.name) : b.games - a.games
      ));

    list.innerHTML = rows.map((p) => row(p, q)).join('');
    empty.hidden = rows.length > 0;
    list.hidden = rows.length === 0;

    const games = rows.reduce((n, p) => n + p.games, 0);
    countEl.innerHTML = `Showing <b>${rows.length}</b> of ${providers.length} providers · <b>${int.format(games)}</b> games`;
    const filtered = state.cat !== 'all' || state.q;
    resetEls.forEach((el) => { if (el.closest('[data-pv-empty]')) return; el.hidden = !filtered; });

    renderChips();
    writeURL();
  };

  /* ---- Events ----------------------------------------------------------- */
  chipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.cat = btn.dataset.cat;
    render();
    chipsEl.querySelector(`[data-cat="${state.cat}"]`)?.focus();
  });

  let t;
  search.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => { state.q = search.value; render(); }, 80);
  });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && search.value) { e.preventDefault(); search.value = ''; state.q = ''; render(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    search.focus();
  });

  sortEl.addEventListener('change', () => { state.sort = sortEl.value; render(); });

  resetEls.forEach((el) => el.addEventListener('click', () => {
    state.cat = 'all';
    state.q = '';
    search.value = '';
    render();
    search.focus();
  }));

  /* ---- Load ------------------------------------------------------------- */
  fetch(root.dataset.src)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      providers = data.providers;
      labels = Object.fromEntries(data.meta.categories.map((c) => [c.id, c.label]));
      readURL();
      search.value = state.q;
      sortEl.value = state.sort;
      root.classList.add('is-ready');
      render();
    })
    .catch(() => {
      countEl.textContent = 'The provider list could not be loaded.';
      empty.hidden = false;
      empty.querySelector('h3').textContent = 'Provider list unavailable';
      empty.querySelector('p').textContent = 'Refresh the page, or ask us on Telegram for the full provider list and game counts.';
    });
})();
