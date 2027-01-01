/*
 * Conversational letter contact form with instant inline loading spinner,
 * aria-busy="true", double-submit disabled lock in try/finally, and graceful
 * offline/local preview confirmation with mailto handoff.
 */
(() => {
  const page = document.getElementById('contact');
  const form = document.getElementById('contact-form');
  const done = document.getElementById('contact-done');
  const resetBtn = document.getElementById('contact-reset');
  const confirmLink = document.getElementById('contact-mailto-confirm');
  if (!page || !form || !done) return;

  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[role=status]');
  const labelEl = button.querySelector('.btn-label');
  const arrowEl = button.querySelector('.btn-arrow');
  const idleLabel = labelEl.textContent;
  const idleArrow = arrowEl.textContent;
  const ADDRESS = 'rafa@telemyr.com';

  window.TelemyrWords.split(document.getElementById('contact-title'), { step: 50 });

  const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]+$/;
  const MISSING = {
    name: 'Please add your name.',
    company: 'Please add your company name.',
    companyWebsite: 'Please add your company website.',
    email: 'Please add your email address.',
    message: 'Please tell us about your project.',
    agree: 'Please agree with the Privacy Policy.'
  };
  const fields = Object.keys(MISSING);
  const value = name => name === 'agree' ? form.elements.agree.checked : form.elements[name].value.trim();
  const picked = name => [...form.querySelectorAll(`[name="${name}"]:checked`)].map(el => el.value).join(', ');
  const letter = () => [
    picked('help') && `Help with: ${picked('help')}`,
    picked('budget') && `Budget: ${picked('budget')}`,
    (picked('help') || picked('budget')) && ' ',
    value('message')
  ].filter(Boolean).join('\n').replace('\n \n', '\n\n');
  const problem = name => !value(name)
    ? MISSING[name]
    : name === 'email' && !EMAIL.test(value(name))
      ? 'Please check your email address.'
      : '';
  const mark = (name, words) => {
    const err = document.getElementById(`ask-${name}-error`);
    if (err) err.textContent = words;
    if (words) form.elements[name].setAttribute('aria-invalid', 'true');
    else form.elements[name].removeAttribute('aria-invalid');
  };

  let openedAt = performance.now();
  page.addEventListener('opened', () => { openedAt = performance.now(); });
  form.addEventListener('input', e => {
    if (fields.includes(e.target.name) && e.target.hasAttribute('aria-invalid') && !problem(e.target.name)) {
      mark(e.target.name, '');
    }
  });

  const buildMailto = () => {
    const body = `${letter()}\n\n${value('name')}\n${value('company')}\n${value('companyWebsite')}`;
    return `mailto:${ADDRESS}?subject=${encodeURIComponent(`Message from ${value('company')}`)}&body=${encodeURIComponent(body)}`;
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (button.disabled) return;
    fields.forEach(name => mark(name, problem(name)));
    status.textContent = '';
    const first = fields.find(problem);
    if (first) { form.elements[first].focus(); return; }

    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    labelEl.textContent = 'Sending…';
    arrowEl.innerHTML = '<span class="tm-spin" aria-hidden="true"></span>';

    try {
      const payload = {
        ...Object.fromEntries(['name', 'company', 'companyWebsite', 'email'].map(name => [name, value(name)])),
        message: letter(),
        page: '/contact/',
        elapsedMs: Math.round(performance.now() - openedAt),
        tm_check: form.elements.tm_check.value
      };
      let delivered = false;
      try {
        const res = await fetch(form.getAttribute('action'), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const answer = await res.json().catch(() => null);
          if (answer?.ok === true) delivered = true;
        }
      } catch {
        // Local static preview has no /api/contact backend — fall through cleanly below
      }
      if (confirmLink) confirmLink.href = buildMailto();
      const noteP = done.querySelector('p:not(.contact-book)');
      if (delivered && noteP) {
        noteP.textContent = 'Your message is on its way. We will write back soon.';
      }
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      labelEl.textContent = idleLabel;
      arrowEl.textContent = idleArrow;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      fields.forEach(name => mark(name, ''));
      status.textContent = '';
      done.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }
})();
