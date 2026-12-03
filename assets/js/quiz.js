/* ==========================================================================
   Star Gaming Tech — model picker (3 questions → recommended model)
   Reusable: drop the [data-quiz] markup on any page (Compare, Home).
     data-root=""   on root pages, "../" in /solutions/ — prefixes result links.
   Questions are plain radio groups (works with keyboard and screen readers);
   the result panel updates live once all three are answered.
   If a comparison table ([data-compare]) is on the page, the recommended
   model's column is highlighted (.is-rec on every [data-col] cell).
   Rules, not scores, so each answer path has a clear, explainable outcome.
   ========================================================================== */
(() => {
  'use strict';

  const MODELS = {
    wl:  { code: 'A · WL',  name: 'White Label', weeks: '2–4 weeks',  page: 'solutions/white-label.html', summary: 'Launch under our licence on our platform. The shortest path to a live brand.' },
    tk:  { code: 'B · TK',  name: 'Turnkey',     weeks: '6–10 weeks', page: 'solutions/turnkey.html',     summary: 'Your licence, our full platform. You own the brand, player data and payment setup.' },
    api: { code: 'C · API', name: 'Game API',    weeks: '1–3 weeks',  page: 'solutions/game-api.html',    summary: 'Plug our full game catalogue into the site you already run, through one integration.' },
  };

  /* licence: none | applying | own   site: fresh | keep | replace   time: asap | quarter | flexible */
  const decide = ({ licence, site, time }) => {
    const why = [];
    let pick;
    let alt = null;

    if (site === 'keep') {
      if (licence === 'own') {
        pick = 'api';
        why.push('You keep the site you already run and add our catalogue to it.');
        why.push('Your existing licence covers the new content.');
      } else {
        pick = 'wl';
        why.push('Game API needs your own licence; White Label lets you launch under ours today.');
        alt = { id: 'api', note: 'once your licence is in place' };
      }
    } else if (licence === 'own') {
      pick = 'tk';
      why.push('You hold a licence, so you can own the brand, player data and payment setup.');
      why.push(site === 'replace' ? 'We migrate your players and history onto our platform.' : 'You get the full platform without building one.');
      if (time === 'asap') alt = { id: 'wl', note: 'if you must be live inside a month while Turnkey is set up' };
    } else {
      pick = 'wl';
      why.push(licence === 'applying'
        ? 'You can trade under our licence while yours is approved.'
        : 'No licence of your own is needed; you operate under ours.');
      why.push(site === 'replace' ? 'We move your players across from your current platform.' : 'Brand, site, payments and games are set up for you.');
      if (licence === 'applying') alt = { id: 'tk', note: 'when your licence is granted; same platform, no rebuild' };
    }

    if (time === 'asap') why.push(pick === 'tk' ? 'Turnkey is the longer path, so plan the launch date with us early.' : `${MODELS[pick].weeks} is among the fastest launch windows we offer.`);
    else if (time === 'flexible' && pick !== 'tk') why.push('With a flexible date you can also customise more before launch.');
    else why.push(`A ${MODELS[pick].weeks} launch fits your timeline.`);

    return { pick, why, alt };
  };

  const icon = (root, id) => `<svg class="icon" aria-hidden="true"><use href="${root}assets/img/icons/sprite.svg#${id}"/></svg>`;

  document.querySelectorAll('[data-quiz]').forEach((quiz) => {
    const root = quiz.dataset.root || '';
    const form = quiz.querySelector('form');
    const panel = quiz.querySelector('[data-quiz-result]');
    const idle = panel.querySelector('[data-quiz-idle]');
    const out = panel.querySelector('[data-quiz-out]');
    const label = panel.querySelector('[data-quiz-progress]');
    const steps = [...panel.querySelectorAll('.quiz__steps i')];
    const groups = ['licence', 'site', 'time'];
    const cols = document.querySelectorAll('[data-compare] [data-col]');
    const reset = panel.querySelector('[data-quiz-reset]');

    const update = () => {
      const data = Object.fromEntries(new FormData(form));
      const answered = groups.filter((g) => data[g]).length;
      steps.forEach((s, i) => s.classList.toggle('on', i < answered));
      label.textContent = `${answered} / 3 answered`;
      if (reset) reset.hidden = answered === 0;

      const done = answered === 3;
      panel.classList.toggle('is-done', done);
      idle.hidden = done;
      out.hidden = !done;
      cols.forEach((c) => c.classList.remove('is-rec'));
      if (!done) return;

      const { pick, why, alt } = decide(data);
      const m = MODELS[pick];
      cols.forEach((c) => c.classList.toggle('is-rec', c.dataset.col === pick));
      out.innerHTML = `
        <p class="code">Recommended · ${m.code}</p>
        <h3 class="quiz__model">${m.name}</h3>
        <p class="quiz__summary">${m.summary}</p>
        <ul class="quiz__why">${why.map((w) => `<li>${icon(root, 'i-check')}<span>${w}</span></li>`).join('')}</ul>
        ${alt ? `<p class="quiz__alt">Also consider <b>${MODELS[alt.id].name}</b> ${alt.note}.</p>` : ''}
        <div class="quiz__actions">
          <a class="btn btn--primary" href="${root}contact.html?model=${pick}">Book a ${m.name} demo ${icon(root, 'i-arrow-right')}</a>
          <a class="btn btn--secondary" href="${root}${m.page}">Explore ${m.name}</a>
        </div>`;
    };

    form.addEventListener('change', update);
    reset?.addEventListener('click', () => {
      form.reset();
      update();
      form.querySelector('input')?.focus();
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
  });
})();
