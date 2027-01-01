/*
 * Footer: from the older site (13 to 18 December 2026). As it comes up, its contents rise more
 * slowly than the page, out from behind it (closing.css). Its line arrives word by word. Its
 * links are handled in work.js.
 */
(() => {
  'use strict';

  const footer = document.querySelector('[data-footer]');
  if (!footer) return;

  /* ---------- The parallax reveal (styles.css) ---------- */

  // The scroll drives it, in the stylesheet. It plays only as the footer comes up from below:
  // already in view as the page opens, the footer is simply there.
  const settle = () => {
    footer.classList.toggle('is-still', footer.getBoundingClientRect().top + window.scrollY < window.innerHeight);
  };
  settle();
  window.addEventListener('resize', settle);
  if (window.ResizeObserver) new ResizeObserver(settle).observe(document.body);

  const top = footer.querySelector('.footer__top');
  const line = top && top.querySelector('.footer__line');
  if (line) {
    const out = () => {
      const r = footer.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.top < window.innerHeight * 0.96 && r.bottom > 0;
    };
    window.TelemyrWords.reveal(top, [...top.querySelectorAll('[data-words]')].map((el, k) => ({ el, step: 40, lead: k * 100 })), out);
    // Guarantee instant visibility when jumping directly inside overlays or via IntersectionObserver
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(() => window.dispatchEvent(new Event('scroll')), { threshold: [0, 0.15, 0.5] }).observe(footer);
    }
  }
})();
