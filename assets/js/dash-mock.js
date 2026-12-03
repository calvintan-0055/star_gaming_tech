/* ==========================================================================
   Star Gaming Tech — dash-mock (Home hero)
   A back-office preview driven by demo data. Ticks once a second while it is
   on screen and the tab is visible; static under prefers-reduced-motion.
   The HTML ships with a complete snapshot, so it reads fine without JS.
   ========================================================================== */
(() => {
  'use strict';

  const el = document.querySelector('[data-dash-mock]');
  if (!el) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => el.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const int = new Intl.NumberFormat('en-US');
  const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---- State ------------------------------------------------------------ */
  const GGR_BASE = 178600;
  const state = { ggr: 184230, players: 12480, dep: 38, p95: 42 };
  const series = [];
  const SERIES_LEN = 60;
  const Y_MIN = 200;
  const Y_MAX = 700;

  const nodes = [
    { id: 'SG-1', ms: 12, base: 12, load: 6 },
    { id: 'HK-2', ms: 18, base: 18, load: 5 },
    { id: 'TYO-1', ms: 34, base: 34, load: 4 },
    { id: 'FRA-1', ms: 148, base: 148, load: 2 },
  ];

  /* ---- KPIs ------------------------------------------------------------- */
  const setText = (node, text) => {
    if (!node || node.textContent === text) return;
    node.textContent = text;
    if (!reduce) {
      node.classList.remove('is-tick');
      void node.offsetWidth;
      node.classList.add('is-tick');
    }
  };

  const fmtK = (n) => `$${(n / 1000).toFixed(1)}k`;

  const renderKpis = () => {
    const pct = ((state.ggr - GGR_BASE) / GGR_BASE) * 100;
    setText($('[data-kpi="ggr"]'), fmtK(state.ggr));
    setText($('[data-kpi="ggr-delta"]'), `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`);
    setText($('[data-kpi="players"]'), int.format(state.players));
    setText($('[data-kpi="dep"]'), String(state.dep));
    setText($('[data-kpi="p95"]'), `${state.p95}ms`);
  };

  const stepKpis = () => {
    state.ggr += Math.round(rand(60, 900));
    state.players = clamp(state.players + Math.round(rand(-30, 42)), 11800, 13600);
    state.dep = Math.round(clamp(state.dep + rand(-4, 4), 18, 64));
    state.p95 = Math.round(clamp(state.p95 + rand(-3, 3) + (42 - state.p95) * 0.15, 28, 70));
  };

  /* ---- Chart (bets / sec, last 60s) ------------------------------------- */
  const line = $('[data-chart-line]');
  const ref = $('[data-chart-ref]');
  const now = $('[data-chart-now]');

  const nextPoint = (prev) => clamp(prev + rand(-38, 38) + (440 - prev) * 0.08, Y_MIN + 30, Y_MAX - 30);
  const y = (v) => (100 - ((v - Y_MIN) / (Y_MAX - Y_MIN)) * 100).toFixed(2);

  const renderChart = () => {
    const pts = series.map((v, i) => `${((i / (SERIES_LEN - 1)) * 300).toFixed(1)},${y(v)}`).join(' ');
    line?.setAttribute('points', pts);
    const last = series[series.length - 1];
    ref?.setAttribute('y1', y(last));
    ref?.setAttribute('y2', y(last));
    setText(now, `${Math.round(last)} bets/s`);
  };

  let v = 430;
  for (let i = 0; i < SERIES_LEN; i++) { v = nextPoint(v); series.push(v); }

  /* ---- Nodes ------------------------------------------------------------ */
  const nodeEls = [...el.querySelectorAll('[data-node]')];
  const renderNodes = () => {
    nodes.forEach((n, i) => {
      const node = nodeEls[i];
      if (!node) return;
      setText(node.querySelector('[data-node-ms]'), `${n.ms}ms`);
      node.querySelectorAll('.dm-load i').forEach((seg, k) => seg.classList.toggle('on', k < n.load));
    });
  };
  const stepNodes = () => {
    nodes.forEach((n) => {
      const spread = Math.max(2, n.base * 0.08);
      n.ms = Math.round(clamp(n.ms + rand(-spread, spread) + (n.base - n.ms) * 0.3, n.base * 0.8, n.base * 1.3));
      n.load = Math.round(clamp(n.load + rand(-1.2, 1.2), 1, 9));
    });
  };

  /* ---- Event log -------------------------------------------------------- */
  const list = $('[data-log]');
  const counter = $('[data-log-count]');
  let events = 18240;

  const METHODS = ['USDT-TRC20', 'GCash', 'PromptPay', 'DuitNow', 'Bank transfer', 'Card'];
  const GAMES = ['slots', 'live', 'sports', 'fishing', 'lottery', 'esports', 'cards'];
  const ENDPOINTS = ['/v2/games/launch', '/v2/wallet/debit', '/v2/wallet/credit', '/v2/session/open'];

  const makeEvent = () => {
    const r = Math.random();
    if (r < 0.3) return ['BET', 'OK', `${pick(GAMES)}/round`, `-${money.format(rand(1, 250))}`];
    if (r < 0.5) return ['DEP', 'OK', pick(METHODS), `+${money.format(rand(20, 2500))}`];
    if (r < 0.62) return ['WDR', Math.random() < 0.6 ? 'PEND' : 'OK', pick(METHODS), `-${money.format(rand(50, 4000))}`];
    if (r < 0.84) return ['API', '200', pick(ENDPOINTS), `${Math.round(rand(18, 64))}ms`];
    if (r < 0.95) return ['AGT', 'OK', `L${1 + Math.floor(rand(0, 3))} commission`, `+${money.format(rand(10, 600))}`];
    return ['RSK', 'FLAG', 'velocity check', 'review'];
  };

  const statusClass = (s) => (s === 'PEND' ? 'dm-s--warn' : s === 'FLAG' ? 'dm-s--err' : 'dm-s--ok');
  const clock = () => new Date().toISOString().slice(11, 19);

  const pushEvent = () => {
    if (!list) return;
    const [type, status, detail, amount] = makeEvent();
    const li = document.createElement('li');
    li.className = 'dm-line-item is-new';
    [[clock(), 'dm-t'], [type, ''], [status, statusClass(status)], [detail, 'dm-d'], [amount, 'dm-a']]
      .forEach(([text, cls]) => {
        const span = document.createElement('span');
        if (cls) span.className = cls;
        span.textContent = text;
        li.append(span);
      });
    list.prepend(li);
    while (list.children.length > 6) list.lastElementChild.remove();
    events += 1;
    if (counter) counter.textContent = int.format(events);
  };

  /* ---- Clock ------------------------------------------------------------ */
  const clockEl = $('[data-clock]');
  const renderClock = () => { if (clockEl) clockEl.textContent = `${clock()} UTC`; };

  /* ---- Loop ------------------------------------------------------------- */
  renderChart();
  renderClock();

  if (reduce) return;

  let visible = false;
  let tickTimer = null;
  let logTimer = null;

  const tick = () => {
    stepKpis();
    renderKpis();
    series.push(nextPoint(series[series.length - 1]));
    series.shift();
    renderChart();
    stepNodes();
    renderNodes();
    renderClock();
  };

  const scheduleLog = () => {
    logTimer = setTimeout(() => { pushEvent(); scheduleLog(); }, rand(650, 1500));
  };

  const start = () => {
    if (tickTimer) return;
    tickTimer = setInterval(tick, 1000);
    scheduleLog();
  };
  const stop = () => {
    clearInterval(tickTimer);
    clearTimeout(logTimer);
    tickTimer = null;
  };
  const sync = () => (visible && !document.hidden ? start() : stop());

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(el);
  document.addEventListener('visibilitychange', sync);
})();
