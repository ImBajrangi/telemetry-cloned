// Life in the cards of the examples. A card waits with empty bars until it comes into view: then its figures
// count up and its small charts draw themselves. While you look, new data keeps coming in: a figure ticks up,
// a chart moves on, a light runs along the stages of a job. Its line carries it on
// to Telemyr (flowLines, below).
// The styles that go with it are at the foot of each map's own styles.
window.wakeCards = ({ nodes, faces, chapters, sources, page, send }) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const GO = 'var(--chart-go)', FIGURE = 'var(--chart)', FIGURES = '.row>:last-child,.list li>:last-child,.fact>:last-child,.fall b,.funnel b,.number b,.job>span:not(.segs)';
  const $$ = (el, s) => [...el.querySelectorAll(s)], any = list => list[Math.random() * list.length | 0];
  const ease = t => 1 - (1 - t) ** 3;

  // One clock for all that moves.
  const moving = new Map();
  let frame = 0;
  const turn = now => {
    frame = 0;
    for (const [key, m] of moving) {
      const t = Math.min(1, Math.max(0, (now - m.from) / m.ms));
      m.step(ease(t));
      if (t === 1 && moving.get(key) === m) moving.delete(key);
    }
    if (moving.size) frame = requestAnimationFrame(turn);
  };
  const move = (key, ms, step, wait = 0) => { moving.set(key, { from: performance.now() + wait, ms, step }); frame ||= requestAnimationFrame(turn); };

  /* ---------- Figures ---------- */

  // "€1.24M", "46 open", "+6%", "2,610": what stands before the figure, the figure, and what comes after.
  // Times, order numbers and names with a figure in them are left alone.
  const parse = el => {
    if (el.children.length) return null;
    const [, before, digits, after] = el.textContent.match(/^([€+−-]*)(\d[\d,]*(?:\.\d+)?)(?![\d:/-])(.*)$/) || [];
    if (!digits || /^\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/.test(after)) return null;
    const places = (digits.split('.')[1] || '').length;
    return { el, text: el.textContent, value: +digits.replaceAll(',', ''), show: v => `${before}${v.toLocaleString('en', { minimumFractionDigits: places, maximumFractionDigits: places, useGrouping: digits.includes(',') || v >= 1000 && !/^\d{4}$/.test(digits) })}${after}`, places, before, after };
  };
  const count = (f, from, to, ms, wait) => move(f.el, ms, t => { f.el.textContent = t === 1 && to === f.value ? f.text : f.show(from + (to - from) * t); }, wait);

  /* ---------- Small charts ---------- */

  const path = v => `M${v.map((y, i) => `${(i * 76 / (v.length - 1)).toFixed(1)} ${(22 - y * 2.2).toFixed(2)}`).join('L')}`;
  const readLine = svg => {
    const el = svg.querySelector('path'), v = el.getAttribute('d').slice(1).split('L').map(p => (22 - p.split(' ')[1]) / 2.2);
    return { el, v, low: Math.min(...v), high: Math.max(...v) };
  };
  const next = ({ v, low, high }) => Math.min(high + .6, Math.max(low, v.at(-1) + (Math.random() - .42) * (high - low) * .7));

  /* ---------- A card ---------- */

  const cards = Object.entries(nodes).filter(([id, el]) => !faces.includes(id) && !el.matches('.pic')).map(([id, el]) => {
    const card = { id, el, awake: false, near: false, figures: $$(el, FIGURES).map(parse).filter(Boolean) };
    // Everything that comes in, one after the other, from the top.
    $$(el, '.row,.list li,.fact,.job,.fall p,.funnel p').forEach((line, i) => line.style.setProperty('--turn', `${i * 70}ms`));
    card.parts = [
      ...$$(el, '.row').map(row => {
        const figure = card.figures.find(f => row.contains(f.el)), svg = row.querySelector('.mini'), cols = $$(row, '.cols i'), bar = row.querySelector('.bar'), days = $$(row, '.days i');
        return { row, figure, line: svg?.querySelector('path') && readLine(svg), cols, bar, days };
      }),
      ...$$(el, '.job').map(job => ({ job, segs: $$(job, '.segs i'), bar: job.querySelector('.vs') })),
      ...$$(el, '.list li').map(li => ({ bar: li.querySelector('.bar') }))
    ];
    const chapter = chapters.find(c => c.hub === id);
    if (chapter) card.parts = [{ names: chapter.columns.flat().map(c => nodes[c].querySelector('h3 span').textContent), fact: el.querySelector('.fact') }];
    if (id === 'tel') card.parts = [{ now: el.querySelector('.now b') }];
    el.classList.add('asleep');
    return card;
  });

  const wake = card => {
    card.awake = true;
    card.el.classList.remove('asleep');
    card.figures.forEach((f, i) => {
      const wait = 120 + parseFloat(f.el.closest('[style*="--turn"]')?.style.getPropertyValue('--turn') || 0);
      if (f.value) { f.el.textContent = f.show(0); count(f, 0, f.value, 900, wait); }
      f.at = f.value;
    });
    card.rest = performance.now() + 1700;
  };
  // Out of sight, a card goes back to its first figures and waits again.
  const sleep = card => {
    card.awake = false;
    card.el.classList.add('asleep');
    card.figures.forEach(f => { moving.delete(f.el); f.el.textContent = f.text; });
  };

  const flash = (el, wait = 0, ms = 1300) => el.animate([{ color: FIGURE }, { color: FIGURE, offset: .35 }, {}], { duration: ms, delay: wait });
  const swap = (el, text) => {
    if (el.textContent === text) return;
    el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-.35em)' }], { duration: 160, easing: 'ease-in' }).onfinish = () => {
      el.textContent = text;
      el.animate([{ opacity: 0, transform: 'translateY(.35em)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
  };
  // A light that runs along small blocks.
  const run = (blocks, gap) => blocks.forEach((el, i) => el.animate([{ background: GO }, { background: GO }], { duration: gap * 2.4, delay: i * gap }));

  // New data in one line of a card.
  const beat = part => {
    const { figure: f, line, cols, bar, days, segs, names, fact, now } = part;
    if (names) {
      part.i = ((part.i ?? -1) + 1) % (names.length + 1);
      const [a, b] = fact.children;
      part.first ||= [a.textContent, String(names.length)];
      swap(a, names[part.i] ?? part.first[0]);
      swap(b, part.i < names.length ? `${part.i + 1} of ${names.length}` : part.first[1]);
      return;
    }
    if (now) {
      part.first ||= now.textContent;
      part.i = (part.i ?? -1) + 1;
      swap(now, part.i % 5 === 4 ? part.first : `${any(sources)}, updated now`);
      return;
    }
    if (line) {
      const old = line.v, to = [...old.slice(1), next(line)];
      line.v = to;
      move(line.el, 800, t => line.el.setAttribute('d', path(old.map((y, i) => y + (to[i] - y) * t))));
    }
    if (cols?.length > 1) {
      const v = cols.map(el => parseFloat(el.style.getPropertyValue('--v'))), low = Math.min(...v), high = Math.max(...v);
      const last = Math.min(100, Math.max(low, v.at(-1) + (Math.random() - .5) * (high - low) * .8));
      [...v.slice(1), last].forEach((h, i) => cols[i].style.setProperty('--v', `${h.toFixed(1)}%`));
      cols.at(-1).animate([{ background: GO }, {}], { duration: 1300 });
    }
    if (bar) {
      part.v ??= parseFloat(bar.style.getPropertyValue('--v'));
      bar.style.setProperty('--v', `${Math.min(100, Math.max(1, part.v + (Math.random() - .5) * 5)).toFixed(1)}%`);
    }
    if (days?.length) run(days, 55);
    if (segs?.length) run(segs.filter(el => parseFloat(el.style.getPropertyValue('--v')) > 0), 130);
    // Only counts tick. Money and shares belong to the story of the page, so they stay.
    if (f && !f.places && !f.before) {
      const plain = !f.after && f.value >= 100, open = /^ open$/.test(f.after);
      if (plain || open) {
        const from = f.at ?? f.value, to = open ? f.value + (from > f.value ? 0 : 1) : from + 1 + (Math.random() * f.value * .0012 | 0);
        f.at = to;
        count(f, from, to, 500, 0);
        flash(f.el);
      }
    }
  };

  /* ---------- What is in view ---------- */

  const seen = new IntersectionObserver(list => list.forEach(({ target, intersectionRatio: r, isIntersecting, intersectionRect: b }) => {
    const card = cards.find(c => c.el === target);
    card.near = isIntersecting;
    // A card taller than the screen counts too.
    if (!card.awake && (r > .3 || b.height > innerHeight * .4)) wake(card);
    else if (card.awake && !isIntersecting) sleep(card);
  }), { threshold: [0, .1, .3, .5] });
  cards.forEach(c => seen.observe(c.el));
  let before = null;
  const beats = () => {
    const ready = document.hidden || page.hidden ? [] : cards.filter(c => c.awake && c.near && performance.now() > c.rest);
    // Every card in view gets its turn, and never the same line twice in a row.
    const card = ready.sort((a, b) => a.rest - b.rest)[0], parts = card?.parts.filter(p => p !== before || card.parts.length === 1);
    if (parts?.length) { before = any(parts); beat(before); const from = (before.row || before.job || before.bar)?.closest('[data-src]'); if (from) send(from.dataset.src); card.rest = performance.now() + (card.parts.length === 1 ? 1700 : 700); }
    setTimeout(beats, 420);
  };
  beats();
};

// The flow of the data: a lighter stretch of the line itself, soft at both ends, moves through every line, as in
// the diagrams on the home page. New data in a card sends one off from its own line. Returns send(name of the line).
window.flowLines = ({ stage, world, wires, page, view, column }) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  // Stretches of these lengths, in px, on top of each other, so that the light is soft at both ends.
  const LAYERS = [150, 122, 94, 68, 42], SPEED = 460, EVERY = 4.4;
  const layer = document.createElement('div'), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  layer.className = 'light'; layer.setAttribute('aria-hidden', 'true');
  layer.append(canvas);
  const lights = [], known = new Map(), due = {};
  // How far along its line every point is.
  const along = w => {
    let k = known.get(w);
    if (k?.pts !== w.pts) {
      const far = [0];
      for (let i = 1; i < w.pts.length; i++) far.push(far[i - 1] + Math.hypot(w.pts[i][0] - w.pts[i - 1][0], w.pts[i][1] - w.pts[i - 1][1]));
      known.set(w, k = { pts: w.pts, far, length: far.at(-1) });
    }
    return k;
  };
  const stretch = ({ pts, far, length }, a, b) => {
    a = Math.max(0, a); b = Math.min(length, b);
    if (b <= a) return;
    let lo = 0, hi = far.length - 1;
    while (hi - lo > 1) { const m = lo + hi >> 1; far[m] <= a ? lo = m : hi = m; }
    const point = (i, d) => { const t = (d - far[i]) / (far[i + 1] - far[i] || 1); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; };
    ctx.beginPath(); ctx.moveTo(...point(lo, a));
    let i = lo;
    while (i < far.length - 2 && far[i + 1] < b) ctx.lineTo(...pts[++i]);
    ctx.lineTo(...point(i, b)); ctx.stroke();
  };
  const send = name => { if (wires[name]?.pts.length && lights.length < 160) lights.push({ name, at: -LAYERS[0] / 2 }); };

  let last = 0, on = false, down = null, drawn = false, raf = 0;
  const frame = now => {
    raf = 0;
    if (!on) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000), dpr = Math.min(2, devicePixelRatio || 1);
    last = now;
    if (page.hidden || document.hidden) return;
    // On phones the light lies over the lines and under the cards. On wide screens it lies under them all.
    if (down !== column()) { down = column(); down ? world.after(layer) : world.before(layer); }
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    for (const name of Object.keys(wires)) {
      if (wires[name].alpha === 0) continue;
      // Long lines carry several lights at a time. They start at different moments.
      if (due[name] === undefined) { due[name] = now + Math.random() * EVERY * 1000; const { length } = along(wires[name]); for (let at = Math.random() * SPEED * EVERY; at < length; at += SPEED * EVERY * (.7 + Math.random() * .6)) lights.push({ name, at }); }
      if (now > due[name]) { send(name); due[name] = now + EVERY * (.7 + Math.random() * .6) * 1000; }
    }
    if (drawn) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); drawn = false; }
    let { x, y, z } = view();
    if (down) { const a = world.getBoundingClientRect(), b = canvas.getBoundingClientRect(); x = a.left - b.left; y = a.top - b.top; z = 1; }
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * x, dpr * y);
    ctx.lineWidth = 1.5 / z; ctx.lineJoin = 'round';
    const left = -x / z, right = (canvas.clientWidth - x) / z, top = -y / z, bottom = (canvas.clientHeight - y) / z, size = z ** -.5;
    for (let i = lights.length - 1; i >= 0; i--) {
      const light = lights[i], wire = wires[light.name], k = along(wire);
      light.at += SPEED * size * dt;
      if (light.at > k.length + LAYERS[0] / 2) { lights.splice(i, 1); continue; }
      if (wire.alpha === 0 || wire.box[2] < left || wire.box[0] > right || wire.box[3] < top || wire.box[1] > bottom) continue;
      // Only what is on the screen is drawn.
      let j = 0, hi = k.far.length - 1;
      while (hi - j > 1) { const m = j + hi >> 1; k.far[m] <= light.at ? j = m : hi = m; }
      const part = Math.min(1, Math.max(0, (light.at - k.far[j]) / (k.far[j + 1] - k.far[j] || 1))), px = k.pts[j][0] + (k.pts[j + 1][0] - k.pts[j][0]) * part, py = k.pts[j][1] + (k.pts[j + 1][1] - k.pts[j][1]) * part, room = LAYERS[0] * size;
      if (px < left - room || px > right + room || py < top - room || py > bottom + room) continue;
      ctx.strokeStyle = wire.kind === 'go' ? 'rgba(247,247,247,.32)' : 'rgba(247,247,247,.28)';
      for (const length of LAYERS) stretch(k, light.at - length * size / 2, light.at + length * size / 2);
      drawn = true;
    }
  };
  new IntersectionObserver(([entry]) => {
    if (on === entry.isIntersecting) return;
    on = entry.isIntersecting;
    if (!on) { cancelAnimationFrame(raf); raf = 0; return; }
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }).observe(stage);
  return send;
};
