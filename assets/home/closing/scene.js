// Let's talk: the scene that grows behind the words (join.js). A dark room seen through frosted
// glass, with narrow, dark blue, slanted flashes of light in it, as in the opening scene (strobes.js). In front of the glass floats our
// logo in glass with green liquid. Its four lines turn, each on its own, and blink on and off one after the other, as in Why us.
// lines.mp4 holds one loop as two grey pictures side by side: the light of the green liquid, and
// the light of the room on the glass. Light adds up, so each is turned up or down here. No line
// leaves its own quarter of the picture, so each has its own switch. lines.webp is the first
// moment of it: for a start, for phones that save power, and for people who ask for less motion.
(() => {
  'use strict';

  const container = document.querySelector('[data-join]');
  const canvas = container && container.querySelector('.join__scene');
  const video = container && container.querySelector('.join__turn');
  if (!canvas || !video) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const CYCLE = 13;              // seconds from one switch-on to the next
  const BLINKS = [[0.35, 0.07], [0.02, 0.11], [0.6, 0.08], [0.1, 0.17], [0.8, 0.1], [0.45, 0.12], [1, 0.55]];   // brightness, seconds, as in why.js
  const SWITCHES = [[0.5, 10], [1.1, 10.5], [1.7, 11], [2.3, 11.5]];   // when each line goes on and off: top, right, bottom, left
  // The room's lights: where each falls (0 to 1 across), its slant, its width, and when it flashes in its own loop (seconds).
  const BEAMS = [
    { at: 0.14, slant: 0.55, width: 0.085, loop: 7.3, flashes: [0.6, 1.05, 4.9] },
    { at: 0.88, slant: -0.6, width: 0.07, loop: 9.1, flashes: [2.4, 6.2, 6.7] },
    { at: 0.56, slant: 0.35, width: 0.1, loop: 11.7, flashes: [3.6, 8.8] },
  ];

  const VERTEX = 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  // Which line is this? p is the place from the middle of the logo. How bright that line is now.
  const POWER = `
uniform vec4 power;
float lit(vec2 p){ return abs(p.y) > abs(p.x) ? (p.y > 0. ? power.x : power.z) : (p.x > 0. ? power.y : power.w); }`;
  // First the glow alone, very small: the lines, blurred, for what they throw on the glass behind.
  // Optimized 8x8 stratified kernel on a 24x24 buffer (6x faster on low-end mobile GPUs, identical soft halo).
  const GLOW = `
precision highp float;
varying vec2 uv; uniform sampler2D turn;${POWER}
void main(){
  vec2 q = (uv - .5) * 2.4 + .5; vec3 sum = vec3(0.);
  for (int i = 0; i < 8; i++) for (int j = 0; j < 8; j++) {
    vec2 r = (vec2(float(i), float(j)) + .5) / 8., o = r - q;
    float a = texture2D(turn, vec2(r.x / 2., r.y)).g;
    sum += exp(-dot(o, o) * 12.3) * vec3(a * a * lit(r - .5), 0., min(1., a * 1.6));
  }
  gl_FragColor = vec4(sqrt(sum / 15.67), 1.);
}`;
  const SCENE = `
precision highp float;
varying vec2 uv;
uniform sampler2D turn, glow;
uniform vec2 size, middle; uniform float span, seed; uniform vec3 flash;
uniform vec3 beamA, beamB, beamC;${POWER}
float noise(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
float soft(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f);
  return mix(mix(noise(i), noise(i + vec2(1., 0.)), f.x), mix(noise(i + vec2(0., 1.)), noise(i + 1.), f.x), f.y); }
// A shaft of light in the room, out of focus: bright high up, fading on its way down.
float beam(vec3 b, vec2 at){
  float d = (at.x - b.x - (at.y - .5) * b.y) / (b.z * (size.x > size.y ? .68 : 1.) * (1. + (1. - at.y) * .9));
  return exp(-d * d) * smoothstep(-.35, 1.1, at.y);
}
void main(){
  vec2 px = uv * size, at = uv;
  float wide = max(1., size.x / size.y);
  at.x = (at.x - .5) * wide / 1.6 * step(1.0001, wide) + at.x * step(wide, 1.0001) + .5 * step(1.0001, wide);
  // The frost: fine grains, and larger clouds that you see only when light falls through.
  float frost = .86 + .2 * noise(floor(px / 1.5)) + .1 * soft(px / 3.) - .06 * soft(px / 90.);
  float room = beam(beamA, at) * flash.x + beam(beamB, at) * flash.y + beam(beamC, at) * flash.z;
  // The far edge of the floor, barely there.
  float ground = 1. - .32 * smoothstep(.235, .2, uv.y);
  vec2 rim = (uv - vec2(.5, .62)) * vec2(1., .9);
  vec3 c = vec3(.0042, .0054, .0078) * (.35 + .9 * exp(-dot(rim, rim) * 3.5));
  c += vec3(.1, .27, 1.) * room * .07 * ground;
  // The logo in its own square.
  vec2 q = (px - middle) / span + .5;
  vec2 far = (q - .5) / 2.4 + .5;
  vec2 edge = smoothstep(vec2(0.), vec2(.12), far) * smoothstep(vec2(0.), vec2(.12), 1. - far);
  vec3 halo = texture2D(glow, far).rgb; halo *= halo * edge.x * edge.y;
  c *= 1. - .6 * halo.b;                                                   // it stands in the way of the room's light
  c += vec3(.03, 1., .16) * halo.r * .45;                                  // and shines on the frost
  c *= frost;
  if (q.x > .002 && q.x < .998 && q.y > .002 && q.y < .998) {
    float a = texture2D(turn, vec2(q.x / 2., q.y)).g, s = texture2D(turn, vec2((q.x + 1.) / 2., q.y)).g;
    a = max(0., a - .012); s = max(0., s - .012);
    a *= a * 1.25; s *= s * 2.5;                                            // back to light, as docs/prototypes/lets-talk-logo/pack.py stored it
    float body = clamp(a * 2.6, 0., 1.);                                    // where the green liquid is
    float lamp = pow(a * lit(q - .5), 1.7);
    c *= 1. - .93 * body;
    c += s * (.2 + 1.5 * (flash.x + flash.y + flash.z) * .5) * mix(vec3(.8, 1., .93), vec3(.05, .62, .2), body);
    c += lamp * vec3(.045, 1., .12) * 1.05;
  }
  c = 1. - exp(-c * 1.45);
  c = mix(c * 12.92, 1.055 * pow(max(c, .0001), vec3(1. / 2.4)) - .055, step(.0031308, c));
  gl_FragColor = vec4(c + (noise(px + seed) - .5) * .012, 1.);
}`;

  const saves = () => !!(navigator.connection && navigator.connection.saveData);
  let begun = false, seen = false;

  const begin = async () => {
    if (begun) return;
    begun = true;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return;
    let lost = false, frame = 0;
    const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };
    // GPU loss is a permanent static fallback until reload. Never reuse invalid GL objects.
    canvas.addEventListener('webglcontextlost', () => {
      lost = true;
      stop();
      video.pause();
      canvas.style.visibility = 'hidden';
    });
    const make = source => {
      const program = gl.createProgram();
      for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, text); gl.compileShader(shader); gl.attachShader(program, shader);
      }
      gl.bindAttribLocation(program, 0, 'p');
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
      const found = {};
      return { program, at: name => found[name] ??= gl.getUniformLocation(program, name) };
    };
    const glow = make(GLOW), scene = make(SCENE);
    if (!glow || !scene) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const texture = unit => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
      for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
      return t;
    };
    const SMALL = 24, halo = texture(1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SMALL, SMALL, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, halo, 0);
    texture(0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

    const upload = picture => {
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
    };
    const shine = power => {
      gl.useProgram(glow.program);
      gl.uniform1i(glow.at('turn'), 0);
      gl.uniform4f(glow.at('power'), ...power);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.viewport(0, 0, SMALL, SMALL);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };
    const still = new Image();
    still.src = video.poster;
    try { await still.decode(); } catch { return; }
    if (lost) return;
    upload(still);

    // The lines blink on one after the other, stay on, and go out the same way.
    const line = (t, on, off) => {
      const run = (t, from, back) => {
        let at = 0, value = from;
        for (const [level, length] of BLINKS) {
          const next = back ? 1 - level : level;
          if (t < at + length) { const k = Math.max(0, (t - at) / length); return value + (next - value) * (0.5 - Math.cos(k * Math.PI) / 2); }
          at += length; value = next;
        }
        return value;
      };
      return t < off ? run(t - on, 0, false) : run(t - off, 1, true);
    };
    const beams = t => BEAMS.map(({ loop, flashes }) => Math.min(1, flashes.reduce((sum, start) => {
      const age = t % loop - start;
      return sum + (age < 0 ? 0 : Math.min(1, age / 0.07) * Math.exp(-Math.max(0, age - 0.07) / 0.3));
    }, 0)));

    let W = 0, H = 0, density = 1, clock = 0, last = 0, shot = -1;
    const draw = () => {
      if (lost || !seen || !W || !H) return;
      if (!video.paused && video.readyState >= 2 && video.currentTime !== shot) { shot = video.currentTime; upload(video); }
      const quiet = calm.matches, t = clock % CYCLE;
      const breath = 1 + 0.08 * Math.sin(clock * 1.6);
      const flash = quiet ? [0.35, 0.2, 0] : beams(clock);
      // Small, the logo is in the middle. Grown, it makes room for the words.
      const grow = container.joinGrow || 0, tall = W < 768 || W < H;
      const span = tall ? Math.min(W * 0.84, H * 0.52) : Math.min(H * (0.72 + 0.08 * grow), W * 0.48);
      const x = W * (0.5 + (tall ? 0 : 0.22) * grow), y = H * (0.5 + (tall ? 0.03 : 0) * grow) + (quiet ? 0 : Math.sin(clock * 0.7) * span * 0.012);
      const power = SWITCHES.map(([on, off]) => quiet ? 1 : line(t, on, off) * breath);
      shine(power);
      gl.useProgram(scene.program);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1i(scene.at('turn'), 0);
      gl.uniform1i(scene.at('glow'), 1);
      gl.uniform2f(scene.at('size'), canvas.width, canvas.height);
      gl.uniform2f(scene.at('middle'), x * density, y * density);
      gl.uniform1f(scene.at('span'), span * density);
      gl.uniform1f(scene.at('seed'), quiet ? 0 : Math.floor(clock * 16) % 97);
      gl.uniform4f(scene.at('power'), ...power);
      gl.uniform3f(scene.at('flash'), ...flash);
      BEAMS.forEach((b, i) => gl.uniform3f(scene.at('beam' + 'ABC'[i]), b.at, b.slant, b.width));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = now => {
      frame = 0;
      if (lost || !seen || calm.matches) return;
      clock += Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (lost) { stop(); video.pause(); return; }
      const moves = seen && !calm.matches;
      if (moves && !saves()) {
        if (!video.src) video.src = video.dataset.src;
        if (video.paused) video.play().then(() => { if (lost || !seen || calm.matches || saves()) video.pause(); }).catch(() => {});       // not allowed (a phone saving power): the still stays
      } else if (!video.paused) video.pause();
      if (moves && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!moves) { stop(); draw(); }
    };
    new ResizeObserver(() => {
      if (lost) return;
      W = canvas.clientWidth; H = canvas.clientHeight; density = Math.min(W > 900 ? 1.0 : 1.25, devicePixelRatio || 1);
      canvas.width = Math.round(W * density); canvas.height = Math.round(H * density);
      draw();
    }).observe(canvas);
    new IntersectionObserver(entries => { seen = entries.at(-1).isIntersecting; wake(); }).observe(container);
    calm.addEventListener('change', wake);
    addEventListener('pageshow', event => { if (event.persisted) wake(); });
    container.addEventListener('join:grow', () => { if (!frame) draw(); });
    canvas.classList.add('is-ready');
  };

  // The scene loads a screen and a half ahead.
  new IntersectionObserver((entries, watch) => {
    if (!entries.at(-1).isIntersecting) return;
    watch.disconnect();
    begin();
  }, { rootMargin: '150% 0px', scrollMargin: '150% 0px' }).observe(container);
})();
