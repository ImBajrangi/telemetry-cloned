/*
 * Words — text that arrives and leaves word by word, out of a blur, in the last section, the footer and
 * on the contact page. The motion itself is in the style sheets ([data-words] .pw).
 */
(() => {
  'use strict';

  // Every text node is split into words, and each word gets an entrance delay (--e) and an exit delay (--d).
  const split = (root, { step = 80, spread = 700, exitStep = 20, exitSpread = 160 } = {}) => {
    if (root._words) return root._words;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.data.trim()) nodes.push(node);
    const words = [];
    for (const node of nodes) {
      const frag = document.createDocumentFragment();
      // A non-breaking space stays inside its word, holding the two together.
      for (const part of node.data.split(/([^\S\u00a0]+)/)) {
        if (!part) continue;
        if (!part.trim()) { frag.append(' '); continue; }
        const word = document.createElement('span');
        word.className = 'pw';
        word.textContent = part;
        frag.append(word);
        words.push(word);
      }
      node.replaceWith(frag);
    }
    const gaps = Math.max(words.length - 1, 1);
    const enter = Math.min(step, spread / gaps), leave = Math.min(exitStep, exitSpread / gaps);
    words.forEach((el, i) => {
      el.style.setProperty('--e', `${Math.round(i * enter)}ms`);
      el.style.setProperty('--d', `${Math.round(i * leave)}ms`);
    });
    root._words = words;
    root._outMs = gaps * leave + 350;
    return words;
  };

  // One block of words: here ('in'), or leaving ('out') and then gone, ready to come in again.
  const timers = new WeakMap();
  const set = (el, on) => {
    clearTimeout(timers.get(el));
    if (on === el.classList.contains('is-in')) return;
    el.classList.toggle('is-in', on);
    el.classList.toggle('is-out', !on);
    if (!on) timers.set(el, setTimeout(() => el.classList.remove('is-out'), el._outMs));
  };

  // A section's text arriving as the section comes up (its top above `at` of the screen's height, or
  // whenever `at`, a function, says it is in) and leaving if it goes back down. Each block is
  // { el, step, spread, lead }: the time between its words and in all (ms), and how long after the
  // section's first block it starts.
  const reveal = (section, blocks, at = 0.45) => {
    blocks.forEach(({ el, step, spread, lead = 0 }) => {
      split(el, { step, spread });
      if (lead) el.style.setProperty('--lead', `${lead}ms`);
    });
    section.classList.add('is-split');
    const check = () => {
      const on = typeof at === 'function' ? at() : section.getBoundingClientRect().top < window.innerHeight * at;
      blocks.forEach(({ el }) => set(el, on));
    };
    window.addEventListener('scroll', check, { passive: true });
    check();
  };

  window.TelemyrWords = { split, reveal };
})();
