// The Partnerships section as a grid of the brands' logos (spec docs/specs/2026-11-04-partner-grid.md;
// approved by Rafael on 2026-11-04 on the mockup: "Put it live"). Three rows of four white squares
// (four rows until Rafael's "lower it to 3 rows, keep the width and columns the same", 2026-11-05)
// across the full width on the site's one rule, each with a brand's logo in the middle; on a phone
// four rows of two (Rafael, 2026-11-06: "make it 2 columns full width by 4 rows"). Every second or two
// a whole square flips over and the next brand is on its back. Pointing at a square shows the brand's
// photo in it (on a phone a tap, and after 3 s the logo is back).
//
{
// The rule for which brand: never one already in the square's row or column, and never one in a
// square that touches it at a corner, so a brand can be on the screen twice but never next to itself.
// While a square flips it holds both brands (the one going and the one coming), so two flips at once
// cannot break the rule either. The brand on the fewest squares comes in next, and the square that
// has waited longest flips first.
//
// The flip is the marks' language: physics only. The card turns half a turn on a spring (0.95 Hz,
// damping 0.66), so it swings a touch past flat and settles; the face turning away darkens a little
// and the card sinks a little into its square mid-turn. The pure parts above the mount are exported
// for tests/partner-grid.test.mjs; the mount below them needs a document.

const ROWS = 3;
const COLS = 4;
// on a phone (600px and under, as in the styles) four rows of two
const PHONE = '(max-width: 600px)';
const PHONE_ROWS = 4;
const PHONE_COLS = 2;
const FLIP = { hz: 0.95, zeta: 0.66 };
// a flip comes every 1.3 to 2.3 s, at most two at once, never two that touch; a square that just
// flipped, or just showed its photo, waits 3.5 s
const WAIT = [1.3, 2.3];
const MOST = 2;
const REST = 3.5;
// a photo shown by a tap goes again after 3 s (Rafael, 2026-11-06: "the image should flip back to
// normal a few seconds after being tapped")
const SHOWN = 3;

// a seeded random, so a test (or ?seed=) lays out the same grid every time
function makeRand(seed = Date.now()) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (list, rand) => {
  for (let k = list.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [list[k], list[j]] = [list[j], list[k]]; }
  return list;
};

// held[r][c] is the set of brands square (r, c) shows or is about to show
function clash(held, r, c, id) {
  const rows = held.length, cols = held[0].length;
  for (let j = 0; j < cols; j++) if (j !== c && held[r][j].has(id)) return true;
  for (let i = 0; i < rows; i++) if (i !== r && held[i][c].has(id)) return true;
  for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) if (held[r + dr]?.[c + dc]?.has(id)) return true;
  return false;
}
// the brands in random order, those on the fewest squares first
function fairest(held, n, ids, rand) {
  const count = Array(n).fill(0);
  for (const row of held) for (const s of row) for (const id of s) count[id]++;
  return shuffle([...ids], rand).sort((a, b) => count[a] - count[b]);
}
// a first grid that keeps the rule, square by square, stepping back when one has no brand left
function arrange(rows, cols, n, rand) {
  const held = Array.from({ length: rows }, () => Array.from({ length: cols }, () => new Set()));
  const order = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) order.push([r, c]);
  const ids = [...Array(n).keys()];
  const fill = (k) => {
    if (k === order.length) return true;
    const [r, c] = order[k];
    for (const id of fairest(held, n, ids, rand)) {
      if (clash(held, r, c, id)) continue;
      held[r][c].add(id);
      if (fill(k + 1)) return true;
      held[r][c].delete(id);
    }
    return false;
  };
  if (!fill(0)) throw Error(`no grid of ${rows} x ${cols} keeps the rule with ${n} brands`);
  return held;
}
// the next flip: a square that is still, not pointed at, not flipped a moment ago and not touching
// one that is flipping, the one that has waited longest first (give or take 4 s); and its brand.
// cells are { r, c, id, busy, hover, changed } with changed in seconds.
function nextFlip(cells, held, n, now, rand) {
  const busy = cells.filter((x) => x.busy);
  if (busy.length >= MOST) return null;
  const free = cells.filter((x) => !x.busy && !x.hover && now - x.changed > REST && !busy.some((b) => Math.abs(b.r - x.r) <= 1 && Math.abs(b.c - x.c) <= 1));
  const turn = new Map(free.map((x) => [x, x.changed + rand() * 4]));
  for (const cell of free.sort((a, b) => turn.get(a) - turn.get(b))) {
    const ids = [...Array(n).keys()].filter((id) => id !== cell.id && !clash(held, cell.r, cell.c, id));
    if (ids.length) return { cell, id: fairest(held, n, ids, rand)[0] };
  }
  return null;
}

