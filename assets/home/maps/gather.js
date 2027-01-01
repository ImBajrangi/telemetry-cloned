// The end of an example. First the view zooms out until the whole row is on the screen. Then the cards leave the
// row and come together in groups: four on the left, Telemyr in the middle of the screen, four on the right, in
// the same places on both sides. The lines go out as the cards leave, and are drawn again from the groups on the
// left to Telemyr and on to the groups on the right. What the groups show is in groups.js.
window.gatherCards = ({ stage, world, nodes, wires, chapters, faces, inside, box, lay, end, groups, glyph }) => {
  const lerp = (a, b, t) => a + (b - a) * t, smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const PAD = 26, NAV = 84;            // px: the edge of the screen, the foot of the nav bar
  let moves = [], fades = [], bends = [], ports = [], from = null, to = null, side = 0, gone = true;

  /* ---------- The groups ---------- */

  const inner = g => g.ask ? `<div class="talk"><p class="me">${g.ask}<svg class="read" viewBox="0 0 16 10"><path d="M1 5.4 4.2 8.6 10.4 1.6M6.6 7.4 7.8 8.6 14 1.6"/></svg></p><p class="reply"><span class="typing"><i></i><i></i><i></i></span><span>${g.answer}</span></p></div>`
    : g.jobs ? `<div class="jobs">${g.jobs.map(([ask, done], i) => `<p style="--n:${i * 2}"><i>&gt;</i>${ask}</p><p style="--n:${i * 2 + 1}"><i>✓</i>${done}</p>`).join('')}</div>`
    : '';
  const layer = document.createElement('div');
  layer.className = 'groups';
  // The same words stand in the cards of the row, so a screen reader does not need them twice.
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `<style>
.groups{display:none}
@media(min-width:900px){
  .groups{display:block;position:absolute;inset:0;visibility:hidden;pointer-events:none;font-size:var(--fs);line-height:1.3;--u:calc(var(--fs)*.93)}
  .group{position:absolute;opacity:0;will-change:transform,opacity}
  .group>h3{margin:0;height:calc(var(--fs)*2);font-size:1.12em;font-weight:700;letter-spacing:-.03em;line-height:1.3;white-space:nowrap}
  .group>div{display:flex;flex-direction:column;border-radius:calc(var(--fs)*.9);background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.05);overflow:hidden}
  .group h4{flex:none;margin:0;display:flex;align-items:center;gap:.65em;height:2.7em;padding:0 1.25em;font-size:1em;font-weight:500}
  .group h4 .glyph{stroke-width:1.1}
  .group h4 b{margin-left:auto;font-weight:400;white-space:nowrap}
  .group p{margin:0}
  .group .talk{flex:1;display:flex;flex-direction:column;justify-content:center;gap:.45em;margin:0 .45em .45em;padding:0 .8em;border-radius:.65em;background:#efeae2}
  .group .talk p{align-self:flex-start;white-space:nowrap;padding:.38em .8em;border-radius:.6em;background:#fff}
  .group .talk .me{align-self:flex-end;background:#d9fdd3}
  .group .jobs{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;margin:0 .45em .45em;padding:.3em .8em;border-radius:.65em;background:#000;color:#f2f2f2;white-space:nowrap}
  .group .jobs i{display:inline-block;width:1.5em;color:#9a9a9a;font-style:normal}
  .group .jobs p:nth-child(even) i{color:var(--inch-worm)}
  .group .read{display:inline-block;width:1.1em;height:.7em;margin-left:.6em;fill:none;stroke:#53bdeb;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
  .group .reply{position:relative}
  .group .typing{position:absolute;left:.9em;top:0;bottom:0;display:flex;align-items:center;gap:.25em;opacity:0}
  .group .typing i{width:.38em;height:.38em;border-radius:50%;background:#8a8a8a}
}
@media(min-width:900px) and (prefers-reduced-motion:no-preference){
  .group .talk p,.group .reply span:last-child,.group .jobs p{opacity:0}
  .on .talk .me{animation:art-say .4s cubic-bezier(.2,.8,.2,1) .3s forwards}
  .on .talk .reply{animation:art-say .4s cubic-bezier(.2,.8,.2,1) 1s forwards}
  .on .typing{animation:art-type 1.1s linear 1.1s}
  .on .typing i{animation:art-beat .7s ease-in-out infinite}.on .typing i:nth-child(2){animation-delay:.12s}.on .typing i:nth-child(3){animation-delay:.24s}
  .on .reply span:last-child{animation:art-late .3s ease-out 2.2s forwards}
  .on .jobs p{animation:art-late .3s ease-out calc(var(--n)*.6s + .3s) forwards}
  .on .jobs p:last-child::after{content:"";display:inline-block;width:.5em;height:1em;margin-left:.4em;vertical-align:-.15em;background:#f2f2f2;animation:art-cursor 1.1s steps(1) infinite}
}
@keyframes art-say{from{opacity:0;transform:translateY(.6em)}to{opacity:1;transform:none}}
@keyframes art-type{0%,100%{opacity:0}10%,90%{opacity:1}}
@keyframes art-cursor{50%{opacity:0}}
${END_CHARTS.css}
</style>` + [...groups.left, ...groups.right].map(g => `<div class="group"><h3>${g.over}</h3><div><h4>${glyph(g.icon)}<span>${g.name}</span>${g.figure ? `<b>${g.figure}</b>` : ''}</h4>${inner(g)}</div></div>`).join('');
  stage.querySelector('.dots').after(layer);      // under the lines, so that their rings stand on the edge of a card
  const all = [...groups.left.map(g => ({ g, left: true })), ...groups.right.map(g => ({ g, left: false }))];
  all.forEach((a, i) => { a.el = layer.querySelectorAll('.group')[i]; a.card = a.el.lastElementChild; });

  // A picture plays when its card has come, and starts again the next time.
  const wake = (a, on) => {
    if (a.on === on) return;
    a.on = on; a.el.classList.toggle('on', on);
    const art = a.card.querySelector('.art');
    if (art?.pauseAnimations) on ? art.unpauseAnimations() : art.pauseAnimations();
  };

  /* ---------- Places ---------- */

  const measure = ({ R, vw, vh, right }) => {
    clear();
    for (const w of Object.values(wires)) { w.home = w.pts; w.homeBox = w.box; }
    // The whole row stays usable when a short viewport has no room to gather.
    const pad = Math.max(24, vw * .03), first = Math.min(...chapters.map(c => box(nodes[c.hub || c.columns[0][0]]).l)), z = Math.max(.01, Math.min(1, (vw - 2 * pad) / (right - first)));
    from = { z, r: vw - pad, y: vh * .5 - world.offsetHeight * z / 2 };
    side = right;
    // Telemyr stands in the middle of the screen, the title over it and the button under it, equally far away.
    const T = box(nodes.tel), tw = T.r - T.l, th = T.b - T.t, wide = Math.min(360, Math.max(230, vw * .18));
    end.style.setProperty('--middle', `${wide + 60}px`);
    const words = [...end.children].filter(e => !e.matches('.next,.note'));
    const title = words.reduce((sum, e) => sum + e.offsetHeight + parseFloat(getComputedStyle(e).marginTop), 0), gap = Math.min(44, Math.max(18, vh * .036));
    const free = vh - 2 * (NAV + 10 + title + gap);
    if (free <= 60) {
      // A shorter window can follow a tall one. Do not retain its button below the viewport.
      const next = Math.max(0, vh - 92);
      end.style.setProperty('--title', `${Math.max(0, Math.min(NAV + 8, next - title - 12))}px`);
      end.style.setProperty('--next', `${next}px`);
      return;
    }
    const ts = Math.min(1, wide / tw, free / th), mid = { l: vw / 2 - tw * ts / 2, r: vw / 2 + tw * ts / 2, t: vh / 2 - th * ts / 2, b: vh / 2 + th * ts / 2 };
    end.style.setProperty('--title', `${mid.t - gap - title}px`); end.style.setProperty('--next', `${mid.b + gap}px`);

    // Four rows. Both sides have the same rows, the same width and the same distance to Telemyr.
    const row = (vh - 2 * PAD) / 4, half = mid.l, fs = Math.min(16, Math.max(8, Math.min(row / 13.6, (half - PAD - 70) / 25)));
    const w = Math.min(fs * 27, half - PAD - 70), x = Math.max(PAD, half - w - Math.max(110, vw * .15)), over = fs * 2, h = Math.min(fs * 12.4, row - over - 10);
    layer.style.setProperty('--fs', `${fs}px`); layer.style.setProperty('--hair', `${Math.min(.95, 12.5 / fs).toFixed(3)}px`);
    all.forEach((a, i) => {
      const y = PAD + row * (i % 4) + (row - over - h) / 2;
      Object.assign(a, { x: a.left ? x : vw - x - w, y, w, h, top: y + over, late: .12 * Math.abs(i % 4 - 1.5) / 1.5 });
      Object.assign(a.el.style, { left: `${a.x}px`, top: `${y}px`, width: `${w}px` });
      a.card.style.height = `${h}px`;
      if (!a.g.art) return;
      // The picture is drawn for the size of the card. 10 is the size of its text.
      const W = Math.round(w / fs * 10 - 25), H = Math.round(h / fs * 10 - 37);
      a.card.querySelector('.art')?.remove();
      a.card.insertAdjacentHTML('beforeend', `<svg class="art" viewBox="0 0 ${W} ${H}">${END_CHARTS[a.g.art[0]](W, H, a.g.art[1])}</svg>`);
      // Inserting an SVG starts its SMIL clock even when the group is hidden.
      // Pause each replacement; wake() starts it when the group arrives.
      a.card.querySelector('.art')?.pauseAnimations?.();
    });

    // The cards of the row go into their group. Telemyr goes to the middle.
    moves = [{ el: nodes.tel, b: T, X: mid.l, Y: mid.t, S: ts, late: 0 }];
    for (const a of all) for (const id of a.g.from) {
      const b = box(nodes[id]), S = Math.min(a.w / (b.r - b.l), a.h / (b.b - b.t));
      moves.push({ el: nodes[id], b, X: a.x + (a.w - (b.r - b.l) * S) / 2, Y: a.top + (a.h - (b.b - b.t) * S) / 2, S, late: a.late, into: a });
    }
    for (const m of moves) m.el.style.transformOrigin = '0 0';

    // One line for each group, the same on both sides. The outer ones turn closest to Telemyr, so that none cross.
    const lines = {}, step = Math.min(30, th * ts / 6);
    all.forEach((a, i) => {
      const n = i % 4, y = Math.round(a.top + a.h / 2) + .5, port = Math.round(vh / 2 + (n - 1.5) * step) + .5, turn = x + w + (half - x - w) * (n % 3 ? .46 : .6);
      const points = [[x + w, y], [turn, y], [turn, port], [half, port]].map(([px, py]) => [a.left ? px : vw - px, py]);
      lines[a.left ? inside(a.g.from[0])[0] : a.g.from[0]] = { points: a.left ? points : points.reverse(), radii: [16, 16] };
    });

    // The two views: the whole row, and the end.
    to = { z: ts, x: vw / 2 - (T.l + T.r) / 2 * ts, y: vh / 2 - (T.t + T.b) / 2 * ts };
    const back = ([px, py]) => [(px - to.x) / to.z, (py - to.y) / to.z];
    bends = Object.entries(wires).map(([name, w]) => {
      w.home = w.pts; w.homeBox = w.box;
      if (!lines[name]) return { w };
      const pts = lay(lines[name].points, lines[name].radii).map(back), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), far = [0];
      for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { w, pts, far, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], out: w.kind === 'go' };
    });
    // Titles, the cards that open a chapter and the label of the line back stay behind.
    fades = [...chapters.filter(c => c.hub).map(c => nodes[c.hub]), ...world.querySelectorAll('.pillow,.say,.over')];
    const rings = new Map([...world.querySelectorAll('.port')].map(p => [`${Math.round(parseFloat(p.style.left))},${Math.round(parseFloat(p.style.top))}`, p]));
    ports = [];
    for (const bend of bends) for (const i of [0, -1]) {
      const at = bend.w.home.at(i), key = at.map(Math.round).join(), p = rings.get(key);
      if (p) { rings.delete(key); ports.push({ el: p, bend, i, at }); }
    }
    side = right; gone = true;
  };

  // t goes from 0 to 1 over the whole end, hold is where the right side of the row stands before it. Gives the view.
  const show = (t, hold, high) => {
    if (!t) {
      if (!gone) {
        gone = true;
        for (const m of moves) { m.el.style.transform = ''; m.el.style.opacity = ''; }
        layer.style.visibility = ''; for (const a of all) wake(a, false);
        for (const f of fades) f.style.opacity = '';
        for (const p of ports) { p.el.style.transform = ''; p.el.style.opacity = ''; }
        for (const { w } of bends) { w.pts = w.home; w.box = w.homeBox; w.alpha = 1; }
      }
      return null;
    }
    if (!from) return null;
    if (!to) {
      const q = smooth(t), z = from.z ** q;
      return { z, x: lerp(hold, from.r, q) - side * z, y: lerp(high, from.y, q) };
    }
    gone = false;
    const out = smooth(t / .55), g = smooth((t - .38) / .45), z0 = from.z ** out, x0 = lerp(hold, from.r, out) - side * z0, y0 = lerp(high, from.y, out);
    const z = lerp(z0, to.z, g), x = lerp(x0, to.x, g), y = lerp(y0, to.y, g);
    for (const m of moves) {
      const k = smooth((t - .38 - m.late) / .34), S = lerp(z0, m.S, k), X = lerp(m.b.l * z0 + x0, m.X, k), Y = lerp(m.b.t * z0 + y0, m.Y, k);
      m.el.style.transform = `translate(${(X - x) / z - m.b.l}px,${(Y - y) / z - m.b.t}px) scale(${S / z})`;
      if (m.into) m.el.style.opacity = 1 - smooth((k - .6) / .35);
    }
    layer.style.visibility = t > .5 ? 'visible' : '';
    for (const a of all) {
      const k = smooth((t - .38 - a.late) / .34), here = smooth((k - .55) / .4);
      a.el.style.opacity = here; a.el.style.transform = here < 1 ? `scale(${lerp(.9, 1, here)})` : '';
      wake(a, here > .5);
    }
    const row = 1 - smooth((t - .3) / .1), there = t > .6;
    for (const f of fades) f.style.opacity = row;
    for (const b of bends) {
      const { w } = b;
      if (!there) { w.pts = w.home; w.box = w.homeBox; w.alpha = row; continue; }
      const k = b.pts ? smooth((t - (b.out ? .89 : .81)) / .11) : 0;
      w.alpha = k ? 1 : 0; b.k = k;
      if (!k) continue;
      w.box = b.box;
      if (k === 1) { w.pts = b.pts; continue; }
      const end = b.far.at(-1) * k, n = b.far.findIndex(d => d >= end), a = b.pts[n - 1], c = b.pts[n], f = (end - b.far[n - 1]) / (b.far[n] - b.far[n - 1] || 1);
      w.pts = [...b.pts.slice(0, n), [lerp(a[0], c[0], f), lerp(a[1], c[1], f)]];
    }
    // The rings stand at the ends of the lines.
    for (const { el, bend, i, at } of ports) {
      if (!there || !bend.pts) { el.style.transform = ''; el.style.opacity = there ? 0 : row; continue; }
      const p = bend.pts.at(i);
      el.style.transform = `translate(${p[0] - at[0]}px,${p[1] - at[1]}px) scale(${.62 / z})`;
      el.style.opacity = i ? smooth((bend.k - .85) / .15) : smooth(bend.k * 8);
    }
    return { x, y, z };
  };
  // On phones the cards stay where they are.
  const clear = () => { layer.style.visibility = ''; for (const a of all) wake(a, false); for (const m of moves) { m.el.style.transform = ''; m.el.style.opacity = ''; } for (const f of fades) f.style.opacity = ''; for (const p of ports) { p.el.style.transform = ''; p.el.style.opacity = ''; } for (const { w } of bends) w.alpha = 1; moves = []; fades = []; bends = []; ports = []; from = null; to = null; gone = true; };
  return { measure, show, clear };
};
