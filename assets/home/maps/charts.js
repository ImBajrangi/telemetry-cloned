// The pictures on the cards at the end of an application (gather.js), drawn as finely as slide 18 of the sales deck: lines
// of 1.25px, light surfaces, fine stripes for what goes away, rings instead of dots, a lot of air. Never a solid block of
// blue or black. Every group has a picture that fits what it is about. The data stands in groups.js.
// END_CHARTS[name](W, H, data) draws one, W by H, where 10 is the size of the text. Classes say how it appears:
// draw (a line), grow (a column), wipe (from the left), pop, soon. A moving mark is `run(path, seconds, start)`.
{
  const n1 = v => +v.toFixed(1), sum = list => list.reduce((a, b) => a + b, 0), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const text = (x, y, words, cls = '', i = 0) => `<text x="${n1(x)}" y="${n1(y)}" class="${cls}" style="--i:${n1(i)}">${words}</text>`;
  const pair = (l, r, y, name, figure, i) => text(l, y, name, 'soft soon', i) + text(r, y, figure, 'fin soon', i);
  const rect = (x, y, w, h, cls = '', i = 0, r = 0, more = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(Math.max(0, h))}" rx="${r}" class="${cls}" style="--i:${n1(i)}" ${more}/>`;
  const line = (d, cls = '', i = 0) => `<path d="${d}" pathLength="1" class="line ${cls}" style="--i:${n1(i)}"/>`;
  // A dashed line keeps its own dashes, so it comes in as a whole.
  const dashed = (d, cls = 's3', i = 0) => `<path d="${d}" class="line dash ${cls} soon" style="--i:${n1(i)}"/>`;
  const area = (d, cls = '', i = 0) => `<path d="${d}" class="${cls}" style="--i:${n1(i)}"/>`;
  const tick = (x, y, x2, y2, cls = '', i = 0) => `<path d="M${n1(x)} ${n1(y)}L${n1(x2)} ${n1(y2)}" class="line ${cls}" style="--i:${n1(i)}"/>`;
  const ring = (x, y, cls = 's1', i = 0, r = 2.7) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="line ring ${cls} pop" style="--i:${n1(i)}"/>`;
  const halo = (x, y) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="8" class="line go halo"/>`;
  // Figures on a flow stand on a white label.
  const pill = (x, y, words, i = 0) => { const w = words.length * 5.6 + 9; return `<g class="pop" style="--i:${n1(i)}">${rect(x - w / 2, y - 7, w, 14, 'white', i, 7)}<text x="${n1(x)}" y="${n1(y + 3.5)}" class="mid">${words}</text></g>`; };
  // Fine stripes: what goes away. The name is the same in every picture, and so is the drawing.
  const stripes = '<defs><pattern id="stripes" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M.4 0V3.2" class="line s2 stripe"/></pattern></defs>', STRIPED = 'fill="url(#stripes)"';
  const away = d => `<path d="${d}" ${STRIPED}/>`;
  const straight = points => points.map(q => q.map(n1).join(' ')).join('L');
  // A soft curve through points.
  const curve = points => points.map(([x, y], i) => { if (!i) return `${n1(x)} ${n1(y)}`; const [a, b] = points[i - 1], m = n1((a + x) / 2); return `C${m} ${n1(b)} ${m} ${n1(y)} ${n1(x)} ${n1(y)}`; }).join('');
  const band = (top, low) => `M${curve(top)}L${curve([...low].reverse())}Z`;
  // The same "random" numbers every time.
  const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // The days between the figures we have, as uneven as real ones.
  const daily = (list, per, rough, seed) => { const r = dice(seed), all = Math.max(...list); return list.flatMap((v, i) => i === list.length - 1 ? [v] : Array.from({ length: per }, (_, k) => v + (list[i + 1] - v) * k / per + (k ? (r() - .5) * rough * all : 0))); };
  const run = (path, seconds, start = 0, mark = '<circle r="2.7" class="line ring go"/>') => still ? '' : `<g class="soon" style="--i:8">${mark}<animateMotion dur="${seconds}s" begin="${-start}s" repeatCount="indefinite" path="${path}"/></g>`;
  // Names under a picture, spread over its width.
  const foot = (W, H, names) => names.map((name, i) => text(names.length === 1 ? 0 : W * i / (names.length - 1), H - 2, name, `soft soon ${i ? i === names.length - 1 ? 'fin' : 'mid' : ''}`, i)).join('');
  const under = (x, H, name, figure, i, cls = 'mid') => `<text x="${n1(x)}" y="${H - 2}" class="${cls} soon" style="--i:${n1(i)}"><tspan class="soft">${name}</tspan> ${figure}</text>`;
  const TONES = ['s1', 's2', 'go', 's3'];

  window.END_CHARTS = {
    // Channels over a year, one fine line for every €50k a month. Each channel runs out to its name.
    // [[name, figure, value, [12 shares of today]]]
    flow(W, H, list) {
      const X = W * .4, R = W * .54, step = H / list.length, all = sum(list.map(l => l[2])), gap = 5, k = (H - 6 - gap * 3) / all / 1.03, months = list[0][3].length;
      const tops = Array.from({ length: months }, (_, m) => { const v = list.map(l => l[2] * l[3][m] * k); let y = (H - sum(v) - gap * 3) / 2; return v.map(h => { const t = y; y += h + gap; return [t, h]; }); });
      return list.map((l, i) => {
        const lines = Math.round(l[2] / 50), to = Math.min(1.7, 17 / lines);
        return Array.from({ length: lines }, (_, j) => line(`M${curve([...tops.map((t, m) => [X * m / (months - 1), t[i][0] + t[i][1] * (j + .5) / lines]), [R, step * (i + .5) + (j - (lines - 1) / 2) * to]])}`, `draw ${i ? i % 2 ? 's2' : 's1' : 'go'}`, i * 2 + j / 3)).join('') + pair(R + 7, W, step * (i + .5) + 3.5, l[0], l[1], i + 3);
      }).join('');
    },
    // One amount that splits up. What we look for is green, the rest is striped. [[name, figure, value, green]]
    split(W, H, list) {
      const all = sum(list.map(l => l[2])), R = W * .44, gap = 4, room = H - gap * (list.length - 1) - 2;
      let from = (H - room) / 2, to = 1;
      return `${stripes}<g class="wipe">${list.map(l => {
        const h = room * l[2] / all, a = from, b = to, d = band([[0, a], [R, b]], [[0, a + h], [R, b + h]]);
        from += h; to += h + gap; l.y = b + h / 2;
        return (l[3] ? area(d, 'go-half') : away(d)) + tick(R, b, R, b + h, 's1');
      }).join('')}${tick(0, (H - room) / 2, 0, (H + room) / 2, 's1')}</g>` + list.map((l, i) => pair(R + 9, W, l.y + 3.5, l[0], l[1], i + 3)).join('');
    },
    // Every style is a fine line, from the most stock to the least. 14 of them have more on the way.
    skyline(W, H, { names }) {
      const N = 70, high = H - 17, r = dice(7);
      return Array.from({ length: N }, (_, i) => {
        const v = Math.max(.05, Math.exp(-i / 21) * (.7 + r() * .16)), x = W * (i + .5) / N, y = high * (1 - v), more = i % 5 === 2;
        return tick(x, high, x, y, `grow ${more || i < 22 ? 's1' : 's2'}`, i / 7) + (more ? tick(x, y - 2.4, x, Math.max(0, y - 8 - r() * 11), 'go grow', i / 7 + 6) : '');
      }).join('') + foot(W, H, names);
    },
    // A dial of fine lines, shared out. [[name, figure, share of the largest]]
    rings(W, H, list) {
      const N = 80, R = H / 2 - 1, cx = R + 1, cy = H / 2, all = sum(list.map(l => l[2])), ends = list.map((_, i) => Math.round(N * sum(list.slice(0, i + 1).map(l => l[2])) / all));
      const at = (t, r) => [cx + r * Math.sin(t), cy - r * Math.cos(t)];
      return `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(R)}" class="line rail"/>`
        + Array.from({ length: N }, (_, i) => { const t = Math.PI * 2 * (i + .5) / N, part = ends.findIndex(e => i < e); return tick(...at(t, R - 4), ...at(t, R - 13), `${TONES[part]} soon`, i / 7); }).join('')
        + `<g>${tick(cx, cy - 2.7, cx, cy - R + 17, 'go soon', 8)}${ring(cx, cy, 'go', 8)}${still ? '' : `<animateTransform attributeName="transform" type="rotate" from="0 ${n1(cx)} ${n1(cy)}" to="360 ${n1(cx)} ${n1(cy)}" dur="28s" repeatCount="indefinite"/>`}</g>`
        + list.map(([name, figure], i) => { const y = H * (i + .5) / list.length; return tick(cx * 2 + 14, y, cx * 2 + 23, y, `${TONES[i]} soon`, i + 2) + pair(cx * 2 + 29, W, y + 3.5, name, figure, i + 3); }).join('');
    },
    // A year of sales, and what comes next: a fan of what can happen, with the plan in the middle.
    ahead(W, H, { past, next, now, then }) {
      const top = Math.max(...past, next) * 1.14, low = Math.min(...past) * .72, y = v => 14 + (H - 16) * (1 - (v - low) / (top - low)), X = W * .66, E = W - 3, v = daily(past, 4, .05, 17);
      const points = v.map((p, i) => [X * i / (v.length - 1), y(p)]), P = points.at(-1);
      const fan = [.13, .07].map((s, i) => area(`M${straight([P, [E, y(next * (1 + s))], [E, y(next * (1 - s))]])}Z`, `${['under', 'go-half'][i]} soon`, 5 + i)).join('');
      return `<g class="wipe">${area(`M${straight(points)}V${H}H0Z`, 'under')}</g>${line(`M${straight(points)}`, 'draw s1')}${fan}${dashed(`M${straight([P, [E, y(next)]])}`, 'go', 7)}`
        + tick(P[0], P[1], P[0], H, 's2 soon', 5) + ring(...P, 's1', 5) + halo(E, y(next)) + ring(E, y(next), 'go', 9)
        + text(P[0] - 6, H - 6, now, 'fin soon', 5) + text(W, Math.max(9, y(next * 1.13) - 4), then, 'fin soon', 9);
    },
    // Money in the bank, and the week it is lowest.
    dip(W, H, { weeks, low, label, names }) {
      const high = H - 17, v = daily(weeks, 4, .045, 29), y = p => 3 + (high - 5) * (1 - (p - 44) / 58), at = i => W * i / (v.length - 1), p = v.map((q, i) => [at(i), y(i === low * 4 ? q : Math.max(q, weeks[low] + 2))]), [x, q] = p[low * 4];
      return `<g class="wipe">${area(`M${straight(p)}V${n1(high)}H0Z`, 'under')}</g>${line(`M${straight(p)}`, 'draw s1')}` + tick(x, q, x, high, 's2 soon', 6) + halo(x, q) + ring(x, q, 'go', 8) + text(x + 7, high - 4, label, 'soon', 9) + foot(W, H, names);
    },
    // Weeks of this year as thin columns, and last year as a dashed line.
    weeks(W, H, { now, before, names }) {
      const top = Math.max(...now, ...before) * 1.03, high = H - 17, s = W / now.length, y = v => high * (1 - v / top), last = now.length - 1;
      return now.map((v, i) => rect(s * (i + .5) - 2, y(v), 4, high - y(v), `grow ${i === last ? 'go' : 's1'}`, i, 0)).join('')
        + dashed(before.map((v, i) => `${i ? 'V' : 'M0 '}${n1(y(v))}H${n1(s * (i + 1))}`).join(''), 's3', 6) + foot(W, H, names);
    },
    // Shipments from their ports to us, as far as they are. [[port, how far]]
    route(W, H, { stops }) {
      const base = H - 21, E = W - 3, turn = W - 17, X = [5, .27, .455, .615, .765].map((v, i) => i ? v * W : v), lane = i => 5 + i * (base - 14) / 4, mid = lane(2), r = 6;
      return stops.map(([name, far], i) => {
        const x = X[i], y = lane(i), at = x + r + (turn - r - x - r) * far, down = Math.sign(mid - y);
        const rest = `M${n1(at)} ${n1(y)}` + (down ? `H${n1(turn - r)}q${r} 0 ${r} ${r * down}V${n1(mid - r * down)}q0 ${r * down} ${r} ${r * down}H${n1(E)}` : `H${n1(E)}`);
        return dashed(rest, 's2', i + 3) + line(`M${n1(x)} ${n1(base)}V${n1(y + r)}q0 ${-r} ${r} ${-r}H${n1(at)}`, 'draw s1', i * 1.4) + ring(x, base, 's1', i * 1.4) + ring(at, y, 'go', i * 1.4 + 11)
          + text(i ? x : 0, H - 2, name, `soft ${i ? 'mid' : ''} soon`, i * 1.4);
      }).join('') + halo(E, mid) + ring(E, mid, 's1', 4);
    },
    // How long the stock lasts, shop by shop: a fine line for every second day. [[name, weeks, refill in week]]
    lasts(W, H, list) {
      const X = 58, N = 10, D = 4, s = (W - X - 46) / N, h = H / list.length;
      return list.map(([name, weeks, refill], r) => text(0, h * (r + .5) + 3.5, name, 'soft soon', r) + text(W, h * (r + .5) + 3.5, `${weeks} weeks`, 'fin soon', r + 3)
        + Array.from({ length: N * D }, (_, i) => { const w = Math.floor(i / D), x = X + s * (i + .5) / D, half = w === refill ? h * .4 : h * .26; return tick(x, h * (r + .5) - half, x, h * (r + .5) + half, `soon ${w === refill ? 'go' : w < weeks ? 's1' : 'rail'}`, r + i * .2); }).join('')).join('');
    },
    // The life of each product: it grows, it peaks, it ends. The next one is about to start.
    lives(W, H, { names }) {
      const base = H - 17, hill = (c, w, h) => { const p = []; for (let i = 0; i <= 36; i++) { const x = c - w + 2 * w * i / 36; if (x >= 0 && x <= W) p.push([x, base - h * Math.exp(-(((x - c) / w * 2.3) ** 2))]); } return p; };
      const list = [[W * .1, W * .26, .6, 's2', 'under'], [W * .28, W * .27, .95, 's1', 'under'], [W * .47, W * .27, .74, 's1', 'under'], [W * .82, W * .24, 1, 'go', 'go-half']], now = W * .6;
      const hills = list.map(([c, w, h]) => hill(c, w, base * h * .94));
      return list.map(([, , , , fill], i) => `<g class="wipe" style="--i:${i * 2}">${area(`M${straight(hills[i])}L${n1(hills[i].at(-1)[0])} ${n1(base)}L${n1(hills[i][0][0])} ${n1(base)}Z`, fill)}</g>`).join('')
        + list.map(([, , , cls], i) => line(`M${straight(hills[i])}`, `draw ${cls}`, i * 2)).join('')
        + dashed(`M${n1(now)} 5V${n1(base)}`, 's3', 6) + ring(now, 2.7, 's3', 7) + foot(W, H, [names[0], names[2]]) + text(now, H - 2, names[1], 'soft mid soon', 2);
    },
    // Stock that runs out, and the new buy that lands just before. { stock, buy }: units by week.
    runs(W, H, { stock, buy, out, add, names }) {
      const top = Math.max(...stock, ...buy.map(b => b[1])), high = H - 17, N = 7, E = W - 3, x = w => E * w / N, y = v => high - (high - 15) * Math.max(0, v) / top;
      const days = (list, from, seed) => { const v = daily(list, 5, .05, seed); return v.map((q, i) => [x(from + i / 5), y(q)]); };
      const s = days(stock, 0, 5), b = days(buy.map(q => q[1]), buy[0][0], 41), at = b[0][0];
      return `<g class="wipe">${area(`M${straight(s)}L0 ${n1(high)}Z`, 'under')}</g><g class="wipe" style="--i:7">${area(`M${straight(b)}V${n1(high)}H${n1(at)}Z`, 'go-half')}</g>`
        + line(`M${straight(s)}`, 'draw s1') + tick(at, high, at, b[0][1], 'go grow', 6) + line(`M${straight(b)}`, 'draw go', 7) + ring(...s.at(-1), 's1', 8) + ring(...b[0], 'go', 8)
        + text(at - 7, 9, out, 'fin soon', 5) + text(W, 9, add, 'fin soon', 9) + foot(W, H, names);
    },
    // A shirt for every size, as full as its stock. [[size, units, share]]
    sizes(W, H, list) {
      const s = W / list.length, base = H - 18, shirt = 'M7 1C8 3.4 16 3.4 17 1L24 5L21.4 11L18.4 9.6V24H5.6V9.6L2.6 11L0 5Z';
      return list.map(([name, units, share], i) => {
        const k = Math.min(base / 25, s / 27) * (.78 + i * .05), x = s * (i + .5) - 12 * k, y = base - 24 * k, id = `size-${i}`, go = share === 1, level = 24 - 23 * share;
        return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${k.toFixed(3)})"><clipPath id="${id}"><path d="${shirt}"/></clipPath><g clip-path="url(#${id})"><g class="rise" style="--i:${i + 3}">${rect(0, level, 24, 24, go ? 'go-half' : 'under', i + 3)}${go ? '' : `<path d="M0 ${n1(level)}H24" class="line s2" vector-effect="non-scaling-stroke"/>`}</g></g>`
          + `<path d="${shirt}" pathLength="1" class="line draw ${go ? 'go' : 's1'}" style="--i:${i};stroke-width:calc(var(--hair,.8px)/${k.toFixed(3)})"/></g>` + under(s * (i + .5), H, name, units, i + 3);
      }).join('');
    },
    // Names that come in messy and go out in rows.
    tidy(W, H, { names }) {
      const high = H - 19, C = 24, R = Math.max(5, Math.round(high / 9)), r = dice(11); let out = '';
      for (let c = 0; c < C; c++) for (let q = 0; q < R; q++) {
        const messy = Math.max(0, 1 - c / C / .54) ** .8, x = W * (c + .5) / C + (r() - .5) * 20 * messy, y = Math.min(high - 3, Math.max(3, high * (q + .5) / R + (r() - .5) * 26 * messy)), a = (r() - .5) * Math.PI * messy * 1.7, l = 3.1;
        out += tick(Math.max(3, x) - l * Math.cos(a), y - l * Math.sin(a), Math.max(3, x) + l * Math.cos(a), y + l * Math.sin(a), `soon ${c / C > .54 ? (c * 7 + q * 3) % 17 === 0 ? 'go' : 's1' : r() > .5 ? 's3' : 's2'}`, c / 3);
      }
      return out + foot(W, H, names);
    },
    // One fine line for every shop, around a circle for every group. [[name, shops]]
    shops(W, H, list) {
      const top = Math.max(...list.map(l => l[1])), high = H - 17, k = (high / 2 - 1) / top, size = list.map(l => Math.max(27, l[1] * k + 3)), gap = (W - 2 * sum(size)) / list.length;
      let x = 0;
      return list.map(([name, shops], g) => {
        const c = x + gap / 2 + size[g], R = Math.max(9, shops * k), cy = high / 2, go = shops === top; x += gap + 2 * size[g];
        return `<g>${Array.from({ length: shops }, (_, i) => { const t = Math.PI * 2 * i / shops, a = Math.sin(t), b = -Math.cos(t), l = 4.5; return tick(c + a * (R - l), cy + b * (R - l), c + a * R, cy + b * R, `soon ${go ? 'go' : g === 3 ? 's2' : 's1'}`, g * 2 + i / 12); }).join('')}${still ? '' : `<animateTransform attributeName="transform" type="rotate" from="0 ${n1(c)} ${n1(cy)}" to="${g % 2 ? 360 : -360} ${n1(c)} ${n1(cy)}" dur="${40 + g * 9}s" repeatCount="indefinite"/>`}</g>`
          + under(c, H, name, shops, g * 2 + 3);
      }).join('');
    },
    // A price that goes down in steps, and the price it started from. [[price, why, height]]
    steps(W, H, list) {
      const s = W / list.length, high = H - 17, y = v => 14 + (high - 18) * (1 - v), last = list.length - 1, E = W - 3;
      const path = list.map(([, , v], i) => `${i ? 'V' : 'M0 '}${n1(y(v))}H${n1(i === last ? E : s * (i + 1))}`).join('');
      return `${stripes}<g class="wipe">${list.map(([, , v], i) => (i ? rect(s * i, y(list[0][2]), (i === last ? E : s * (i + 1)) - s * i, y(v) - y(list[0][2]), '', 0, 0, STRIPED) : '') + rect(s * i, y(v), (i === last ? E : s * (i + 1)) - s * i, high - y(v), i === last ? 'go-half' : 'under')).join('')}</g>`
        + dashed(`M${n1(s)} ${n1(y(list[0][2]))}H${n1(E)}`, 's3', 3) + line(path, 'draw s1') + ring(E, y(list[last][2]), 'go', 9)
        + list.map(([price, why], i) => (i ? pill(s * i + 24, y(list[i][2]) - 11, price, i * 2 + 2) : text(0, y(list[0][2]) - 5, price, 'soon', 2)) + text(s * i, H - 2, why, 'soft soon', i * 2 + 2)).join('');
    },
    // The orders in the warehouse: one line for each, on a pile for every step. [[step, orders]]
    belt(W, H, { stops }) {
      const high = H - 20, s = W / stops.length, top = Math.max(...stops.map(l => l[1])), gap = (high - 2) / (top - 1), wide = 17;
      return stops.map(([name, orders], i) => {
        const x = s * (i + .5), last = i === stops.length - 1;
        return Array.from({ length: orders }, (_, k) => tick(x - wide, high - k * gap, x + wide, high - k * gap, `${last ? 'go' : k === orders - 1 ? 's1' : 's2'} soon`, i * 2 + k / 2)).join('') + text(x, H - 2, name, 'soft mid soon', i * 1.5);
      }).join('') + stops.slice(1).map(([, orders], i) => {
        // One order after the other goes to the next pile.
        const a = [s * (i + .5), high - (stops[i][1] - 1) * gap], b = [s * (i + 1.5), high - orders * gap], y = Math.min(a[1], b[1]) - 7;
        return still ? '' : `<g class="soon" style="--i:14"><path d="M${-wide} 0H${wide}" class="line ${i === stops.length - 2 ? 'go' : 's1'}"/><animateMotion dur="6s" begin="${i * 2}s" repeatCount="indefinite" calcMode="spline" keyPoints="0;0;1;1" keyTimes="0;.1;.42;1" keySplines=".4 0 .2 1;.4 0 .2 1;.4 0 .2 1" path="M${straight([a])}C${n1(a[0])} ${n1(y)} ${n1(b[0])} ${n1(y)} ${straight([b])}"/></g>`;
      }).join('');
    },
    // Many shops come in, some of them buy. [[name, count]]
    funnel(W, H, list) {
      const high = H - 17, s = W / list.length, top = list[0][1], cy = high / 2, half = v => 8 + (cy - 8) * v / top;
      const edge = (sign, share) => [[0, cy + sign * half(top) * share], ...list.flatMap(([, v], i) => [[s * (i + .24), cy + sign * half(v) * share], [s * (i + .76), cy + sign * half(v) * share]]), [W, cy + sign * half(list.at(-1)[1]) * share]];
      return `<g class="wipe">${[[1, 'under'], [.7, 'go-half'], [.4, 'go']].map(([share, cls]) => area(band(edge(-1, share), edge(1, share)), cls)).join('')}${list.map(([, v], i) => tick(s * (i + .5), cy - half(v), s * (i + .5), cy + half(v), 'cut')).join('')}</g>`
        + list.map(([name, v], i) => pill(s * (i + .5), cy, String(v), i * 3 + 3) + text(s * (i + .5), H - 2, name, 'soft mid soon', i * 3 + 2)).join('');
    },
    // Streets, and the way to the door.
    map(W, H, { names }) {
      const high = H - 17, X = [.06, .19, .33, .47, .6, .74, .88].map(v => v * W), Y = [.16, .5, .84].map(v => v * high), here = [X[4], n1(Y[1] - 8)];
      const been = `M${n1(X[0])} ${n1(Y[2])}H${n1(X[2] - 5)}q5 0 5 -5V${n1(Y[1] + 5)}q0 -5 5 -5H${n1(X[4] - 5)}q5 0 5 -5V${here[1]}`, rest = `V${n1(Y[0] + 5)}q0 -5 5 -5H${n1(X[6])}`;
      return `<g class="soon">${X.map(x => tick(x, 0, x, high, 'rail')).join('')}${Y.map(y => tick(0, y, W, y, 'rail')).join('')}${tick(W * .26, 0, W * .7, high, 'rail')}</g>`
        + dashed(`M${n1(here[0])} ${here[1]}${rest}`, 's2', 2) + line(been, 'draw s1', 2) + ring(X[0], Y[2], 's1', 2) + ring(X[6], Y[0], 's1', 4) + halo(...here) + ring(...here, 'go', 14) + foot(W, H, names);
    },
    // Parcels that leave one place for many.
    arcs(W, H, { names }) {
      const high = H - 17, r = dice(23), from = [3, high - 3], N = 18;
      const ends = Array.from({ length: N }, (_, i) => [W * (.17 + .81 * (i + .5) / N), high * (.36 + .56 * r())]);
      const paths = ends.map(([x, y]) => `M${from.join(' ')}Q${n1((from[0] + x) / 2)} ${n1(y - high * (.45 + x / W * .75))} ${n1(x)} ${n1(y)}`), go = i => i % 5 === 3;
      return paths.map((p, i) => line(p, `draw ${go(i) ? 'go' : i % 2 ? 's1' : 's2'}`, i * .5)).join('') + ends.map(([x, y], i) => ring(x, y, go(i) ? 'go' : i % 2 ? 's1' : 's2', i * .5 + 8, 2)).join('')
        + paths.filter((_, i) => i % 3 === 0).map((p, i) => run(p, 4 + i * .6, i * .9, '<path d="M-3 0H3" class="line s3"/>').replace('<animateMotion ', '<animateMotion rotate="auto" ')).join('') + ring(...from, 's1') + foot(W, H, names);
    },
    // Blocks as large as their share. [[name, figure, value]]: the first stands alone, the others share what is left.
    blocks(W, H, list) {
      const put = [], fill = (items, x, y, w, h) => {
        if (items.length === 1) return void put.push([x, y, w, h]);
        const share = items[0][2] / sum(items.map(l => l[2]));
        // Every block needs room for its two words.
        if (w * share > 62 && w * (1 - share) > 62) { put.push([x, y, w * share, h]); fill(items.slice(1), x + w * share, y, w * (1 - share), h); } else { put.push([x, y, w, h * share]); fill(items.slice(1), x, y + h * share, w, h * (1 - share)); }
      };
      fill(list, 0, 0, W + 3, H + 3);
      return list.map(([name, figure], i) => {
        const [x, y, w, h] = put[i], one = h < 34, tone = i ? 'under' : 'go-half';
        return `<g class="wipe" style="--i:${i * 1.5}">${rect(x, y, w - 3, h - 3, tone)}</g>` + tick(x, y, x, y + h - 3, 's1 grow', i * 1.5) + (one ? text(x + 6, y + h / 2 + 2, name, 'soon', i + 3) + text(x + w - 9, y + h / 2 + 2, figure, 'fin soon', i + 3)
          : text(x + 6, y + 13, name, 'soon', i + 3) + text(x + 6, y + h - 9, figure, 'soon', i + 3));
      }).join('');
    },
    // One ring for every message. The full ones have an answer.
    dots(W, H, { all, done, names }) {
      const high = H - 17, R = Math.max(5, Math.floor(Math.sqrt(all * high / W))), C = Math.ceil(all / R), sx = W / C, sy = high / R, r = n1(Math.min(sx, sy) * .3);
      return Array.from({ length: all }, (_, i) => { const c = Math.floor(i / R), q = i % R, near = i < done && i > done - 9; return `<circle cx="${n1(sx * (c + .5))}" cy="${n1(sy * (q + .5))}" r="${r}" class="line ring pop ${i >= done ? 'rail' : near ? 'go full blink' : 's1 full'}" style="--i:${n1(c / 4 + (near ? i - done + 9 : 0))}"/>`; }).join('') + foot(W, H, names);
    },
    // Two lists that must fit. Two lines find no partner.
    match(W, H, { names }) {
      const N = 44, high = H - 17, r = dice(3), a = 14, b = high - 14, open = [13, 30];
      return Array.from({ length: N }, (_, i) => {
        const x = W * (i + .5) / N, alone = open.includes(i), to = W * (i - i % 4 + [2, 0, 3, 1][i % 4] + .5) / N, h = 5 + r() * 9, m = n1((a + b) / 2);
        return tick(x, a - h, x, a, `${alone ? 'go' : 's1'} soon`, i / 5)
          + (alone ? halo(x, a + 6) + ring(x, a + 6, 'go', i / 5 + 6) : line(`M${n1(x)} ${a}C${n1(x)} ${m} ${n1(to)} ${m} ${n1(to)} ${n1(b)}`, 'draw s2', i / 5 + 2) + tick(to, b, to, b + h, 's1 soon', i / 5 + 3));
      }).join('') + foot(W, H, names);
    },
    // Over and under the plan. [[name, difference]]
    gaps(W, H, list) {
      const top = Math.max(...list.map(l => Math.max(0, l[1]))), low = Math.max(...list.map(l => Math.max(0, -l[1]))), high = H - 17, k = (high - 26) / (top + low), y0 = 13 + top * k, s = W / list.length;
      return stripes + list.map(([name, v], i) => {
        const x = s * (i + .5), h = Math.max(3, Math.abs(v) * k), up = v > 0, half = s * .2, y = up ? y0 - h : y0;
        return rect(x - half, y, half * 2, h, up ? 'go-half grow' : 'fall', i * 2, 0, up ? '' : STRIPED) + tick(x - half, up ? y : y + h, x + half, up ? y : y + h, `${up ? 'go' : 's1'} soon`, i * 2 + 3)
          + text(x, up ? y0 - h - 5 : y0 + h + 11, `${up ? '+' : '−'}€${Math.abs(v)}k`, 'mid soon', i * 2 + 3) + text(x, H - 2, name, 'soft mid soon', i);
      }).join('') + tick(0, y0, W, y0, 's3');
    },
    // What is spent day by day, against the budget. What goes over it is striped.
    spent(W, H, { days, plan, over, names }) {
      const high = H - 17, top = days.at(-1) * 1.2, y = v => high * (1 - v / top), s = W / days.length, first = days.findIndex(v => v > plan), stairs = (list, from) => list.map((v, i) => `${i ? 'V' : ''}${n1(y(v))}H${n1(s * (from + i + 1))}`).join('');
      return `${stripes}<g class="wipe">${area(`M0 ${stairs(days.map(v => Math.min(v, plan)), 0)}V${n1(high)}H0Z`, 'under')}${away(`M${n1(s * first)} ${stairs(days.slice(first), first)}V${n1(y(plan))}H${n1(s * first)}Z`)}</g>`
        + dashed(`M0 ${n1(y(plan))}H${W}`, 's3', 6) + line(`M0 ${stairs(days, 0)}`, 'draw s1') + ring(W, y(days.at(-1)), 'go', 14) + text(0, y(plan) - 5, over, 'soon', 7) + foot(W, H, names);
    }
  };
  // How the pictures look and appear. They wait until the card has the class `on`.
  window.END_CHARTS.css = `
  .group svg.art{display:block;flex:1;min-height:0;width:calc(100% - 2.5em);margin:0 1.25em 1em;overflow:visible}
  .art text{font-size:10px;letter-spacing:-.01em;fill:var(--ink)}
  .art .soft{fill:var(--chart-text)}.art .fin{text-anchor:end}.art .mid{text-anchor:middle}.art .white{fill:#fff}
  /* Only the approved chart colours (chart-colours.css) */
  .art .s1{fill:var(--science-blue)}.art .s2{fill:var(--science-blue-60)}.art .s3{fill:var(--black-soft)}
  .art .go{fill:var(--chart-go)}.art .go-half{fill:var(--inch-worm-50)}.art .under{fill:var(--chart-under)}
  /* --hair is 1.25px on the screen, and a little less on very small cards (gather.js). */
  .art .line{fill:none;stroke-width:var(--hair,.8px);stroke-linecap:butt;stroke-linejoin:round}
  .art .line.s1{stroke:var(--chart)}.art .line.s2{stroke:var(--chart-before)}.art .line.s3{stroke:var(--chart-plan)}.art .line.go{stroke:var(--chart-go)}.art .line.rail{stroke:var(--chart-rest)}.art .line.cut{stroke:#fff}
  .art .dash{stroke-dasharray:2.6 2.6}.art .stripe{stroke-width:.5px}.art .ring{fill:#fff}.art .ring.full{fill:var(--chart-under)}.art .halo{opacity:0}
  @media(prefers-reduced-motion:no-preference){
    .art .draw{stroke-dasharray:1.001;stroke-dashoffset:1.001}.art .pop,.art .soon{opacity:0}.art .pop{transform-box:fill-box;transform-origin:50% 50%}
    .art .grow{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0)}.art .fall{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(0)}.art .rise{transform:translateY(100%);transform-box:fill-box}
    .art .wipe{clip-path:inset(-20% 100% -20% 0)}
    .on .art *{animation-delay:calc(var(--i,0)*70ms)}
    .on .art .draw{animation:art-draw 1.3s cubic-bezier(.4,0,.2,1) calc(var(--i,0)*70ms) forwards}
    .on .art .grow,.on .art .fall{animation:art-grow .7s cubic-bezier(.2,.8,.2,1) calc(var(--i,0)*70ms) forwards}
    .on .art .rise{animation:art-rise 1.1s cubic-bezier(.2,.8,.2,1) calc(var(--i,0)*70ms) forwards}
    .on .art .wipe{animation:art-wipe 1.3s cubic-bezier(.4,0,.2,1) calc(var(--i,0)*70ms) forwards}
    .on .art .soon{animation:art-late .5s ease-out calc(var(--i,0)*70ms + .3s) forwards}
    .on .art .pop{animation:art-pop .5s cubic-bezier(.2,.8,.2,1) calc(var(--i,0)*70ms) forwards}
    .on .art .pop.blink{animation:art-pop .5s cubic-bezier(.2,.8,.2,1) calc(var(--i,0)*70ms) forwards,art-blink 2.6s ease-in-out calc(var(--i,0)*70ms + 1.4s) infinite}
    .on .art .halo{transform-box:fill-box;transform-origin:50% 50%;animation:art-halo 2.2s ease-out infinite}
  }
  @keyframes art-draw{to{stroke-dashoffset:0}}
  @keyframes art-grow{to{transform:none}}
  @keyframes art-rise{to{transform:none}}
  @keyframes art-wipe{to{clip-path:inset(-20% -5% -20% 0)}}
  @keyframes art-late{to{opacity:1}}
  @keyframes art-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
  @keyframes art-blink{0%,100%{opacity:1}50%{opacity:.35}}
  @keyframes art-beat{0%,100%{transform:none}50%{transform:scale(1.45)}}
  @keyframes art-halo{from{transform:scale(.35);opacity:.9}to{transform:scale(1.4);opacity:0}}`;
}