// The flip: the card's angle, in degrees, springs from 0 to 180.
class Flip {
  constructor(axis = 'Y', dir = 1) { Object.assign(this, { axis, dir, a: 0, v: 0, acc: 0 }); }
  advance(dt) {
    const h = 1 / 240, w = 2 * Math.PI * FLIP.hz, k = w * w, c = 2 * FLIP.zeta * w;
    this.acc += Math.min(dt, 0.05);
    while (this.acc >= h) {
      this.v += (k * (180 - this.a) - c * this.v) * h;
      this.a += this.v * h;
      this.acc -= h;
    }
  }
  get settled() { return Math.abs(this.a - 180) < 0.05 && Math.abs(this.v) < 1; }
  // how it looks: the turn, the sink into the square, and how dark the face turning away is
  get pose() {
    const rad = (this.a * Math.PI) / 180;
    return { transform: `rotate${this.axis}(${this.dir * this.a}deg) scale(${1 - 0.08 * Math.abs(Math.sin(rad))})`, shade: 0.3 * (1 - Math.abs(Math.cos(rad))) };
  }
}

// =================================================================================================
// The mount.

function mount(root) {
  const items = [...root.querySelectorAll('.partner-grid-brand')];
  const board = root.querySelector('.partner-grid-board');
  if (!items.length || !board) return;
  const q = new URLSearchParams(location.search);
  const rand = makeRand(q.has('seed') ? Number(q.get('seed')) : undefined);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia(PHONE);
  // each brand as the list in the page has it: its logo and how much of a square it takes (set on the
  // item, so the list without the script looks the same), its photo and the photo's focus point
  const brands = items.map((li) => ({
    logo: li.querySelector('img').getAttribute('src'),
    w: li.style.getPropertyValue('--logo-w').trim(),
    h: li.style.getPropertyValue('--logo-h').trim(),
    photo: li.dataset.photo,
    focus: li.dataset.focus,
  }));
  const n = brands.length;
  const cells = [];
  let held = [];

  const face = (cls) => {
    const div = document.createElement('div');
    div.className = `partner-grid-face ${cls}`;
    const img = document.createElement('img');
    img.alt = '';
    img.decoding = 'sync';
    img.loading = 'eager';
    img.draggable = false;
    div.append(img);
    return div;
  };
  const paint = (f, b) => {
    f.style.setProperty('--logo-w', b.w);
    f.style.setProperty('--logo-h', b.h);
    f.firstChild.src = b.logo;
  };
  // a photo loads the first time it is wanted, then stays in its square
  const showPhoto = (cell) => {
    const b = brands[cell.id];
    cell.photo.style.objectPosition = b.focus;
    if (cell.photo.getAttribute('src') !== b.photo) cell.photo.src = b.photo;
  };
  // the photo on or off; a square whose photo goes rests a moment before it flips
  const point = (cell, on) => {
    clearTimeout(cell.shown);
    cell.hover = on;
    if (on) showPhoto(cell);
    else cell.changed = performance.now() / 1000;
    cell.el.classList.toggle('is-photo', on);
  };

  // the flips, drawn only while one is turning
  const flips = new Map();
  let raf = 0, last = 0;
  const land = (cell) => {
    paint(cell.front, brands[cell.next]);
    cell.card.style.transform = '';
    cell.card.style.willChange = '';
    cell.card.style.setProperty('--shade', 0);
    held[cell.r][cell.c] = new Set([cell.next]);
    Object.assign(cell, { id: cell.next, next: null, busy: false, changed: performance.now() / 1000 });
    if (cell.hover) showPhoto(cell);
  };
  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    for (const [cell, f] of flips) {
      f.advance(dt);
      const p = f.pose;
      cell.card.style.transform = p.transform;
      cell.card.style.setProperty('--shade', p.shade.toFixed(3));
      if (f.settled) { flips.delete(cell); land(cell); }
    }
    if (flips.size) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  // the next brand goes on the back of the card, turned the way the card will turn so it lands upright
  const flip = (cell, id) => {
    const f = new Flip(rand() < 0.5 ? 'X' : 'Y', rand() < 0.5 ? 1 : -1);
    Object.assign(cell, { busy: true, next: id });
    held[cell.r][cell.c].add(id);
    paint(cell.back, brands[id]);
    cell.back.style.transform = `rotate${f.axis}(180deg)`;
    cell.card.style.willChange = 'transform';
    flips.set(cell, f);
    if (!raf) raf = requestAnimationFrame(frame);
  };

  // the board for the shape of the screen, three rows of four or on a phone four rows of two; built
  // again when a phone turns or a window crosses 600px
  const build = () => {
    for (const cell of cells) clearTimeout(cell.shown);
    flips.clear();
    cells.length = 0;
    board.replaceChildren();
    held = phone.matches ? arrange(PHONE_ROWS, PHONE_COLS, n, rand) : arrange(ROWS, COLS, n, rand);
    held.forEach((row, r) => row.forEach((s, c) => {
      const id = [...s][0];
      const el = document.createElement('div');
      el.className = 'partner-grid-cell';
      const card = document.createElement('div');
      card.className = 'partner-grid-card';
      const front = face('partner-grid-front'), back = face('partner-grid-back');
      card.append(front, back);
      const photo = document.createElement('img');
      photo.className = 'partner-grid-photo';
      photo.alt = '';
      photo.decoding = 'async';
      el.append(card, photo);
      board.append(el);
      const cell = { r, c, id, next: null, el, card, front, back, photo, busy: false, hover: false, changed: -1e9, shown: 0 };
      paint(front, brands[id]);
      let pressed = 'mouse';
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') point(cell, true); });
      el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') point(cell, false); });
      el.addEventListener('pointerdown', (e) => { pressed = e.pointerType; });
      // a finger has no pointing: a tap shows the photo for 3 s, a tap again (or on another square)
      // hides it sooner
      el.addEventListener('click', () => {
        if (pressed === 'mouse') return;
        const on = !cell.hover;
        for (const other of cells) if (other !== cell && other.hover) point(other, false);
        point(cell, on);
        if (on) cell.shown = setTimeout(() => point(cell, false), SHOWN * 1000);
      });
      cells.push(cell);
    }));
  };
  build();
  // Eagerly decode all logo WebPs once so zero squares appear blank during initial render or flips
  for (const b of brands) { const pre = new Image(); pre.src = b.logo; }
  phone.addEventListener?.('change', build);
  root.classList.add('is-enhanced');
  // the photos load once a pointer first comes over the grid, so the first one shows at once
  board.addEventListener('pointerenter', () => { for (const b of brands) new Image().src = b.photo; }, { once: true });

  // now and then a square flips, only on screen, in a visible tab, without reduced motion
  let timer = 0, visible = false;
  const next = () => {
    clearTimeout(timer);
    timer = 0;
    if (!visible || document.hidden || reduced.matches) return;
    const pick = nextFlip(cells, held, n, performance.now() / 1000, rand);
    if (pick) flip(pick.cell, pick.id);
    timer = setTimeout(next, (WAIT[0] + rand() * (WAIT[1] - WAIT[0])) * 1000);
  };
  const resume = () => { if (!timer) timer = setTimeout(next, 700); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) resume(); }, { threshold: 0.15 }).observe(board);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) resume(); });
  reduced.addEventListener?.('change', resume);
}

if (typeof document !== 'undefined') {
  const root = document.querySelector('[data-partner-grid]');
  if (root) mount(root);
}
}
