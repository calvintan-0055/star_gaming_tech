/* ==========================================================================
   Star Gaming Tech — lead forms (Book a demo on demo.html,
   Send a message on contact.html)
   - Validation on blur and submit: inline messages (aria-invalid +
     aria-describedby), an error summary, focus moves to the first problem.
   - States: idle → loading (button spinner, fields locked) → success panel
     with a reference, or an error alert that keeps everything typed.
   - Endpoint comes from data-endpoint. While it is still the [[FORM_ENDPOINT]]
     placeholder (PLAN.md §7) the form runs in demo mode: it simulates a send.
     Add ?demo=error to the URL to preview the error state.
   - ?model=wl|tk|api preselects "Model of interest" (links from the picker);
     ?subject=licence|sales|... preselects "Subject" on the message form.
   - A honeypot field drops obvious bots without a CAPTCHA.
   ========================================================================== */
(() => {
  'use strict';

  const form = document.querySelector('[data-lead-form]');
  if (!form) return;

  const btn = form.querySelector('[type="submit"]');
  const btnLabel = btn.querySelector('[data-label]');
  const idleLabel = btnLabel.textContent;
  const alertBox = document.querySelector('[data-form-alert]');
  const alertList = alertBox.querySelector('ul');
  const alertTitle = alertBox.querySelector('strong');
  const alertText = alertBox.querySelector('p');
  const sent = document.querySelector('[data-form-sent]');
  const endpoint = form.dataset.endpoint || '';
  const demo = !endpoint || endpoint.includes('[[');
  const params = new URLSearchParams(location.search);

  const MESSAGES = {
    name: { valueMissing: 'Enter your name.' },
    company: { valueMissing: 'Enter your company or brand name.' },
    email: { valueMissing: 'Enter your email address.', typeMismatch: 'Enter an email like name@company.com.' },
    telegram: { patternMismatch: 'Enter a Telegram username like @yourname: 5–32 letters, numbers or underscores.' },
    country: { valueMissing: 'Choose your main target market.' },
    model: { valueMissing: 'Choose a model, or "Not sure yet".' },
    subject: { valueMissing: 'Choose a subject.' },
    message: { valueMissing: 'Write a short message.' },
    consent: { valueMissing: 'Tick the box so we can reply to you.' },
  };

  const fields = [...form.querySelectorAll('[data-validate]')];
  const $f = (n) => form.elements.namedItem(n);   // form.name is the form's own attribute

  const messageFor = (el) => {
    const v = el.validity;
    const m = MESSAGES[el.name] || {};
    for (const key of ['valueMissing', 'typeMismatch', 'patternMismatch', 'tooShort', 'tooLong']) {
      if (v[key]) return m[key] || el.validationMessage;
    }
    return '';
  };

  const show = (el) => {
    const wrap = el.closest('.field');
    const out = wrap.querySelector('.field__error span');
    const msg = el.checkValidity() ? '' : messageFor(el);
    wrap.classList.toggle('is-invalid', !!msg);
    el.setAttribute('aria-invalid', String(!!msg));
    if (out) out.textContent = msg;
    return msg;
  };

  // Validate on blur once touched; re-check live after the first error
  fields.forEach((el) => {
    el.addEventListener('blur', () => { if (el.value || el.type === 'checkbox') show(el); });
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
      if (el.closest('.field').classList.contains('is-invalid')) show(el);
    });
  });

  /* ---- Preselect selects from the URL (?model=, ?subject=) ------------- */
  ['model', 'subject'].forEach((name) => {
    const v = params.get(name);
    const el = $f(name);
    if (v && el instanceof HTMLSelectElement && el.querySelector(`option[value="${CSS.escape(v)}"]`)) el.value = v;
  });

  /* ---- States ----------------------------------------------------------- */
  const setLoading = (on) => {
    btn.classList.toggle('is-loading', on);
    btn.setAttribute('aria-disabled', String(on));
    btnLabel.textContent = on ? 'Sending…' : idleLabel;
    form.querySelectorAll('input, select, textarea').forEach((el) => { el.readOnly = on; });
    form.setAttribute('aria-busy', String(on));
  };

  const showAlert = (title, text, items = []) => {
    alertTitle.textContent = title;
    alertText.innerHTML = text;
    alertList.innerHTML = items.map(([id, msg]) => `<li><a href="#${id}">${msg}</a></li>`).join('');
    alertList.hidden = items.length === 0;
    alertBox.hidden = false;
    alertBox.focus();
  };

  const showSent = () => {
    const ref = `SGT-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    sent.querySelector('[data-ref]').textContent = ref;
    const first = ($f('name').value || '').trim().split(/\s+/)[0];
    if (first) sent.querySelector('[data-first]').textContent = `, ${first}`;
    form.hidden = true;
    alertBox.hidden = true;
    sent.hidden = false;
    sent.querySelector('h2').focus();
  };

  const send = async (data) => {
    if (demo) {
      await new Promise((r) => setTimeout(r, 1100));
      if (params.get('demo') === 'error') throw new Error('demo');
      return;
    }
    const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(String(res.status));
  };

  /* ---- Submit ----------------------------------------------------------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.classList.contains('is-loading')) return;

    const problems = fields.map((el) => [el, show(el)]).filter(([, msg]) => msg);
    if (problems.length) {
      showAlert(
        problems.length === 1 ? 'One field needs attention' : `${problems.length} fields need attention`,
        'Fix these and send again:',
        problems.map(([el, msg]) => [el.id, msg]),
      );
      return;
    }

    if ($f('website').value) { showSent(); return; }   // honeypot filled: pretend success

    setLoading(true);
    alertBox.hidden = true;
    try {
      await send(new FormData(form));
      showSent();
    } catch {
      showAlert(
        'That didn\'t go through',
        'Nothing you typed is lost. Try again, or reach us directly by <a href="mailto:info@stargamingtech.com">email</a>.',
      );
    } finally {
      setLoading(false);
    }
  });

  alertBox.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    document.getElementById(a.hash.slice(1))?.focus();
  });

  sent.querySelector('[data-again]')?.addEventListener('click', () => {
    form.reset();
    fields.forEach((el) => { el.closest('.field').classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); });
    sent.hidden = true;
    form.hidden = false;
    $f('name').focus();
  });
})();
