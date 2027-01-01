// Copy Telemyr's exact origami unfolding + counter-rotating 3D logo animation cleanly.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const SVG = 'http://www.w3.org/2000/svg';
  const HALF = 12, NEAR_END = 112, FAR_END = 288, SIDE = 56, PANELS = 3;
  const PANEL = (FAR_END - NEAR_END) / PANELS, CAMERA = 1100;
  const LIGHT = [-0.36, -0.5, 0.79];

  const clamp = t => Math.min(1, Math.max(0, t));
  const spring = t => { const u = clamp(t) - 1; return 1 + 2.1 * u ** 3 + 1.1 * u ** 2; };
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };

  const ARMS = [
    { a: [-HALF, -NEAR_END], b: [HALF, -NEAR_END], dir: [0, -1] },
    { a: [-NEAR_END, HALF - SIDE], b: [-NEAR_END, -HALF - SIDE], dir: [-1, 0] }
  ];

  const armPanels = (arm, time) => {
    const out = [];
    let a = [...arm.a, 0], b = [...arm.b, 0], angle = 0;
    for (let k = 0; k < PANELS; k++) {
      const open = spring(clamp((time - 560 - k * 230) / 1250) ** 1.5);
      angle += (k % 2 ? -1 : 1) * 177 * (1 - open) * Math.PI / 180;
      const step = [arm.dir[0] * Math.cos(angle) * PANEL, arm.dir[1] * Math.cos(angle) * PANEL, Math.sin(angle) * PANEL];
      const c = a.map((v, i) => v + step[i]), d = b.map((v, i) => v + step[i]);
      out.push([a, b, d, c]);
      a = c; b = d;
    }
    return out;
  };

  const secondHalf = (points, angle) => points.map(([x, y, z]) => {
    const along = (y - x) / 2, off = -(x + y) / 2;
    const c = Math.cos(angle), s = Math.sin(angle);
    const off2 = off * c - z * s / Math.SQRT2;
    return [along + off2, off2 - along, off * Math.SQRT2 * s + z * c];
  });

  const tilt = (points, amount) => {
    const ax = 0.95 * amount, ay = -0.75 * amount;
    const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    return points.map(([x, y, z]) => {
      const y1 = y * cx - z * sx, z1 = y * sx + z * cx;
      return [x * cy + z1 * sy, y1, z1 * cy - x * sy];
    });
  };

  const normal = f => {
    const u = f[1].map((v, i) => v - f[0][i]), w = f.at(-1).map((v, i) => v - f[0][i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const len = Math.hypot(...n) || 1;
    return n.map(v => v / len);
  };

  const sheet = svg => {
    const layer = svg.appendChild(document.createElementNS(SVG, 'svg'));
    layer.setAttribute('viewBox', '-288 -288 576 576');
    layer.setAttribute('overflow', 'visible');
    return layer.appendChild(document.createElementNS(SVG, 'g'));
  };

  const extra = svg => { const style = getComputedStyle(svg); return style.stroke === 'none' ? 0 : parseFloat(style.strokeWidth); };

  const unfold = (svg, delay, ink = true) => new Promise(done => {
    const flat = svg.querySelector('use');
    if (!flat) { done(); return; }
    const group = sheet(svg);
    const count = 2 * ARMS.length * PANELS;
    const shapes = Array.from({ length: count }, () => group.appendChild(document.createElementNS(SVG, 'polygon')));
    const flatSide = ARMS.flatMap(arm => armPanels(arm, 1e6)).map(f => Math.sign(normal(f)[2]) || 1);
    group.setAttribute('stroke-width', 2 + extra(svg));
    group.setAttribute('stroke-linejoin', 'round');
    flat.style.visibility = 'hidden';

    const draw = time => {
      const first = ARMS.flatMap((arm, i) => armPanels(arm, time - i * 90));
      const second = ARMS.flatMap((arm, i) => armPanels(arm, time - 45 - i * 90));
      const card = -178 * (1 - spring(clamp((time - 180) / 1000) ** 1.4)) * Math.PI / 180;
      const faces = [...first, ...second.map(f => secondHalf(f, card))].map((s, i) => {
        const face = tilt(s, 1 - smooth((time - 700) / 1750));
        const n = normal(face), front = n[2] * flatSide[i % flatSide.length] >= 0;
        const lit = Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / LIGHT[2];
        const tone = Math.round((front ? 244 : 150) * Math.min(1, 0.22 + 0.78 * lit ** 1.3));
        return { face, tone, z: face.reduce((sum, p) => sum + p[2], 0) / face.length };
      }).sort((p, q) => p.z - q.z);
      faces.forEach(({ face, tone }, i) => {
        const shade = ink ? 254 - tone : tone;
        const color = `rgb(${shade},${shade},${shade})`;
        shapes[i].setAttribute('fill', color);
        shapes[i].setAttribute('stroke', color);
        shapes[i].setAttribute('points', face.map(([x, y, z]) => {
          const k = CAMERA / (CAMERA - z);
          return `${(x * k).toFixed(1)},${(y * k).toFixed(1)}`;
        }).join(' '));
      });
      group.setAttribute('opacity', smooth(time / 220));
    };

    let start;
    const frame = now => {
      start ??= now + delay;
      const time = now - start;
      if (time < 2550) { draw(Math.max(0, time)); requestAnimationFrame(frame); return; }
      group.parentNode.remove();
      flat.style.visibility = '';
      done();
    };
    draw(0);
    requestAnimationFrame(frame);
  });

  const LINES = ARMS.map(({ a, b, dir }) => [a, b, ...[b, a].map(p => p.map((v, i) => v + dir[i] * (FAR_END - NEAR_END)))]);
  const NEAR = 520;
  const flip = (svg, duration) => new Promise(done => {
    const flat = svg.querySelector('use');
    if (!flat) { done(); return; }
    const group = sheet(svg);
    group.setAttribute('fill', 'currentColor');
    const shapes = [1, -1].flatMap(side => LINES.map(line => ({ side, line, el: group.appendChild(document.createElementNS(SVG, 'polygon')) })));
    flat.style.visibility = 'hidden';
    const draw = t => {
      for (const { side, line, el } of shapes) {
        const u = clamp((t - (side < 0 ? 0.12 : 0)) / 0.88);
        const angle = 2 * Math.PI * (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2), c = Math.cos(angle), s = Math.sin(angle);
        el.setAttribute('points', line.map(([x, y]) => {
          const along = side * (x + y) / 2, off = side * (x - y) / 2;
          const k = NEAR / (NEAR - side * off * Math.SQRT2 * s);
          return `${((along + off * c) * k).toFixed(1)},${((along - off * c) * k).toFixed(1)}`;
        }).join(' '));
        el.setAttribute('opacity', (0.5 + 0.5 * Math.abs(c)).toFixed(2));
      }
    };
    let start;
    const frame = now => {
      start ??= now;
      const t = (now - start) / duration;
      if (t < 1) { draw(Math.max(0, t)); requestAnimationFrame(frame); return; }
      group.parentNode.remove();
      flat.style.visibility = '';
      done();
    };
    draw(0);
    requestAnimationFrame(frame);
  });

  const spin = svg => {
    const turn = Math.random() < 0.5 ? -360 : 360;
    return Promise.all([
      flip(svg, 2200),
      svg.animate(
        [{ transform: 'rotate(0deg)' }, { transform: `rotate(${turn}deg)` }],
        { duration: 2200, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }
      ).finished.then(move => move.cancel()).catch(() => {})
    ]);
  };
  const pause = time => new Promise(done => setTimeout(done, time));
  const spinForever = async svg => {
    while (svg.isConnected) {
      await pause(3200 + Math.random() * 4200);
      if (!svg.isConnected || document.hidden) continue;
      await spin(svg);
    }
  };

  document.querySelectorAll('#nav svg.mark').forEach(svg => {
    unfold(svg, 150, true).then(() => spinForever(svg));
  });
}
