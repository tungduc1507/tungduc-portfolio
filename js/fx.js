/* ==========================================================================
   Canvas effects: hero dust + rain, dotted sphere, ASCII hands, constellation
   ========================================================================== */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDark = () => document.documentElement.classList.contains('dark');
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /** Fit canvas to its CSS box with DPR; returns {w,h,dpr,ctx} and calls cb on resize */
  function fit(canvas, onResize) {
    const ctx = canvas.getContext('2d');
    const state = { ctx, w: 0, h: 0, dpr: 1 };
    const resize = first => {
      const r = canvas.getBoundingClientRect();
      state.w = Math.max(1, r.width); state.h = Math.max(1, r.height);
      state.dpr = Math.min(window.devicePixelRatio || 1, window.matchMedia('(max-width: 767px)').matches ? 1.5 : 2, Math.max(1, Math.sqrt(2.0e6 / (state.w * state.h))));   // pixel budget: huge canvases drop toward 1x
      canvas.width = Math.round(state.w * state.dpr); canvas.height = Math.round(state.h * state.dpr);
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      // the first sync pass only sizes the canvas; the ResizeObserver's first callback (async) runs onResize
      if (first !== true && onResize) onResize(state);
    };
    new ResizeObserver(() => resize()).observe(canvas); resize(true);
    return state;
  }

  /** run `draw(dt, t)` only while element is visible; fps >= 60 = every animation frame */
  function loop(el, draw, fps = 60) {
    let vis = true, last = 0, raf = 0, acc = 0;
    const step = 1000 / fps;
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) { last = 0; raf = requestAnimationFrame(tick); } }, { rootMargin: '160px' }).observe(el);
    function tick(t) {
      raf = 0; if (!vis) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(50, t - (last || t)); last = t;
      if (fps >= 60) return draw(dt / 1000, t / 1000);
      acc += dt; if (acc < step - 1) return; const d = acc; acc = 0;
      draw(d / 1000, t / 1000);
    }
    raf = requestAnimationFrame(tick);
  }

  const pointer = { x: -9999, y: -9999, nx: 0, ny: 0 };
  window.addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.nx = e.clientX / innerWidth - .5; pointer.ny = e.clientY / innerHeight - .5; }, { passive: true });

  /* ---------- Hero scenes: aurora (rays + dust) · rain · snow · clouds · sun ---------- */
  const hero = () => document.getElementById('heroBg');
  const mode = () => (hero() ? hero().dataset.w : '');
  const mobile = window.matchMedia('(max-width: 767px)');
  const lerp = (a, b, k) => a + (b - a) * k;

  /** Runs `draw` while `kinds` is the live scene (and ~1.4s after, while the layer fades out). */
  function scene(canvas, kinds, S, reset, draw, fps = 60) {
    let wasOn = false, offAt = 0;
    loop(canvas, (dt, t) => {
      const on = kinds.includes(mode()), now = performance.now();
      if (on && !wasOn) { reset && reset(); wasOn = true; offAt = 0; }
      if (!on) { if (wasOn) { wasOn = false; offAt = now + 2600; } if (now > offAt) { if (S.dirty) { S.ctx.clearRect(0, 0, S.w, S.h); S.dirty = false; } return; } }
      S.dirty = true; draw(dt, t, on);
    }, fps);
  }
  /** pointer position + velocity relative to a canvas (smoothed) */
  function track(canvas) {
    const p = { x: -1e4, y: -1e4, vx: 0, vy: 0, inside: false };
    return dt => {
      if (pointer.x === -9999) return p;      // chưa có con trỏ hay ngón tay nào thì khỏi đo lại trang
      const r = canvas.getBoundingClientRect(), x = pointer.x - r.left, y = pointer.y - r.top;
      const ins = x >= 0 && x <= r.width && y >= 0 && y <= r.height;
      if (ins && p.inside) { p.vx = lerp(p.vx, (x - p.x) / Math.max(dt, .001), .35); p.vy = lerp(p.vy, (y - p.y) / Math.max(dt, .001), .35); }
      else { p.vx = 0; p.vy = 0; }
      p.x = x; p.y = y; p.inside = ins; return p;
    };
  }
  /** smooth (quadratic) outline of a height field */
  function trace(ctx, n, COL, y) {
    ctx.moveTo(0, y(0));
    for (let t = 1; t < n; t++) ctx.quadraticCurveTo((t - 1) * COL, y(t - 1), (t - .5) * COL, (y(t - 1) + y(t)) / 2);
    ctx.lineTo((n - 1) * COL, y(n - 1));
  }
  const sprite = (size, stops) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([o, col]) => r.addColorStop(o, col)); g.fillStyle = r; g.fillRect(0, 0, size, size); return c; };

  /* ---------- WebGL (2): soft aurora curtain at the top + fan of sun rays with dust ---------- */
  const VERT = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1., -1.), vec2(3., -1.), vec2(-1., 3.));
