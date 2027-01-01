/* Local-only privacy/cookie preference controller (zero third-party tracking scripts). */
(() => {
  'use strict';
  const KEY = 'telemyr_clone_cookie_pref';
  let box;

  const close = () => { if (box) box.classList.remove('is-open'); };
  const save = choice => {
    try { localStorage.setItem(KEY, choice); } catch {}
    close();
  };

  const ensureStyle = () => {
    if (document.getElementById('tm-cookie-style')) return;
    if (document.querySelector('link[href*="/assets/home/home.css"]')) return;
    const st = document.createElement('style');
    st.id = 'tm-cookie-style';
    st.textContent = `
      .cookies{position:fixed;right:16px;bottom:16px;z-index:200;width:min(320px,100vw - 32px);padding:20px;border-radius:14px;background:#fff;color:#111;font:14px/1.4 "Suisse Intl",Helvetica,Arial,sans-serif;border:1px solid rgba(0,0,0,.1);box-shadow:0 16px 40px -16px rgba(10,10,10,.16);visibility:hidden;opacity:0;transition:opacity 180ms cubic-bezier(0.22,1,0.36,1),visibility 180ms}
      .cookies.is-open{visibility:visible;opacity:1}
      .cookies__title{margin:0;font-size:16px;font-weight:700;line-height:1.3}
      .cookies__text{margin:1em 0;color:#4a4a4a}
      .cookies__text a{color:#0a0a0a;text-underline-offset:3px}
      .cookies__row{display:flex;gap:8px}
      .cookies__btn{flex:1;min-height:44px;padding:10px 14px;border:0;border-radius:999px;background:#ededed;color:#111;font:inherit;font-weight:500;cursor:pointer}
      .cookies__btn:hover{background:#e2e2e2}
      .cookies__btn--yes{background:#111;color:#fff}
      .cookies__btn--yes:hover{background:#262626}
      @media(max-width:599px){.cookies{inset:auto 0 0;width:100%;border-radius:18px 18px 0 0;padding:20px 16px max(16px,env(safe-area-inset-bottom))}}
    `;
    document.head.append(st);
  };

  const ensureBox = () => {
    if (box) return box;
    ensureStyle();
    box = document.createElement('aside');
    box.className = 'cookies';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie preferences');
    box.innerHTML = `
      <p class="cookies__title">Cookies</p>
      <p class="cookies__text">This local clone sets zero analytics or advertising cookies. Your choice is saved strictly in your browser. <a href="/privacy/">Privacy policy</a></p>
      <div class="cookies__row">
        <button type="button" class="cookies__btn" data-cookie="no">No thanks</button>
        <button type="button" class="cookies__btn cookies__btn--yes" data-cookie="yes">Accept</button>
      </div>
    `;
    box.addEventListener('click', e => {
      const btn = e.target.closest('[data-cookie]');
      if (btn) save(btn.dataset.cookie);
    });
    document.body.append(box);
    return box;
  };

  document.addEventListener('click', e => {
    if (e.target.closest('[data-cookie-settings]')) {
      ensureBox().classList.add('is-open');
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && box?.classList.contains('is-open')) close();
  });
})();
