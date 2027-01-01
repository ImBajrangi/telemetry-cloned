/*
 * Join — the page's last section. A small dark scene sits between two words, Let’s and talk,
 * and as the page scrolls it grows until it fills the screen (inside the page's margins, with
 * the site's rounded corners), pushing the words apart. When it lands, the headline comes in
 * over it and its note and button follow. The stage stays pinned while it does, and the words
 * arrive word by word, out of a blur, as the rest of the site's text does. scene.js draws the scene; it
 * reads how far this has grown from the section's joinGrow.
 *
 * Rebuilt in plain DOM from the Annnimate "Word split expand" component (React + GSAP), with
 * its settings and eases kept.
 */
(() => {
  'use strict';

  const container = document.querySelector('[data-join]');
  if (!container) return;
  const stage = container.querySelector('.join__stage');
  const frame = container.querySelector('.join__frame');
  const media = container.querySelector('.join__media');
  const landing = container.querySelector('.join__landing');
  const title = container.querySelector('.join__words');
  const words = [...container.querySelectorAll('.join__word')];
  const lines = [...container.querySelectorAll('.join__line')].flatMap((el) => window.TelemyrWords.split(el));   // word by word
  const fades = [...container.querySelectorAll('.join__fade')];
  if (!stage || !frame || !media || !landing || words.length < 2) return;

  /* ---------- Settings (from the original component) ---------- */

  const START_SIZE = 0.36;      // how tall the photo starts, × the screen's height
  const START_ASPECT = 0.8;     // it starts as a 4:5 portrait
  const START_BASE_W = 1.8;     // phones take the start size from their width instead
  const VERTICAL_BELOW = 768;   // narrower (or portrait) screens put the words above and below
  const WORD_GAP = 40;          // px between each word and the photo's edge
  const SCROLL_LENGTH = 2.5;    // screens of scroll the photo takes to land
  const HOLD_LEN = 0.6;         // screens it then holds, landed
  const LAND_AT = 0.995;        // how far grown counts as landed
  const SCRUB = 0.12;           // s the photo takes to catch up with the scroll (GSAP's scrub 0.5)
  const REVEAL_DUR = 0.5;       // s the landing copy takes to arrive
  const STAGGER = 0.05;
  const FADE_AT = 0.2;          // s after the headline that the note and the button follow
  const EXIT_SPEED = 1.6;       // leaving, the copy runs back this much faster

  /* ---------- The landing copy's timing ---------- */

  // The headline's words come in one after another and the note and button follow; leaving, it
  // all runs back faster, last in first out. Each element gets its delay both ways (--in,
  // --out) and styles.css does the moving.
  const total = Math.max(
    lines.length ? REVEAL_DUR + STAGGER * (lines.length - 1) : 0,
    fades.length ? FADE_AT + REVEAL_DUR + STAGGER * (fades.length - 1) : 0,
  );
  const timing = (el, start) => {
    el.style.setProperty('--in', `${start.toFixed(3)}s`);
    el.style.setProperty('--out', `${((total - start - REVEAL_DUR) / EXIT_SPEED).toFixed(3)}s`);
  };
  lines.forEach((el, i) => timing(el, i * STAGGER));
  fades.forEach((el, i) => timing(el, FADE_AT + i * STAGGER));
  container.style.setProperty('--join-in', `${REVEAL_DUR}s`);
  container.style.setProperty('--join-out', `${(REVEAL_DUR / EXIT_SPEED).toFixed(3)}s`);

  /* ---------- State ---------- */

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sizes = words.map(() => ({ w: 0, h: 0 }));
  const end = { x: 0, y: 0, w: 0, h: 0 };   // where the photo lands, from the stage's top left
  let W = 0;
  let H = 0;
  let startW = 0;
  let startH = 0;
  let vertical = false;
  let grow = 0;                 // how far the photo has grown, 0–1, easing after the scroll
  let target = 0;               // how far the scroll says it should have grown
  let landed = false;
  let ticking = false;
  let last = 0;

  const lerp = (a, b, t) => a + (b - a) * t;

  const measure = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    // Phones and portrait screens split the words above and below the photo: there is no room
    // beside it.
    vertical = W < VERTICAL_BELOW || W < H;
    words.forEach((el, i) => {
      sizes[i].w = el.offsetWidth;
      sizes[i].h = el.offsetHeight;
    });
    startH = START_SIZE * Math.min(H, W * START_BASE_W);
    startW = startH * START_ASPECT;
    // The landing copy is laid out where the photo lands (styles.css), so it gives the place,
    // to the fraction of a pixel so both margins come out equal.
    const s = stage.getBoundingClientRect();
    const r = landing.getBoundingClientRect();
    end.x = r.left - s.left;
    end.y = r.top - s.top;
    end.w = r.width;
    end.h = r.height;
  };

  const setLanded = (on) => {
    if (on === landed) return;
    landed = on;
    container.classList.toggle('is-landed', on);
  };

  const move = (el, x, y) => {
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  };

  // Each word sits WORD_GAP outside the photo's live edge, so the photo pushes it and the two
  // never touch. The photo lands inside the page's margins rather than at the screen's edge,
  // so the gap widens as it grows, enough that the words have left the screen when it lands.
  const gapTo = (margin, e) => WORD_GAP + e * Math.max(0, margin + 12 - WORD_GAP);
  const placeWords = (x, y, w, h, e) => {
    const [a, b] = sizes;
    if (vertical) {
      move(words[0], x + (w - a.w) / 2, y - gapTo(end.y, e) - a.h);
      move(words[1], x + (w - b.w) / 2, y + h + gapTo(H - end.y - end.h, e));
    } else {
      move(words[0], x - gapTo(end.x, e) - a.w, y + (h - a.h) / 2);
      move(words[1], x + w + gapTo(W - end.x - end.w, e), y + (h - b.h) / 2);
    }
  };

  // The photo's box grows from a small portrait in the middle of the screen to its landing
  // place. The frame is clipped to the box, with rounded corners, and the photo inside is
  // scaled just enough to cover it, so it opens out rather than being uncovered.
  const render = () => {
    if (!W || !H || !end.w || !end.h) return;
    const e = grow;
    const w = lerp(startW, end.w, e);
    const h = lerp(startH, end.h, e);
    const x = lerp((W - startW) / 2, end.x, e);
    const y = lerp((H - startH) / 2, end.y, e);
    frame.style.clipPath = `inset(${y.toFixed(2)}px ${(W - x - w).toFixed(2)}px ${(H - y - h).toFixed(2)}px ${x.toFixed(2)}px round var(--join-radius))`;
    const k = Math.max(w / end.w, h / end.h);
    const dx = x + w / 2 - (end.x + end.w / 2);
    const dy = y + h / 2 - (end.y + end.h / 2);
    media.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${k.toFixed(4)})`;
    placeWords(x, y, w, h, e);
    setLanded(e >= LAND_AT);
    container.joinGrow = e;
    container.dispatchEvent(new Event('join:grow'));
  };

  /* ---------- Scroll ---------- */

  // The photo grows over the first SCROLL_LENGTH screens of the pinned scroll and holds for
  // the last HOLD_LEN.
  const progress = () => {
    const range = container.offsetHeight - stage.clientHeight;
    if (range <= 0) return 0;
    const p = Math.min(Math.max(-container.getBoundingClientRect().top / range, 0), 1);
    return Math.min(1, (p * (SCROLL_LENGTH + HOLD_LEN)) / SCROLL_LENGTH);
  };

  const tick = (now) => {
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.25);
    last = now;
    grow += (target - grow) * (1 - Math.exp(-dt / SCRUB));
    if (Math.abs(target - grow) < 0.0002) grow = target;
    render();
    if (grow !== target) requestAnimationFrame(tick);
    else ticking = false;
  };

  const onScroll = () => {
    target = progress();
    if (reducedQuery.matches) {
      grow = target;
      render();
      return;
    }
    if (ticking || grow === target) return;
    ticking = true;
    last = performance.now();
    requestAnimationFrame(tick);
  };

  /* ---------- Wire up ---------- */

  container.style.setProperty('--join-length', String((SCROLL_LENGTH + HOLD_LEN) * 100));
  measure();
  target = progress();
  grow = target;
  render();

  window.addEventListener('scroll', onScroll, { passive: true });

  // A new screen size, the brand font arriving or the words being split all
  // change what the photo and the words measure.
  const remeasure = () => {
    measure();
    render();
    onScroll();
  };
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(remeasure);
    observer.observe(stage);
    words.forEach((el) => observer.observe(el));
  } else {
    window.addEventListener('resize', remeasure);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);

  if (title) {
    window.TelemyrWords.reveal(container, [{ el: title, step: 80 }], 0.25);
  }
})();
