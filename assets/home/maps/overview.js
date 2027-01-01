// The small map at the foot of the case studies and the examples: the whole map as a true miniature.
// Every card is drawn from the real one, with its words as short bars and its photos in colour. The part on the
// screen is larger than the rest, as under a lens. What you have seen is lit, what comes next is still dim.
window.overviewMap = ({ dock, canvas, world, wires, box, go }) => {
  const ctx = canvas.getContext('2d'), label = document.createElement('span');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  // The logo, for the Telemyr card.
  const MARK = new Path2D('M-12-288H12V-112H-12ZM-12 112H12V288H-12ZM-288-68H-112V-44H-288ZM112 44H288V68H112Z');
  const STEPS = 240, at = new Float32Array(STEPS + 1), size = new Float32Array(STEPS + 1);
  let cards = [], lines = [], R = 10, full = 1, vw = 1, width = 1, height = 1, dpr = 1, near = .1, middle = 0, last = 0, hover = null, late = 0;
  label.className = 'dock__name';
  dock.append(label);

  /* ---------- The cards, drawn once ---------- */

  const clear = c => c === 'transparent' || /, 0\)$/.test(c);
  const picture = (el, b) => {
    const pad = 1.2 * R, k = near * dpr * 1.15, c = document.createElement('canvas'), g = c.getContext('2d');
    const w = b.r - b.l, h = b.b - b.t, from = el.getBoundingClientRect(), z = from.width / el.offsetWidth || 1;
    c.width = Math.ceil((w + 2 * pad) * k); c.height = Math.ceil((h + 2 * pad) * k);
    g.setTransform(k, 0, 0, k, pad * k, pad * k);
    const own = getComputedStyle(el), card = !clear(own.backgroundColor), photo = el.matches('.pic,img');
    const place = r => [(r.left - from.left) / z, (r.top - from.top) / z, r.width / z, r.height / z];
    const block = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); g.fill(); };
    if (card || photo) { g.save(); block(0, 0, w, h, 1.6 * R, card ? own.backgroundColor : '#ddd'); g.clip(); }
    const walk = node => {
      if (node.nodeType === 3) {
        if (!node.data.trim()) return;
        const range = document.createRange(), style = getComputedStyle(node.parentElement);
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          const [x, y, w, h] = place(r), thick = Math.max(.42 * h, 4.2);
          // Words on the bare canvas are light, because the small map is dark.
          g.globalAlpha = card ? .82 : .9;
          block(x, y + (h - thick) / 2, w, thick, thick / 2, card ? style.color : '#fff');
          g.globalAlpha = 1;
        }
        return;
      }
      if (node.nodeType !== 1 || node.matches('.cursor,.more,.port')) return;
      const r = node.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const style = getComputedStyle(node), [x, y, w, h] = place(r);
      if (node.tagName === 'IMG') {
        if (!node.complete || !node.naturalWidth) { node.addEventListener('load', () => { clearTimeout(late); late = setTimeout(again, 120); }, { once: true }); return; }
        const W = node.naturalWidth, H = node.naturalHeight, s = (style.objectFit === 'contain' || el.matches('.art') ? Math.min : Math.max)(w / W, h / H);
        g.save(); g.beginPath(); g.roundRect(x, y, w, h, Math.min(photo ? 1.6 * R : 4, w / 2)); g.clip();
        if (!card && !photo) g.filter = 'invert(1)';
        g.imageSmoothingQuality = 'high';
        g.drawImage(node, x + (w - W * s) / 2, y + (h - H * s) / 2, W * s, H * s);
        g.restore();
        return;
      }
      if (node.tagName === 'svg') { g.globalAlpha = .82; block(x + w * .14, y + h * .14, w * .72, h * .72, w, card ? style.color : '#fff'); g.globalAlpha = 1; return; }
      if (node !== el && !clear(style.backgroundColor)) block(x, y, w, h, parseFloat(style.borderTopLeftRadius) || 0, style.backgroundColor);
      node.childNodes.forEach(walk);
    };
    if (el.dataset.node === 'tel') {
      // Telemyr is black, with only its logo, large.
      const m = Math.min(w, h) * .56 / 576;
      block(0, 0, w, h, 1.6 * R, '#000');
      g.translate(w / 2, h / 2); g.scale(m, m);
      g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 24; g.fill(MARK); g.stroke(MARK);      // small, so with thicker lines
    } else walk(el);
    if (card || photo) g.restore();
    return { c, pad };
  };
  const nameOf = el => (el.querySelector('h3 span') || el.querySelector('h1,h2,h3'))?.textContent.trim() || '';

  const again = () => {
    cards = [...world.children].filter(el => !el.matches('#lines,.port,.pillow') && el.offsetWidth).map(el => {
      const b = box(el);
      return { ...b, ...picture(el, b), hub: el.dataset.node === 'tel', name: nameOf(el) };
    });
    lines = Object.values(wires).map(w => ({ pts: w.home || w.pts, go: w.kind === 'go' }));
    // The middle of everything there is, up and down.
    const real = cards.filter(c => c.b - c.t < 74 * R);
    middle = (Math.min(...real.map(c => c.t), ...lines.flatMap(l => l.pts.map(p => p[1]))) + Math.max(...real.map(c => c.b), ...lines.flatMap(l => l.pts.map(p => p[1])))) / 2;
    draw(last);
  };

  /* ---------- The lens ---------- */

  // How large each place is, and where it stands. The lens takes room from both sides.
  const bend = from => {
    const half = vw / 2, c = from + half, edge = 34 * R, step = full / STEPS;
    let lens = 0;
    for (let i = 0; i <= STEPS; i++) { const t = smooth((half + edge - Math.abs(i * step - c)) / (2 * edge)); size[i] = t; lens += t * step * (i && i < STEPS ? 1 : .5); }
    const far = Math.max(.012, (width - near * lens) / (full - lens));
    for (let i = 0; i <= STEPS; i++) size[i] = lerp(far, near, size[i]);
    at[0] = 0;
    for (let i = 1; i <= STEPS; i++) at[i] = at[i - 1] + (size[i - 1] + size[i]) / 2 * step;
    const fit = width / at[STEPS];
    for (let i = 0; i <= STEPS; i++) at[i] *= fit;
  };
  const read = (list, x) => { const p = clamp(x / full) * STEPS, i = Math.min(STEPS - 1, p | 0); return lerp(list[i], list[i + 1], p - i); };
  const X = x => read(at, x), Y = (x, y) => height / 2 + (y - middle) * read(size, x);
  const back = px => { let a = 0, b = STEPS; while (b - a > 1) { const m = a + b >> 1; at[m] <= px ? a = m : b = m; } return (a + clamp((px - at[a]) / (at[b] - at[a]))) * full / STEPS; };

  const draw = from => {
    last = from;
    if (!cards.length) return;
    bend(from);
    const l = X(from), r = X(from + vw), front = from + vw * 1.02, soft = vw * .3, p = R * .5;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    // Where you are: a pane of light.
    const pane = ctx.createLinearGradient(0, 0, 0, height);
    pane.addColorStop(0, 'rgba(255,255,255,.2)'); pane.addColorStop(1, 'rgba(255,255,255,.07)');
    ctx.fillStyle = pane;
    ctx.beginPath(); ctx.roundRect(l, p, r - l, height - 2 * p, .9 * R); ctx.fill();
    // The lines light up as far as you have come.
    const x0 = X(front - soft * .5), x1 = Math.max(x0 + 1, X(front + soft * .5));
    const light = (on, off) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, on); g.addColorStop(1, off); return g; };
    const white = light('rgba(255,255,255,.95)', 'rgba(255,255,255,.24)'), green = light('rgba(161,226,32,1)', 'rgba(161,226,32,.4)');
    ctx.lineJoin = 'round'; ctx.lineWidth = .45;
    for (const pass of [false, true]) {
      ctx.strokeStyle = pass ? green : white;
      ctx.beginPath();
      for (const { pts, go } of lines) if (go === pass) pts.forEach(([x, y], i) => {
        // Long straight lines bend with the lens too.
        const [a, b] = pts[i - 1] || [x, y], n = i ? Math.max(1, Math.ceil(Math.abs(x - a) / (6 * R))) : 1;
        if (!i) { ctx.moveTo(X(x), Y(x, y)); return; }
        for (let k = 1; k <= n; k++) { const u = lerp(a, x, k / n); ctx.lineTo(X(u), Y(u, lerp(b, y, k / n))); }
      });
      ctx.stroke();
    }
    for (const c of cards) {
      const s = read(size, c.x), w = (c.r - c.l) * s, h = (c.b - c.t) * s, x = X(c.x) - w / 2, y = Y(c.x, c.t), seen = smooth((front - c.x) / soft + .5);
      if (c.hub) {
        const cx = x + w / 2, cy = y + h / 2, far = Math.max(w, h) * 1.15, glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, far);
        glow.addColorStop(0, `rgba(161,226,32,${lerp(.3, .85, seen)})`); glow.addColorStop(.45, `rgba(161,226,32,${lerp(.12, .34, seen)})`); glow.addColorStop(1, 'rgba(161,226,32,0)');
        ctx.fillStyle = glow; ctx.fillRect(cx - far, cy - far, 2 * far, 2 * far);
      }
      ctx.globalAlpha = c.hub ? 1 : lerp(.24, 1, seen);
      ctx.drawImage(c.c, x - c.pad * s, y - c.pad * s, w + 2 * c.pad * s, h + 2 * c.pad * s);
      ctx.globalAlpha = 1;
    }
    if (hover !== null) name(hover);
  };

  /* ---------- Hand ---------- */

  const name = px => {
    const x = back(px), c = cards.filter(c => c.name).find(c => x > c.l - R && x < c.r + R);
    label.classList.toggle('on', !!c);
    if (!c) return;
    label.textContent = c.name;
    label.style.left = `${canvas.offsetLeft + X(c.x)}px`;
  };
  const spot = e => clamp(e.clientX - canvas.getBoundingClientRect().left, 0, width);
  let held = null;
  canvas.addEventListener('pointermove', e => {
    hover = spot(e);
    // Held, the light follows the hand.
    if (held && (held.moved ||= Math.abs(e.clientX - held.x) > 4)) go(clamp(hover / width) * full - vw / 2, false);
    name(hover);
  });
  canvas.addEventListener('pointerdown', e => { held = { x: e.clientX, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', e => { if (held && !held.moved) go(back(spot(e)) - vw / 2, true); held = null; });
  canvas.addEventListener('pointercancel', () => { held = null; });
  canvas.addEventListener('pointerleave', () => { hover = null; label.classList.remove('on'); });

  return {
    measure(m) {
      ({ R, full, vw } = m);
      dpr = Math.min(3, devicePixelRatio || 1);
      width = canvas.clientWidth; height = canvas.clientHeight;
      if (!width || !height) return;
      near = height / (76 * R);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      again();
    },
    draw
  };
};