void main(){ gl_Position = vec4(P[gl_VertexID], 0., 1.); }`;

  const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = p - i; vec2 w = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), w.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), w.x), w.y);
}
float s5(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0., 1.); return t * t * t * (t * (t * 6. - 15.) + 10.); }
float grainOf(vec2 fc){ return (fract(52.9829189 * fract(dot(fc, vec2(.06711056, .00583715)))) - .5) / 255.; }`;

  /* aurora: a slow, wavy curtain of colour hanging from the top edge (greys here, so it reads as a soft sheen) */
  const AURORA_FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uAmp, uBlend, uHeight, uGlow, uBright, uAlpha, uLight, uReveal;
uniform vec3 uS0, uS1, uS2;
out vec4 o;
${NOISE}
vec3 ramp(float t){ t = clamp(t, 0., 1.) * 2.; vec3 a = t < 1. ? uS0 : uS1, b = t < 1. ? uS1 : uS2; float f = fract(t >= 2. ? .9999 : t); f = f * f * (3. - 2. * f); return mix(a, b, f); }
void main(){
  vec2 fc = gl_FragCoord.xy;
  float y = 1. - fc.y / uRes.y, u = fc.x / uRes.x, X = (fc.x - uRes.x * .5) / uRes.y, t = uTime;
  float warp = vnoise(vec2(X * .45 + t * .02, t * .05)) * 2. - 1.;
  float wave = (vnoise(vec2(X * .75 + warp * .35 - t * .03, t * .07)) * 2. - 1.) * .72 + (vnoise(vec2(X * 1.6 + warp * .5 + t * .04 + 9., t * .1 + 4.)) * 2. - 1.) * .28;
  float hem = clamp(mix(-.25, uHeight + wave * .15 * uAmp, uReveal), -.3, .9);
  float soft = .04 + uBlend * .16, rise = hem - y;
  float body = pow(s5(-soft - uGlow * .14, .26 + soft * .6, rise), 1.5 + uGlow * .6);
  float lobes = .86 + .14 * (vnoise(vec2(X * .9 - t * .025, y * .3 + t * .04)) * 2. - 1.);
  float cover = clamp(body * lobes, 0., 1.);
  if (!(cover >= 0.) || !(cover <= 1.)) cover = 0.;
  vec3 tint = ramp(u + .05 * sin(t * .08) + max(rise, 0.) * .05);
  if (uLight > .5) tint = min(tint, vec3(.55));
  float fade = s5(0., .7, uReveal) * uAlpha, k = min(uBright, 1.);
  vec3 glow = tint * cover * fade * k; cover *= fade * k;
  glow = 1. - pow(1. - glow, vec3(max(uBright, 1.)));
  float dither = grainOf(fc);
  if (uLight > .5) {
    vec3 ink = cover > .0001 ? glow / cover : vec3(0.);
    cover *= s5(0., .25, cover);
    float al = cover * .7;
    o = vec4(ink * al + dither, clamp(al + dither, 0., 1.));
    return;
  }
  o = vec4(min(max(glow + dither, 0.), vec3(cover)), clamp(cover + dither, 0., 1.));
}`;

  /* rays: two overlapping fans of soft shafts leaving the top-right corner, sparkling motes that only glow
     inside the light, a hot core, an expanding reveal on first show and a pointer that bends the fan */
  const RAYS_FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec3 uA, uB, uFocus;
uniform float uTime, uBlend, uInt, uSpread, uDensity, uSharp, uFall, uGlow, uDust, uAlpha, uReveal, uLight, uAim, uFade, uInk;
out vec4 o;
${NOISE}
float shaft(float u, float t, float seed, float aa){
  float sway = .4 * sin(t * .31 + seed) + .24 * sin(t * .17 + seed * 2.3);
  float n = .7 * vnoise(vec2(u + sway + seed, t * .3)) + .3 * vnoise(vec2(u * 2.4 + sway * 1.5 + seed * 1.7, t * .45 + 3.));
  float w = mix(.5, .1, uSharp);
  return mix(.05, 1., mix(smoothstep(.5 - w, .5 + w, n), .5, aa));
}
float mote(vec2 p, float cell, float t, float seed){
  p += vec2(t * .021, -t * .013) + seed * 7.31;
  vec2 g = p / cell, id = floor(g), f = g - id;
  float h = h21(id + seed);
  if (h > .5) return 0.;
  vec2 c = .25 + .5 * vec2(h21(id + 1.7 + seed), h21(id + 3.1 + seed));
  c += .1 * vec2(sin(t * .7 + h * 31.), cos(t * .6 + h * 23.));
  float sz = mix(.035, .09, h21(id + 5.3 + seed)), edge = length(fwidth(g)) * .7;
  return (1. - smoothstep(sz - edge, sz + edge, length(f - c))) * (.55 + .45 * sin(t * 1.9 + h * 41.));
}
void main(){
  float aspect = uRes.x / uRes.y;
  vec2 q = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  vec2 src = vec2(aspect * .5 + .1, .62);
  vec2 v = q - src; float r = length(v);
  float heading = -2.48 + uAim + .035 * sin(uTime * .21);
  float ang = mod(atan(v.y, v.x) - heading + 3.14159265, 6.28318531) - 3.14159265;
  float u = ang * uDensity, aa = smoothstep(.12, .45, fwidth(u)), off = uSpread * .22;
  float fa = exp(-pow((ang + off) / uSpread, 2.) * 1.4), fb = exp(-pow((ang - off) / (uSpread * 1.15), 2.) * 1.4);
  float lean = 1. + uFocus.z * exp(-pow((ang - uFocus.x) / uFocus.y, 2.));
  float la = fa * shaft(u, uTime, 0., aa) * lean, lb = fb * shaft(u * .83, uTime * .6, 17., aa) * lean;
  float reach = 1. / (1. + pow(r / .4, uFall));
  vec3 gc = mix(uA, uB, uBlend);
  vec3 light = (uA * la * (1. - uBlend) + uB * lb * uBlend) * 2. * reach + gc * uGlow * exp(-pow(r / .4, 2.));
  if (uDust > 0.) {
    float sp = mote(q, .06, uTime, 0.) + .7 * mote(q, .038, uTime * .8, 9.);
    light += mix(gc, vec3(1.), .6) * sp * (la + lb) * reach * uDust * 2.5;
  }
  light *= uInt * (1. - smoothstep(uReveal * 2.6 - .45, uReveal * 2.6, r)) * smoothstep(0., .35, uReveal);
  float lift = gl_FragCoord.y / uRes.y, fb2 = smoothstep(0., .55, lift);
  light *= mix(1., fb2 * fb2, uFade);
  float peak = max(light.r, max(light.g, light.b)), grain = grainOf(gl_FragCoord.xy);
  if (uLight > .5) {
    vec3 ink = pow(light / max(peak, 1e-4), vec3(2.)) * uInk;
    float al = clamp(pow(1. - exp(-peak * 2.6), 2.5) * .9 * uAlpha + grain, 0., 1.);
    o = vec4(pow(ink, vec3(1. / 2.2)) * al, al);
    return;
  }
  float m = 1. - exp(-peak);
  vec3 tone = light * (m / max(peak, 1e-4));
  tone = mix(tone, vec3(m), smoothstep(.7, 1., m) * .55);
  vec3 shown = clamp(tone * uAlpha, 0., 1.);
  float al = max(shown.r, max(shown.g, shown.b));
  vec3 col = clamp(shown * al + grain, 0., 1.);
  o = vec4(min(col, vec3(al)), al);
}`;

  function makeGL(canvas, frag, names, maxDpr) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s; console.warn(gl.getShaderInfoLog(s)); return null; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) return null;
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const U = {}; names.forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.clearColor(0, 0, 0, 0);
    const S = { w: 1, h: 1, dirty: false, lost: false, ctx: { clearRect() { gl.clear(gl.COLOR_BUFFER_BIT); } } };
    const resize = () => {
      const r = canvas.getBoundingClientRect(); S.w = Math.max(1, r.width); S.h = Math.max(1, r.height);
      const d = Math.min(window.devicePixelRatio || 1, maxDpr, Math.sqrt(2.4e6 / (S.w * S.h)));
      canvas.width = Math.max(1, Math.round(S.w * d)); canvas.height = Math.max(1, Math.round(S.h * d)); gl.viewport(0, 0, canvas.width, canvas.height);
    };
    new ResizeObserver(resize).observe(canvas); resize();
    const lostCbs = []; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); S.lost = true; lostCbs.forEach(f => f()); });
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    let probed = 0;
    const draw = (vals, probe) => {
      if (S.lost) return;
      gl.useProgram(pr); gl.bindVertexArray(vao); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      for (const k in vals) { const v = vals[k], l = U[k]; if (l === undefined || l === null) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (typeof v === 'string') gl.uniform3fv(l, hex(v)); else gl.uniform3fv(l, v); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (probe && probed < 4) {
        probed++; const px = new Uint8Array(4); gl.readPixels(canvas.width >> 1, 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        if (px[3] > 60) { console.warn('[hero] aurora shader looks solid on this GPU; disabling it', px); S.lost = true; canvas.style.display = 'none'; lostCbs.forEach(f => f()); }
      }
    };
    return { S, draw, onLost: f => lostCbs.push(f) };
  }
  const markGL = (k, on = true) => { const h = document.getElementById('heroBg'); if (!h) return; on ? h.dataset[k] = '1' : delete h.dataset[k]; };
  const ease3 = u => 1 - Math.pow(1 - u, 3);

  /* runtime options (Design System): aurora palette + height, light-rays preset */
  const cfg = { aurora: { stops: null, height: .45 }, rays: { preset: null } };
  /* aurora scene (also the dimmed backdrop of rain and snow) */
  function heroAurora(canvas) {
    const G = makeGL(canvas, AURORA_FRAG, ['uRes', 'uTime', 'uAmp', 'uBlend', 'uHeight', 'uGlow', 'uBright', 'uAlpha', 'uLight', 'uReveal', 'uS0', 'uS1', 'uS2'], .5);
    if (!G) return false;
    markGL('gla'); G.onLost(() => markGL('gla', false));
    let clock = 0, reveal = reduce ? 1 : 0;
    scene(canvas, { includes: m => m === 'aurora' || (!mobile.matches && (m === 'rain' || m === 'snow')) }, G.S, null, dt => {
      clock += dt * .8; reveal = Math.min(1, reveal + dt / 1.6);
      const dark = isDark();
      const st = cfg.aurora.stops;
      G.draw({ uTime: clock, uAmp: 1, uBlend: .5, uHeight: cfg.aurora.height, uGlow: .6, uBright: .8, uAlpha: .65, uLight: dark ? 0 : 1, uReveal: ease3(reveal),
        uS0: st ? st[0] : dark ? '#2b2b2b' : '#ffffff', uS1: st ? st[1] : dark ? '#4a4e58' : '#9aa0ad', uS2: st ? st[2] : dark ? '#2b2b2b' : '#ffffff' }, true);
    }, 30);
    return true;
  }

  /* sun scene */
  const RAYS = {
    dark: { uA: '#eaebff', uB: '#edf0f5', uBlend: .7, uInt: 1.15, uSpread: 3, uDensity: 5, uSharp: .38, uFall: 1.1, uGlow: 1.05, uDust: .36, uAlpha: 1, uLight: 0, uInk: .75, speed: 1.5 },
    light: { uA: '#ffd27a', uB: '#ffe9c2', uBlend: .55, uInt: 1.2, uSpread: 3.4, uDensity: 8, uSharp: .5, uFall: 1.1, uGlow: .9, uDust: .3, uAlpha: .34, uLight: 1, uInk: 1, speed: 2.5 },
  };
  // Sunlight / Moonbeam / Spotlight presets for the Design System; null = follow the theme like the hero does
  const RAYS_P = () => { const k = cfg.rays.preset, d = isDark();
    if (k === 'sun') return d ? { ...RAYS.dark, uA: '#ffd27a', uB: '#ffe9c2', uAlpha: .95, uInk: 1 } : RAYS.light;
    if (k === 'moon') return { ...RAYS.dark, uAlpha: d ? 1 : .6 };
    if (k === 'spot') return { ...RAYS.dark, uSpread: 1.5, uDensity: 2.5, uSharp: .75, uInt: 1.5, uFall: .85, uDust: .5, uAlpha: d ? 1 : .6 };
    return RAYS[d ? 'dark' : 'light']; };
  function heroRays(canvas) {
    const G = makeGL(canvas, RAYS_FRAG, ['uRes', 'uA', 'uB', 'uFocus', 'uTime', 'uBlend', 'uInt', 'uSpread', 'uDensity', 'uSharp', 'uFall', 'uGlow', 'uDust', 'uAlpha', 'uReveal', 'uLight', 'uAim', 'uFade', 'uInk'], .75);
    if (!G) return false;
    markGL('glr'); G.onLost(() => markGL('glr', false));
    let clock = 0, intro = reduce ? 1 : 0, vel = 0, val = 0, fAng = 0, fStr = 0;
    const wrap = a => ((a % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
    scene(canvas, ['sun'], G.S, null, dt => {
      const P = RAYS_P(), { w, h } = G.S, aspect = w / h;
      clock += dt * P.speed * (reduce ? .3 : 1); if (intro < 1) intro = Math.min(1, intro + dt / 1.6);
      // pointer -> aim: the fan leans toward the cursor with a critically-damped spring
      const r = canvas.getBoundingClientRect(), px = pointer.x - r.left, py = pointer.y - r.top;
      const inside = px >= 0 && px <= r.width && py >= 0 && py <= r.height && !reduce;
      let target = 0, want = 0;
      if (inside) {
        const qx = (px - w / 2) / h, qy = (h / 2 - py) / h;
        const diff = wrap(Math.atan2(qy - .62, qx - (aspect * .5 + .1)) + 2.48);
        target = clamp(diff, -P.uSpread, P.uSpread) * .5; want = diff; fStr += (.5 - fStr) * (1 - Math.exp(-6 * dt));
        fAng += (clamp(diff - val, -1.5 * P.uSpread, 1.5 * P.uSpread) - fAng) * (1 - Math.exp(-6 * dt));
      } else fStr += (0 - fStr) * (1 - Math.exp(-6 * dt));
      vel += ((target - val) * 18 - vel * 2 * Math.sqrt(18)) * dt; val += vel * dt;
      G.draw({ ...P, uTime: clock, uReveal: ease3(intro), uAim: val, uFade: 1, uFocus: [fAng, Math.max(.06, .25 * P.uSpread), 1.4 * fStr] });
    }, 30);
    return true;
  }

  /* rain: streaks, splashes, and water that slowly fills the screen bottom and ripples under the cursor */
  function heroRain(canvas) {
    const COL = 6, pt = track(canvas);
    const PAL = { light: { drop: '100,116,139', top: 'rgb(186 214 245 / .45)', bot: 'rgb(120 170 225 / .55)', surf: 'rgb(96 150 215 / .7)' }, dark: { drop: '203,213,225', top: 'rgb(59 100 160 / .28)', bot: 'rgb(30 58 110 / .5)', surf: 'rgb(147 190 245 / .55)' } };
    let W = 1, H = 1, cols = 1, drops = [], sp = [], lvl = 0, d = new Float32Array(1), v = new Float32Array(1);
    const S = fit(canvas, () => { W = S.w; H = S.h; cols = Math.ceil(W / COL) + 1; d = new Float32Array(cols); v = new Float32Array(cols); if (!drops.length) reset(); });
    const mk = (o, any) => { o.x = Math.random() * (W + 120) - 20; o.y = any ? Math.random() * H : -80 * Math.random(); o.l = 10 + 14 * Math.random(); o.v = 620 + 380 * Math.random(); o.a = .18 + .32 * Math.random(); };
    const col = x => clamp(Math.floor(x / COL), 0, cols - 1);
    const splash = (x, y, n, k) => { for (let i = 0; i < n && sp.length < 240; i++) sp.push({ x, y, vx: (Math.random() - .5) * 160 * k, vy: -(60 + 150 * Math.random()) * k, life: 1 }); };
    function reset() { W = S.w; H = S.h; cols = Math.ceil(W / COL) + 1; d = new Float32Array(cols); v = new Float32Array(cols); lvl = 0; sp = []; drops = Array.from({ length: mobile.matches ? 64 : Math.round(170 * clamp(W / 1280, .6, 1.6)) }, () => { const o = {}; mk(o, true); return o; }); }
    scene(canvas, ['rain'], S, reset, (dt, t, on) => {
      const { ctx } = S, p = pt(dt), pal = isDark() ? PAL.dark : PAL.light, sy = H - lvl;
      const sub = Math.max(1, Math.round(dt / .0085)), h = dt / sub;       // sub-steps keep the water wave stable
      if (on) {
        for (const o of drops) {
          o.y += o.v * dt; o.x -= o.v * dt * .12;
          if (p.inside && o.y - p.y < 0 && (o.x - p.x) ** 2 + (o.y - p.y) ** 2 < 3600) { splash(o.x, o.y, 2, .7); mk(o, false); continue; }
          if (mobile.matches) { if (o.y - o.l > H) mk(o, false); continue; }
          const c = col(o.x);
          if (o.y >= sy + d[c]) { splash(o.x, sy + d[c], 2, 1); v[c] += .9; lvl = Math.min(26, lvl + H / 720 * .012); mk(o, false); }
        }
        if (p.inside && Math.abs(p.y - sy) < 50) { const imp = clamp(.004 * p.vx + .006 * p.vy, -3, 3), c0 = col(p.x); for (let k = -5; k <= 5; k++) { const c = c0 + k; if (c >= 0 && c < cols) v[c] += imp * (1 - Math.abs(k) / 6) * dt * 60; } }
        for (let s = 0; s < sub; s++) {
          for (let i = 0; i < cols; i++) { const l = d[i - 1] ?? 0, r = d[i + 1] ?? 0; v[i] = (v[i] + (-.03 * d[i] + .2 * (l + r - 2 * d[i])) * h * 60) * Math.pow(.96, h * 60); }
          for (let i = 0; i < cols; i++) d[i] = clamp(d[i] + v[i] * h * 60, -8, 8);
        }
      }
      sp = sp.filter(s => (s.vy += 900 * dt, s.x += s.vx * dt, s.y += s.vy * dt, s.life -= dt * 2.4, s.life > 0 && s.y < H));
      ctx.clearRect(0, 0, W, H); ctx.lineWidth = 1; ctx.lineCap = 'round';
      if (mobile.matches) { ctx.strokeStyle = isDark() ? 'rgb(203 213 225 / .35)' : 'rgb(96 150 215 / .4)'; ctx.beginPath(); for (const o of drops) { ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + .12 * o.l, o.y - o.l); } ctx.stroke(); }
      else for (const o of drops) { ctx.strokeStyle = `rgb(${pal.drop} / ${o.a})`; ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + .12 * o.l, o.y - o.l); ctx.stroke(); }
      if (lvl > .3) {
        const g = ctx.createLinearGradient(0, sy - 6, 0, H); g.addColorStop(0, pal.top); g.addColorStop(1, pal.bot);
        ctx.beginPath(); trace(ctx, cols, COL, i => sy + d[i]); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = pal.surf; ctx.lineWidth = 1.2; ctx.beginPath(); trace(ctx, cols, COL, i => sy + d[i]); ctx.stroke();
      }
      ctx.fillStyle = mobile.matches ? (isDark() ? 'rgb(203 213 225 / .5)' : 'rgb(96 150 215 / .5)') : `rgb(${pal.drop} / .5)`;
      for (const s of sp) { ctx.globalAlpha = Math.max(0, s.life); ctx.fillRect(s.x, s.y, 1.4, 1.4); }
      ctx.globalAlpha = 1;
    });
  }

  /* snow: drifting flakes that pile up at the screen bottom; the cursor pushes flakes and carves the pile */
  function heroSnow(canvas) {
    const COL = 6, pt = track(canvas);
    const PAL = { light: { flake: '148,163,184', top: 'rgb(255 255 255)', bot: 'rgb(226 232 240)', edge: 'rgb(148 163 184 / .55)', halo: '170,185,210' }, dark: { flake: '241,245,249', top: 'rgb(226 232 240 / .92)', bot: 'rgb(148 163 184 / .55)', edge: 'rgb(255 255 255 / .5)', halo: '255,255,255' } };
    const halo = { light: sprite(40, [[0, 'rgba(170,185,210,.55)'], [1, 'rgba(170,185,210,0)']]), dark: sprite(40, [[0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]) };
    let W = 1, H = 1, cols = 1, fl = [], sp = [], pile = new Float32Array(1);
    const S = fit(canvas, () => { W = S.w; H = S.h; cols = Math.ceil(W / COL) + 1; pile = new Float32Array(cols); if (!fl.length) reset(); });
    const mk = (o, any) => { o.x = Math.random() * W; o.y = any ? Math.random() * H : -10 - 60 * Math.random(); o.r = (1.2 + 2.3 * Math.random()) * (mobile.matches ? .7 : 1); o.v = 28 + 14 * o.r + 18 * Math.random(); o.ph = Math.random() * 6.28; o.sw = 10 + 22 * Math.random(); o.px = 0; o.py = 0; };
    const col = x => clamp(Math.floor(x / COL), 0, cols - 1);
    function reset() { W = S.w; H = S.h; cols = Math.ceil(W / COL) + 1; pile = new Float32Array(cols); sp = []; fl = Array.from({ length: mobile.matches ? 70 : Math.round(220 * clamp(W / 1280, .6, 1.6)) }, () => { const o = {}; mk(o, true); return o; }); }
    scene(canvas, ['snow'], S, reset, (dt, t, on) => {
      const { ctx } = S, p = pt(dt), dark = isDark(), pal = dark ? PAL.dark : PAL.light;
      if (on) {
        for (const o of fl) {
          const dx = o.x - p.x, dy = o.y - p.y, dist = Math.hypot(dx, dy);
          if (p.inside && dist < 80 && dist > .1) { const f = (80 - dist) / 80 * 260; o.px += dx / dist * f * dt; o.py += dy / dist * f * dt; }
          const damp = Math.exp(-2.5 * dt); o.px *= damp; o.py *= damp;
          o.x += (Math.sin(.9 * t + o.ph) * o.sw + o.px) * dt; o.y += (o.v + o.py) * dt;
          if (o.x < -10) o.x += W + 20; if (o.x > W + 10) o.x -= W + 20;
          if (mobile.matches) { if (o.y - o.r > H) mk(o, false); continue; }
          const c = col(o.x);
          if (o.y >= H - pile[c] - .5 * o.r) { const e = 9 * o.r * (W / 1280) * (H / 720); pile[c] = Math.min(84, pile[c] + e); if (c > 0) pile[c - 1] += .5 * e; if (c < cols - 1) pile[c + 1] += .5 * e; mk(o, false); }
        }
        const sp0 = Math.hypot(p.vx, p.vy), c0 = col(p.x);
        if (p.inside && sp0 > 60 && p.y > H - pile[c0] - 14) for (let k = -4; k <= 4; k++) { const c = c0 + k; if (c < 0 || c >= cols) continue; const cut = Math.min(pile[c], .5 * (1 - Math.abs(k) / 5) * (sp0 / 200)); pile[c] -= cut; if (cut > .15 && Math.random() < .5) sp.push({ x: COL * c, y: H - pile[c], vx: (Math.random() - .5) * 130, vy: -(50 + 120 * Math.random()), life: 1 }); }
        for (let n = 0; n < 4; n++) for (let i = 0; i < cols - 1; i++) { const df = pile[i] - pile[i + 1]; if (Math.abs(df) <= 1.4) continue; const m = (Math.abs(df) - 1.4) * .25 * Math.sign(df); pile[i] -= m; pile[i + 1] += m; }
      }
      sp = sp.filter(s => (s.vy += 240 * dt, s.x += s.vx * dt, s.y += s.vy * dt, s.life -= dt * 1.2, s.life > 0 && s.y < H));
      ctx.clearRect(0, 0, W, H);
      const hl = dark ? halo.dark : halo.light;
      if (mobile.matches) { ctx.fillStyle = dark ? 'rgb(241 245 249 / .7)' : 'rgb(150 170 205 / .7)'; ctx.beginPath(); for (const o of fl) { ctx.moveTo(o.x + o.r, o.y); ctx.arc(o.x, o.y, o.r, 0, 6.283); } ctx.fill(); }
      else for (const o of fl) {
        ctx.fillStyle = `rgb(${pal.flake} / ${.45 + .12 * o.r})`; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 6.283); ctx.fill();
        if (o.r > 2.6) { ctx.globalAlpha = .55; ctx.drawImage(hl, o.x - o.r * 3, o.y - o.r * 3, o.r * 6, o.r * 6); ctx.globalAlpha = 1; }
      }
      ctx.fillStyle = mobile.matches ? (dark ? 'rgb(241 245 249 / .8)' : 'rgb(150 170 205 / .8)') : `rgb(${pal.flake} / .8)`; for (const s of sp) { ctx.globalAlpha = Math.max(0, s.life); ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, 6.283); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (Math.max(...pile) > .5) {
        const g = ctx.createLinearGradient(0, H - 84, 0, H); g.addColorStop(0, pal.top); g.addColorStop(1, pal.bot);
        ctx.beginPath(); trace(ctx, cols, COL, i => H - pile[i]); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = pal.edge; ctx.lineWidth = 1; ctx.beginPath(); trace(ctx, cols, COL, i => H - pile[i]); ctx.stroke();
      }
    });
  }

  /* ---------- Dotted sphere (OTP card + experiment) ---------- */
  function sphere(canvas, o = {}) {
    const N = o.n || 360, dotR = o.dot || 1.5, speed = o.speed || .25, tilt = o.tilt || .35;
    const pts = [];
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
    const S = fit(canvas);
    let rot = 0, hot = o.hot || 0;
    loop(canvas, (dt, t) => {
      rot += dt * speed + (o.drag ? 0 : 0);
      const { ctx, w, h } = S; ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * .43, cx = w / 2, cy = h / 2, cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
      const rect = canvas.getBoundingClientRect(); const mx = pointer.x - rect.left - cx, my = pointer.y - rect.top - cy;
      const dark = isDark(); const base = dark ? '255,255,255' : '10,10,10';
      for (const p of pts) {
        let x = p[0] * cr - p[2] * sr, z = p[0] * sr + p[2] * cr, y = p[1];
        const y2 = y * ct - z * st, z2 = y * st + z * ct;
        const f = 1.7 / (1.7 + z2 * .6);
        const sx = cx + x * R * f, sy = cy + y2 * R * f;
        const near = clamp(1 - Math.hypot(sx - cx - mx, sy - cy - my) / (R * .5), 0, 1);
        const a = clamp(.18 + (z2 + 1) * .38, .08, 1) * (o.alpha || 1);
        ctx.fillStyle = `rgba(${base},${a + near * .5})`;
        ctx.beginPath(); ctx.arc(sx, sy, dotR * f * (1 + near * 1.1), 0, 6.283); ctx.fill();
      }
    }, 45);
  }

  /* ---------- Constellation ---------- */
  function constellation(canvas, groups) {
    const S = fit(canvas);
    const nodes = [], edges = [];
    const norm = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };
    const hubDirs = [[.5, .55, .2], [-.6, .35, .35], [0, -.15, 1], [.2, .85, -.4], [-.55, -.6, -.2]].map(norm);
    groups.forEach(([name, items], gi) => {
      const hd = hubDirs[gi % hubDirs.length];
      const hub = { label: name, p: hd.map(a => a * 1), hub: true, r: 3.4, ph: Math.random() * 6 }; nodes.push(hub);
      items.forEach((it, i) => {
        const j = norm([hd[0] + rand(-.55, .55), hd[1] + rand(-.55, .55), hd[2] + rand(-.55, .55)]);
        const rr = rand(.62, 1.05);
        const n = { label: it, p: j.map(a => a * rr), r: 1.7, ph: Math.random() * 6 }; nodes.push(n); edges.push([hub, n]);
      });
    });
    nodes.filter(n => n.hub).forEach((a, i, arr) => edges.push([a, arr[(i + 1) % arr.length]]));
    for (let i = 0; i < 70; i++) nodes.push({ label: '', p: norm([rand(-1, 1), rand(-1, 1), rand(-1, 1)]).map(a => a * rand(.5, 1.15)), r: rand(.6, 1.1), ph: Math.random() * 6, dust: true });

    let yaw = .6, pitch = -.25, vy = .0022, vp = 0, drag = false, lx = 0, ly = 0, hover = null;
    canvas.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointerup', e => { drag = false; try { canvas.releasePointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      yaw += dx * .006; pitch = clamp(pitch + dy * .004, -1.1, 1.1); vy = dx * .0006; vp = 0;
    });
    const proj = [];
    loop(canvas, (dt, t) => {
      if (!drag) { yaw += vy; vy += (.0022 - vy) * .02; }
      const { ctx, w, h } = S; ctx.clearRect(0, 0, w, h);
      const R = Math.min(w * .42, h * .44), cx = w / 2, cy = h * .56;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const base = isDark() ? '255,255,255' : '10,10,10';
      const rect = canvas.getBoundingClientRect(); const mx = pointer.x - rect.left, my = pointer.y - rect.top;
      let best = null, bd = 1e9;
      for (const n of nodes) {
        const [x0, y0, z0] = n.p;
        const x = x0 * cyw - z0 * syw, z1 = x0 * syw + z0 * cyw;
        const y = y0 * cp - z1 * sp, z = y0 * sp + z1 * cp;
        const f = 2.2 / (2.2 + z);
        n.sx = cx + x * R * f * 1.25; n.sy = cy + y * R * f; n.z = z; n.f = f;
        const d = Math.hypot(n.sx - mx, n.sy - my); if (!n.dust && d < bd && d < 26) { bd = d; best = n; }
      }
      hover = best;
      ctx.lineWidth = 1;
      for (const [a, b] of edges) {
        const al = clamp(.05 + ((a.z + b.z) / 2 + 1) * .1, .03, .3);
        ctx.strokeStyle = `rgba(${base},${al})`; ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      }
      ctx.textBaseline = 'middle';
      const order = nodes.slice().sort((a, b) => b.z - a.z);
      for (const n of order) {
        const depth = clamp((1 - n.z) / 2, .1, 1);
        const tw = .75 + .25 * Math.sin(t * 1.4 + n.ph);
        ctx.fillStyle = `rgba(${base},${(n.dust ? .35 : .9) * depth * tw})`;
        ctx.beginPath(); ctx.arc(n.sx, n.sy, n.r * n.f * (n === hover ? 1.8 : 1), 0, 6.283); ctx.fill();
        if (n.hub || n === hover || (!n.dust && n.z < -.35 && n.label)) {
          ctx.font = `${n.hub ? 11 : 9.5}px "TikTok Sans", sans-serif`;
          ctx.fillStyle = `rgba(${base},${(n.hub ? .85 : n === hover ? 1 : .5) * depth})`;
          ctx.fillText(n.label, n.sx + 7, n.sy);
        }
      }
      canvas.style.cursor = hover ? 'pointer' : (drag ? 'grabbing' : 'grab');
    }, 50);
  }

  /* ---------- Text Scramble · Scramble Link ---------- */
  const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@$?/';
  /** Characters scramble through random glyphs and resolve, left to right, into `text`. */
  function scramble(el, text, o = {}) {
    cancelAnimationFrame(el._scr || 0);
    const put = s => { const n = el.firstChild; n && n.nodeType === 3 && !n.nextSibling ? n.data = s : el.textContent = s; };      // ghi vào đúng nút chữ đang có, để bảng dịch còn nhận ra
    if (reduce) { put(text); return; }
    const g = o.glyphs || GLYPHS, dur = o.duration || Math.min(1100, Math.max(450, text.length * 55)), t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), n = Math.floor(p * text.length); let out = '';
      for (let i = 0; i < text.length; i++) out += (i < n || text[i] === ' ') ? text[i] : g[Math.floor(Math.random() * g.length)];
      put(p < 1 ? out : text);
      if (p < 1) el._scr = requestAnimationFrame(step); else el._scr = 0;
    };
    el._scr = requestAnimationFrame(step);
  }
  /** A link whose label scrambles into place whenever it is pointed at or focused. */
  function scrambleLink(a) {
    const run = () => scramble(a, a.dataset.label || (a.dataset.label = a.textContent));
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') run(); }); a.addEventListener('focus', run);
  }
  window.FX = { cfg, heroAurora, heroRain, heroSnow, heroRays, sphere, constellation, loop, fit, pointer, scramble, scrambleLink };
})();
