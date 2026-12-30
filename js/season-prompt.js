/* ==========================================================================
   Ô hỏi bốn mùa: form.season-fx
   - Xuân: thảm cỏ hoa trên mép ô, ong bướm bay, hoa nghiêng tránh con trỏ
   - Hạ:   mặt nước lấp lánh nắng, vân nước và đàn cá trong ô, chạm vào là gợn sóng
   - Thu:  lá phong rơi, dồn thành đống, quét con trỏ qua là lá bay
   - Đông: tuyết rơi, đọng trên mép ô, băng ở các góc
   Người xem đổi mùa bằng nút trong ô, lựa chọn nhớ ở localStorage 'season' và dùng chung cho mọi ô.
   Mỗi cảnh vẽ lên hai canvas: .season-in nằm trong ô (dưới chữ), .season-sky phủ quanh ô (không chặn chuột).
   Tự nghỉ khi ô ra khỏi màn hình, khung chat đóng, tab ẩn; tôn trọng prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'season', ORDER = ['spring', 'summer', 'autumn', 'winter'], FIRST = 'winter';
  const VI = (document.documentElement.lang || 'en').slice(0, 2) === 'vi';
  const NAME = VI ? { spring: 'Mùa Xuân', summer: 'Mùa Hạ', autumn: 'Mùa Thu', winter: 'Mùa Đông', pick: 'Đổi mùa của ô chat' } : { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter', pick: 'Change the season of the chat box' };
  const ICON = {
    spring: '<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"/><circle cx="12" cy="8" r="2"/><path d="M12 10v12M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5ZM12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"/>',
    summer: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    autumn: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    winter: '<path d="m10 20-1.25-2.5L6 18M10 4 8.75 6.5 6 6M14 20l1.25-2.5L18 18M14 4l1.25 2.5L18 6M17 21l-3-6h-4M17 3l-3 6 1.5 3M2 12h6.5L10 9M20 10l-1.5 2 1.5 2M22 12h-6.5L14 15M4 10l1.5 2L4 14M7 21l3-6-1.5-3M7 3l3 6h4"/>'
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, soft = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, out = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const seed = n => { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const RADIUS = 22;
  /* hình vẽ sẵn: vẽ một lần ở độ nét của màn hình, sau đó chỉ dán lại nên mỗi khung hình rất nhẹ */
  const sprite = (w, h, dpr, draw) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr); draw(x); c.w = w; c.h = h; return c; };

  /* E: kích thước và trạng thái dùng chung. fw, fh: ô nhập; sw, sh: khung quanh ô; T, S: lề trên và hai bên; k: tỉ lệ (khung chat thì nhỏ lại để không che tin nhắn);
     age: số giây từ lúc mùa này hiện ra; ptr: con trỏ theo toạ độ của khung quanh ô */
  const SCENE = {};

  /* ------------------------------------------------------------------ XUÂN */
  SCENE.spring = E => {
    const { sky, inn } = E; let plants = [], tufts = [], vines = [], dew = [], motes = [], bugs = [], bush = null, A = null, box = '';
    const LEAF = [['#8db150', '#6f9741'], ['#5d9049', '#467a3b'], ['#79a648', '#5c8b3b']];
    const PETAL = { p: ['#ee8a80', '#d8655f', '#f4c453'], o: ['#f0a83f', '#dc8327', '#b4590f'], v: ['#a58fd6', '#8068b8', '#f3c65e'] };
    const near = u => Math.max(Math.exp(-(((u - .19) / .11) ** 2)), Math.exp(-(((u - .77) / .15) ** 2)));   // hai khóm hoa ở hai bên, giữa thưa và thấp

    function art() {
      const d = E.dpr, dark = E.dark(); A = {};
      A.leaf = LEAF.map(([a, b]) => sprite(20, 12, d, x => {
        const p = () => { x.beginPath(); x.moveTo(0, 6); x.bezierCurveTo(5, -.6, 13, .4, 20, 6); x.bezierCurveTo(13, 11.6, 5, 12.6, 0, 6); };
        p(); x.fillStyle = a; x.fill(); x.save(); p(); x.clip(); x.fillStyle = b; x.fillRect(0, 6, 20, 6); x.restore();
        x.strokeStyle = 'rgba(226,240,178,.55)'; x.lineWidth = .7; x.beginPath(); x.moveTo(.5, 6); x.lineTo(18, 6); x.stroke();
      }));
      A.daisy = [0, 1].map(v => sprite(24, 24, d, x => {
        x.translate(12, 12); const n = 13 + v * 2;
        for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * TAU + v * .2); const L = 10.6 - (i % 3) * .7, g = x.createLinearGradient(0, -3, 0, -L); g.addColorStop(0, '#e9d3b0'); g.addColorStop(.45, '#fff7ea'); g.addColorStop(1, '#fffdf7'); x.fillStyle = g;
          x.beginPath(); x.moveTo(0, -2); x.bezierCurveTo(-2.5, -5, -2.1, -L, -.6, -L); x.lineTo(0, -L + .9); x.lineTo(.6, -L); x.bezierCurveTo(2.1, -L, 2.5, -5, 0, -2); x.fill(); x.strokeStyle = dark ? 'rgba(150,120,80,.28)' : 'rgba(150,120,80,.62)'; x.lineWidth = .45; x.stroke(); x.restore(); }
        const g = x.createRadialGradient(-1, -1.2, .4, 0, 0, 4.2); g.addColorStop(0, '#ffd267'); g.addColorStop(.6, '#ee9f2c'); g.addColorStop(1, '#bf6a14'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 3.9, 0, TAU); x.fill();
        x.fillStyle = 'rgba(120,62,8,.5)'; const r = seed(5 + v); for (let i = 0; i < 12; i++) { const a = r() * TAU, q = 1.6 + r() * 1.9; x.fillRect(Math.cos(a) * q - .25, Math.sin(a) * q - .25, .5, .5); }
      }));
      for (const c in PETAL) A[c] = sprite(12, 12, d, x => { const [a, b, m] = PETAL[c]; x.translate(6, 6);
        for (let i = 0; i < 5; i++) { x.save(); x.rotate(i / 5 * TAU); x.fillStyle = a; x.beginPath(); x.ellipse(0, -3.1, 2.15, 2.7, 0, 0, TAU); x.fill(); x.strokeStyle = b; x.lineWidth = .55; x.beginPath(); x.moveTo(0, -1.2); x.lineTo(0, -4.4); x.stroke(); x.restore(); }
        x.fillStyle = m; x.beginPath(); x.arc(0, 0, 1.5, 0, TAU); x.fill(); });
      const GR = dark ? ['#2f4c2c', '#46693a', '#5f8740', '#7ca04c'] : ['#5f8b48', '#76a350', '#8db65c', '#a5c86f'], rt = seed(77);
      A.tuft = Array.from({ length: 6 }, () => sprite(26, 26, d, x => { for (let i = 0; i < 6; i++) { const b = 13 + (rt() - .5) * 8, h = 11 + rt() * 14, l = (rt() - .5) * 15; x.fillStyle = GR[Math.min(3, (rt() * 4) | 0)]; x.beginPath(); x.moveTo(b - .9, 26); x.quadraticCurveTo(b - .5 + l * .2, 26 - h * .6, b + l, 26 - h); x.quadraticCurveTo(b + .9 + l * .25, 26 - h * .5, b + .9, 26); x.fill(); } }));
      A.sprig = [0, 1].map(v => sprite(18, 40, d, x => { const c = dark ? '#8a9358' : '#8f9a55'; x.strokeStyle = c; x.lineWidth = .8; x.beginPath(); x.moveTo(9, 40); x.quadraticCurveTo(9, 20, 9 + (v ? 2 : -2), 3); x.stroke(); x.fillStyle = c;
        for (let i = 0; i < 9; i++) { const t = i / 9, y = 4 + t * 20, cx = 9 + (v ? 2 : -2) * (1 - (y - 3) / 37) ** 2; x.save(); x.translate(cx, y); x.rotate((i % 2 ? 1 : -1) * .62); x.beginPath(); x.ellipse(0, -2.4, 1.05, 2.7, 0, 0, TAU); x.fill(); x.restore(); } }));
      A.wing = [['#f7f5f0', '#8f8a80'], ['#f39a35', '#7c3d0c']].map(([a, b]) => sprite(11, 13, d, x => { x.fillStyle = a; x.strokeStyle = b; x.lineWidth = .55; x.beginPath(); x.moveTo(0, 6.6); x.bezierCurveTo(2, .2, 8.6, -.6, 10.3, 2); x.bezierCurveTo(11, 5, 6, 7.2, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, 7); x.bezierCurveTo(5, 6.4, 8.4, 8.6, 7.4, 11); x.bezierCurveTo(5.6, 13.6, 1.4, 11, 0, 7.4); x.fill(); x.stroke(); x.fillStyle = b; x.beginPath(); x.arc(8, 3.1, 1, 0, TAU); x.arc(5.8, 10, .7, 0, TAU); x.fill(); }));
    }

    function plan() {
      const r = seed(31), W = E.fw, k = E.k, tight = W < 460, x0 = RADIUS - 8, x1 = W - RADIUS + 8, at = u => x0 + (x1 - x0) * u;
      // [vị trí, cao, loại, chỉ vẽ khi ô đủ rộng]
      const L = [[.02, 17, 'v'], [.062, 27, 'v'], [.098, 23, 'v', 1], [.118, 25, 'v'], [.15, 43, 'd'], [.178, 63, 'd'], [.2, 22, 'v', 1], [.212, 72, 'd'], [.228, 64, 'd', 1], [.265, 35, 'o'], [.292, 33, 'o', 1], [.43, 18, 'd', 0, .62], [.446, 14, 'd', 1, .55], [.6, 38, 'p'], [.652, 51, 'p'], [.674, 41, 'p', 1], [.703, 44, 'p'], [.752, 40, 'p', 1], [.772, 76, 'd'], [.81, 66, 'd'], [.832, 34, 'o', 1], [.862, 55, 'd'], [.912, 31, 'o'], [.938, 24, 'o', 1]];
      plants = L.filter(p => !tight || !p[3]).map(([u, h, c, , s]) => { const big = c === 'd' && !s, H = h * k * (tight ? .86 : 1), n = big ? 5 : h > 30 ? 3 : 2;
        return { x: at(u), h: H, c, s: (s || 1) * (big ? .82 + r() * .16 : c === 'd' ? 1 : .86 + r() * .3) * (k < 1 ? .66 : 1), v: r() < .5 ? 0 : 1, lean: (r() - .5) * .3, a: 0, va: 0, ph: r() * TAU, w: big ? 1.5 : 1.05, d: r() * .5, g: r() < .5 ? '#6b9a45' : '#57873f',
          leaves: Array.from({ length: n }, (_, i) => ({ t: .16 + i / n * (big ? .66 : .6) + r() * .06, side: (i + (r() < .2)) % 2 ? 1 : -1, s: (big ? 1.02 - i * .1 : .62 - i * .06) * (k < 1 ? .62 : 1) * (.9 + r() * .25), c: (r() * 3) | 0, o: .5 + r() * .4 })) }; });
      tufts = []; const step = 7.5 * (k < 1 ? .7 : 1);
      for (let x = x0 + 2; x < x1 - 2; x += step * (.7 + r() * .6)) { const u = (x - x0) / (x1 - x0), n = near(u); tufts.push({ x, s: (.36 + n * .62 + r() * .2) * (k < 1 ? .6 : 1) * soft(Math.min(u, 1 - u) / .03 + .35), i: (r() * 6) | 0, ph: r() * TAU, a: 0, va: 0, f: r() < .5 ? 1 : -1 }); if (n > .4 && r() < .16) tufts.push({ x: x + 2, s: (.55 + n * .5 + r() * .15) * (k < 1 ? .6 : 1), sp: r() < .5 ? 1 : 2, ph: r() * TAU, a: 0, va: 0, f: r() < .5 ? 1 : -1 }); }
      vines = [.163, .192, .41, .705, .738, .905, .93].filter((_, i) => !tight || i % 2 === 0).map(u => ({ x: at(u), n: 3 + ((r() * 2) | 0), l: (9 + r() * 4) * (k < 1 ? .75 : 1), ph: r() * TAU, dir: r() < .5 ? 1 : -1 }));
      dew = Array.from({ length: tight ? 9 : 18 }, () => ({ x: at(.03 + r() * .94), y: 3 + r() * 11, r: .5 + r() * .7, ph: r() * TAU }));
      motes = Array.from({ length: k < 1 ? 5 : 13 }, () => ({ x: r() * E.sw, y: r() * E.T, r: .5 + r() * .8, ph: r() * TAU, v: 2 + r() * 4 }));
      // bụi thấp phủ gốc: nằm yên nên vẽ sẵn thành một lớp
      const dark = E.dark(), B = dark ? ['#22391f', '#31522b', '#466f34', '#5f8a3f'] : ['#4f7d3d', '#659649', '#7fae55', '#99c267'], rb = seed(9), H = 24;
      bush = sprite(W, H, E.dpr, c => { for (let q = 0; q < 4; q++) for (let x = x0; x < x1; x += 3.4) { const u = (x - x0) / (x1 - x0), n = near(u), e = soft(Math.min(u, 1 - u) / .035 + .2), R = (1.3 + rb() * 2.5 * (.5 + n * .7)) * e * (k < 1 ? .7 : 1), y = H - 6 - rb() * (2.2 + 8 * n) * e * (1 - q * .16) * (k < 1 ? .6 : 1); c.fillStyle = B[q]; c.beginPath(); c.ellipse(x + (rb() - .5) * 5, y, R * 1.15, R, rb() * 3, 0, TAU); c.fill(); }
        c.fillStyle = dark ? 'rgba(190,214,112,.8)' : 'rgba(214,234,140,.95)'; for (let i = 0; i < W / 7; i++) { const u = rb(), n = near(u); c.beginPath(); c.arc(x0 + u * (x1 - x0), H - 6 - rb() * (2 + 8 * n) * (k < 1 ? .6 : 1), .55 + rb() * .35, 0, TAU); c.fill(); } });
      if (!bugs.length) { bugs = [{ t: 'bee', x: E.sw * .4, y: 26 }, { t: 0, x: E.sw * .62, y: 40 }, { t: 1, x: E.sw * .78, y: 30 }]; if (k < 1) bugs = bugs.slice(0, 2); bugs.forEach((b, i) => Object.assign(b, { vx: 0, vy: 0, ph: i * 2, rest: 0, go: 0, tx: b.x, ty: b.y, on: null })); }
    }

    const swing = (o, dt, now, reach, height, power) => {   // lò xo: gió đưa nhẹ, con trỏ tới gần thì ngả ra
      let to = Math.sin(now * .9 + o.ph + o.x * .012) * .045 + Math.sin(now * .37 + o.x * .006) * .035; const p = E.ptr;
      if (p.on) { const dx = E.S + o.x + Math.sin(o.a) * height * .6 - p.x, dy = p.y - E.T; if (Math.abs(dx) < reach && dy > -height - 26 && dy < 16) to += (dx < 0 ? -1 : 1) * (1 - Math.abs(dx) / reach) * power + clamp(p.vx * .0009, -.2, .2); }
      if (dt) { o.va += ((to - o.a) * 58 - o.va * 6.5) * dt; o.a += o.va * dt; } else if (!E.age) o.a = to;
    };

    function flyer(b, dt, now) {
      if (!dt) return; const p = E.ptr, tip = o => [E.S + o.x + Math.sin(o.a + o.lean) * o.h, E.T - Math.cos(o.a + o.lean) * o.h - (b.t === 'bee' ? 7 : 4)]; let scare = false;
      if (p.on) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy); if (d < 42) { scare = true; b.vx += dx / (d || 1) * 420 * dt; b.vy += dy / (d || 1) * 420 * dt - 60 * dt; b.on = null; b.go = 0; } }
      if (b.on && !scare) { [b.tx, b.ty] = tip(b.on); b.go -= dt; if (b.go < 0 && Math.hypot(b.tx - b.x, b.ty - b.y) < 5) { b.rest -= dt; if (b.rest < 0) b.on = null; } }
      if (!b.on) { b.go -= dt; if (b.go < 0) { if (Math.random() < .55) { const l = plants.filter(o => o.h > 26 * E.k); b.on = l[(Math.random() * l.length) | 0] || null; b.rest = b.t === 'bee' ? .8 + Math.random() : 2 + Math.random() * 3; b.go = .1; } else { b.tx = E.S + Math.random() * E.fw; b.ty = E.T * (.16 + Math.random() * .5); b.go = 1.2 + Math.random() * 1.8; } } }
      const sit = b.on && Math.hypot(b.tx - b.x, b.ty - b.y) < 5 && !scare, pull = b.t === 'bee' ? 5 : 3.2; b.sit = sit;
      if (sit) { b.x += (b.tx - b.x) * Math.min(1, 9 * dt); b.y += (b.ty - b.y) * Math.min(1, 9 * dt); b.vx = b.vy = 0; return; }
      const wob = b.t === 'bee' ? 26 : 44; b.vx += ((b.tx - b.x) * pull + Math.sin(now * 3.1 + b.ph) * wob - b.vx * 2.6) * dt; b.vy += ((b.ty - b.y) * pull + Math.cos(now * 4.3 + b.ph) * wob - b.vy * 2.6) * dt;
      const v = Math.hypot(b.vx, b.vy), m = scare ? 150 : 74; if (v > m) { b.vx *= m / v; b.vy *= m / v; } b.x = clamp(b.x + b.vx * dt, 6, E.sw - 6); b.y = clamp(b.y + b.vy * dt, 8, E.T - 6);
    }

    return {
      top: 100,
      resize() { const id = [E.fw, E.dpr, E.dark(), E.k].join(); if (id === box) return; box = id; art(); plan(); },
      inside() { const g = inn.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, E.dark() ? 'rgba(120,160,70,.13)' : 'rgba(130,175,70,.18)'); g.addColorStop(1, 'rgba(120,160,70,0)'); inn.fillStyle = g; inn.fillRect(0, 0, E.fw, 34); },
      frame(dt, now) {
        const y0 = E.T + .8, S = E.S, dark = E.dark(), c = sky;
        for (const m of motes) { if (dt) { m.x += Math.sin(now * .5 + m.ph) * 5 * dt + 2 * dt; m.y -= m.v * dt; if (m.y < 4) { m.y = E.T - 6; m.x = Math.random() * E.sw; } if (m.x > E.sw) m.x = 0; } const a = clamp(m.y / 24, 0, 1) * clamp(Math.min(m.x, E.sw - m.x) / 30, 0, 1) * (.25 + .25 * Math.sin(now * 1.3 + m.ph)); c.fillStyle = dark ? `rgba(226,232,180,${a.toFixed(3)})` : `rgba(150,160,70,${(a * 1.2).toFixed(3)})`; c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.fill(); }
        const tuft = t => { const im = t.sp ? A.sprig[t.sp - 1] : A.tuft[t.i], g = out((E.age - .05) / .7); if (g <= 0) return; c.save(); c.translate(S + t.x, y0); c.rotate(t.a * (t.sp ? 1 : .8)); c.scale(t.s * t.f, t.s * g); c.drawImage(im, -im.w / 2, -im.h, im.w, im.h); c.restore(); };
        for (const t of tufts) { swing(t, dt, now, 34, 24 * E.k, .5); tuft(t); }
        for (const p of plants) {
          swing(p, dt, now, 44, p.h, .62); const g = out((E.age - p.d) / 1); if (g <= 0) continue;
          const a = p.a + p.lean, h = p.h * g, bx = S + p.x, qx = bx + Math.sin(p.lean) * h * .2, qy = y0 - h * .55, tx = bx + Math.sin(a) * h, ty = y0 - Math.cos(a) * h; p.tx = tx; p.ty = ty;
          c.strokeStyle = p.g; c.lineWidth = p.w * (E.k < 1 ? .75 : 1); c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, y0); c.quadraticCurveTo(qx, qy, tx, ty); c.stroke();
          for (const l of p.leaves) { const t = l.t, m = 1 - t, x = m * m * bx + 2 * m * t * qx + t * t * tx, y = m * m * y0 + 2 * m * t * qy + t * t * ty, dx = 2 * m * (qx - bx) + 2 * t * (tx - qx), dy = 2 * m * (qy - y0) + 2 * t * (ty - qy); c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx) + l.side * (l.o + .25 + p.va * .06)); const s = l.s * g; c.scale(s, s * (l.side < 0 ? -1 : 1)); c.drawImage(A.leaf[l.c], 0, -6, 20, 12); c.restore(); }
          const f = p.c === 'd' ? A.daisy[p.v] : A[p.c], s = p.s * out((E.age - p.d - .35) / .7); if (s > 0) { c.save(); c.translate(tx, ty); c.rotate(a * .9 + p.ph * .1); c.scale(s, s * .93); c.drawImage(f, -f.w / 2, -f.h / 2, f.w, f.h); c.restore(); }
        }
        c.globalAlpha = out(E.age / .5); c.drawImage(bush, S, E.T - 17.5, bush.w, bush.h); c.globalAlpha = 1;
        for (const v of vines) { const g = out((E.age - .5) / .9), sw = Math.sin(now * .8 + v.ph) * 1.1; if (g <= 0) continue; const X = S + v.x, L = v.l * g; c.strokeStyle = '#4d7a3a'; c.lineWidth = .9; c.beginPath(); c.moveTo(X, y0); c.quadraticCurveTo(X + v.dir * 2.4, y0 + L * .5, X + sw + v.dir, y0 + L); c.stroke();
          for (let i = 0; i < v.n; i++) for (const q of [-1, 1]) { const t = (i + .7) / v.n, x = X + mix(v.dir * 1.6, sw + v.dir, t), y = y0 + L * t; c.save(); c.translate(x, y); c.rotate(Math.PI / 2 + q * 1.05); c.scale(.24 * g, .3 * g); c.drawImage(A.leaf[(i + (q > 0)) % 3], 0, -6, 20, 12); c.restore(); } }
        for (const w of dew) { const a = (.35 + .4 * Math.sin(now * 1.1 + w.ph) ** 2) * out((E.age - .8) / .8); c.fillStyle = dark ? `rgba(176,222,240,${a.toFixed(3)})` : `rgba(92,158,190,${a.toFixed(3)})`; c.beginPath(); c.arc(S + w.x, E.T + w.y, w.r, 0, TAU); c.fill(); }
        const show = out((E.age - 1) / .8); if (show > 0) for (const b of bugs) { flyer(b, dt, now); c.save(); c.globalAlpha = show; c.translate(b.x, b.y); const z = E.k < 1 ? .72 : 1;
          if (b.t === 'bee') { c.scale((b.vx < 0 ? -1 : 1) * z, z); c.rotate(.12); const w = Math.sin(now * 60); c.fillStyle = dark ? 'rgba(190,220,236,.72)' : 'rgba(120,160,186,.6)'; c.beginPath(); c.ellipse(-1.4, -3.6, 1.9, 3 + w * .7, -.35, 0, TAU); c.ellipse(1.5, -3.7, 1.7, 2.8 - w * .7, .3, 0, TAU); c.fill(); c.fillStyle = '#f2b233'; c.beginPath(); c.ellipse(0, 0, 4.4, 3, 0, 0, TAU); c.fill(); c.fillStyle = '#2b2118'; c.fillRect(-1.9, -2.75, 1.5, 5.5); c.fillRect(.9, -2.8, 1.4, 5.6); c.beginPath(); c.arc(4, -.2, 1.8, 0, TAU); c.fill(); }
          else { const f = b.sit ? .55 + .4 * Math.sin(now * 2.2 + b.ph) : Math.abs(Math.sin(now * 13 + b.ph)) * .85 + .15, im = A.wing[b.t]; c.rotate(clamp(b.vx * .006, -.5, .5)); c.scale(z * .92, z * .92); for (const q of [-1, 1]) { c.save(); c.scale(q * f, 1); c.drawImage(im, 0, -7, im.w, im.h); c.restore(); } c.fillStyle = '#33271d'; c.beginPath(); c.ellipse(0, .4, .75, 3.6, 0, 0, TAU); c.fill(); }
          c.restore(); }
      }
    };
  };

  /* ------------------------------------------------------------------ HẠ */
  SCENE.summer = E => {
    const { sky, inn } = E, N = 72, h = new Float32Array(N + 1), v = new Float32Array(N + 1); let A = null, box = '', fish = [], rays = [];

    /* vân nước: ô gạch lặp lại được, sáng ở ranh giới giữa các ô Voronoi, uốn nhẹ cho mềm */
    function web(n, pts, sharp, sd) {
      const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), r = seed(sd), P = Array.from({ length: pts }, () => [r() * n, r() * n]);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const u = i + Math.sin(j / n * TAU * 2) * n * .035 + Math.sin(i / n * TAU + 1) * n * .02, w = j + Math.sin(i / n * TAU * 2 + 2) * n * .035; let a = 1e9, b = 1e9;
        for (const [px, py] of P) { let dx = Math.abs(((u - px) % n + n) % n), dy = Math.abs(((w - py) % n + n) % n); dx = Math.min(dx, n - dx); dy = Math.min(dy, n - dy); const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
        const e = (Math.sqrt(b) - Math.sqrt(a)) / n, q = (j * n + i) * 4; im.data[q] = im.data[q + 1] = im.data[q + 2] = 255; im.data[q + 3] = 255 * Math.exp(-e * sharp);
      }
      x.putImageData(im, 0, 0); return c;
    }
    const tint = (src, rgb) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${rgb})`; x.fillRect(0, 0, c.width, c.height); return c; };
    const beam = rgb => { const c = document.createElement('canvas'); c.width = 48; c.height = 96; const x = c.getContext('2d'), im = x.createImageData(48, 96); for (let j = 0; j < 96; j++) for (let i = 0; i < 48; i++) { const u = (i + .5) / 48 * 2 - 1, q = (j * 48 + i) * 4; im.data[q] = rgb[0]; im.data[q + 1] = rgb[1]; im.data[q + 2] = rgb[2]; im.data[q + 3] = 255 * Math.pow(Math.max(0, 1 - u * u), 1.8) * Math.pow(j / 95, 1.35); } x.putImageData(im, 0, 0); return c; };

    function art() {
      const dark = E.dark(), d = E.dpr; A = {}; A.webs = SCENE.webs || (SCENE.webs = [web(180, 13, 46, 4), web(120, 5, 9, 8)]);
      A.web = inn.createPattern(tint(A.webs[0], dark ? '150,214,222' : '255,255,255'), 'repeat'); A.blot = inn.createPattern(A.webs[1], 'repeat');
      A.sun = beam(dark ? [214, 170, 104] : [255, 196, 84]); A.deep = beam(dark ? [120, 196, 206] : [255, 255, 255]);
      A.fish = sprite(15, 8, d, x => { const g = x.createLinearGradient(0, 1.4, 0, 6.6); if (dark) { g.addColorStop(0, '#3f7d88'); g.addColorStop(.5, '#a9d6d6'); g.addColorStop(1, '#dff3ee'); } else { g.addColorStop(0, '#2f7f97'); g.addColorStop(.5, '#7fbccb'); g.addColorStop(1, '#e8f7f8'); } x.fillStyle = g; x.beginPath(); x.moveTo(15, 4.1); x.bezierCurveTo(12, .9, 6.5, 1, 1, 4); x.bezierCurveTo(6.5, 6.9, 12, 6.8, 15, 4.1); x.fill(); x.fillStyle = dark ? '#10262c' : '#17424f'; x.beginPath(); x.arc(12.6, 3.7, .55, 0, TAU); x.fill(); });
      A.tail = sprite(5, 7, d, x => { x.fillStyle = dark ? '#7fb7bd' : '#4b98ad'; x.beginPath(); x.moveTo(5, 3.5); x.lineTo(0, .5); x.quadraticCurveTo(1.6, 3.5, 0, 6.5); x.closePath(); x.fill(); });
    }
    const edge = x => { const r = RADIUS - 1, q = x < r ? r - x : x > E.fw - r ? x - (E.fw - r) : 0; return q ? r - Math.sqrt(Math.max(0, r * r - q * q)) : 0; };   // mép trên của ô, kể cả hai góc bo
    const at = x => { const f = clamp(x / E.fw, 0, 1) * N, i = Math.min(N - 1, f | 0); return mix(h[i], h[i + 1], f - i); };

    return {
      top: 126,
      resize() {
        const id = [E.fw, E.fh, E.dpr, E.dark(), E.k].join(); if (id === box) return; box = id; art(); const r = seed(12);
        rays = [[.46, .115, .62, 0], [.68, .16, 1, 2], [.79, .085, .7, 4]].map(([u, w, a, ph]) => ({ u, w: Math.max(26, w * E.fw), a, ph }));
        if (!fish.length) fish = Array.from({ length: E.k < 1 ? 3 : E.fw < 460 ? 4 : 6 }, (_, i) => ({ x: E.fw * (i < 3 ? .34 : .74) + r() * 46, y: E.fh * (.62 + r() * .24), dir: i < 3 ? 1 : -1, v: 13 + r() * 8, vx: 0, vy: 0, ph: r() * TAU, s: (.72 + r() * .3) * (E.k < 1 ? .85 : 1), base: .6 + r() * .26, run: 0 }));
      },
      inside(dt, now) {
        const c = inn, W = E.fw, H = E.fh, dark = E.dark(), g = out(E.age / 1.1);
        c.globalAlpha = 1; c.fillStyle = A.web; c.save(); c.translate(Math.sin(now * .16) * 14 + now * 3, Math.sin(now * .21) * 5); c.scale(1.05, .8); c.fillRect(-W * 2 - now * 3, -H, W * 5 + now * 6, H * 4); c.restore();
        c.globalCompositeOperation = 'destination-in'; c.fillStyle = A.blot; c.save(); c.translate(-now * 7, Math.cos(now * .3) * 9); c.scale(1.7, 1.1); c.fillRect(-W + now * 3, -H, W * 3 + now * 8, H * 3); c.restore();
        const m = c.createLinearGradient(0, 0, 0, H); m.addColorStop(0, `rgba(0,0,0,${dark ? .5 : .95})`); m.addColorStop(.55, `rgba(0,0,0,${dark ? .24 : .6})`); m.addColorStop(1, `rgba(0,0,0,${dark ? .06 : .25})`); c.fillStyle = m; c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = 'destination-over'; const b = c.createLinearGradient(0, 0, 0, H); (dark ? [[0, 'rgba(38,84,94,.62)'], [.4, 'rgba(24,54,64,.5)'], [1, 'rgba(14,26,36,.34)']] : [[0, 'rgba(122,205,220,.62)'], [.45, 'rgba(158,220,231,.42)'], [1, 'rgba(196,234,241,.28)']]).forEach(([p, q]) => b.addColorStop(p, q)); c.fillStyle = b; c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = dark ? 'lighter' : 'source-over';
        for (const r of rays) { const w = r.w * 1.15, a = r.a * g * (dark ? .3 : .55) * (.8 + .2 * Math.sin(now * .7 + r.ph)); c.save(); c.globalAlpha = a; c.transform(1, 0, .42, -1, r.u * W - w / 2, 0); c.drawImage(A.deep, 0, -H * .86, w, H * .86); c.restore(); }
        c.globalCompositeOperation = 'source-over'; const p = E.ptr, px = p.x - E.S, py = p.y - E.T;
        for (const f of fish) {
          if (dt) {
            const dx = f.x - px, dy = f.y - py, d = Math.hypot(dx, dy); if (p.on && d < 54 && py > -4) { f.run = .9; f.dir = dx < 0 ? -1 : 1; f.vy += (dy < 0 ? -1 : 1) * 60 * dt; }
            f.run = Math.max(0, f.run - dt); if (f.x < 22) f.dir = 1; if (f.x > W - 22) f.dir = -1; const sp = f.v * (1 + f.run * 4.6) * (.75 + .25 * Math.sin(now * .8 + f.ph)); f.vx += (f.dir * sp - f.vx) * Math.min(1, (f.run ? 6 : 1.6) * dt);
            f.vy += ((clamp(f.base * H, 30, H - 12) - f.y) * .5 + Math.sin(now * .9 + f.ph) * 2.4 - f.vy * 1.4) * dt; f.x += f.vx * dt; f.y = clamp(f.y + f.vy * dt, 24, H - 8);
          }
          const face = f.vx < 0 || (!f.vx && f.dir < 0) ? -1 : 1, wag = Math.sin(now * (7 + f.run * 14) + f.ph); c.save(); c.globalAlpha = g * (dark ? .85 : .9); c.translate(f.x, f.y); c.scale(face * f.s, f.s); c.rotate(clamp(f.vy * .02, -.35, .35)); c.save(); c.translate(-6, 0); c.scale(.72 + .28 * wag, 1); c.drawImage(A.tail, -4.4, -3.5, 5, 7); c.restore(); c.drawImage(A.fish, -7.5, -4, 15, 8); c.restore();
        }
      },
      frame(dt, now) {
        const c = sky, W = E.fw, S = E.S, T = E.T, dark = E.dark(), p = E.ptr, g = out(E.age / 1.1), D = 11.5 * (E.k < 1 ? .62 : 1) * g;
        if (dt) {
          if (p.on && Math.abs(p.y - T + 4) < 26) { const i = Math.round((p.x - S) / W * N); for (let j = Math.max(0, i - 3); j <= Math.min(N, i + 3); j++) v[j] += (clamp(p.vy * .05, -14, 14) - Math.abs(p.vx) * .035) * Math.exp(-((j - i) ** 2) / 4) * dt * 26; }
          for (let s = 0; s < 2; s++) { for (let i = 0; i <= N; i++) { const l = h[Math.max(0, i - 1)], r = h[Math.min(N, i + 1)]; v[i] += ((l + r - 2 * h[i]) * 420 - h[i] * 16 - v[i] * 1.7) * dt * .5; } for (let i = 0; i <= N; i++) h[i] = clamp(h[i] + v[i] * dt * .5, -5, 5); }
        }
        // nắng rọi xuống, nghiêng từ phải sang
        c.globalCompositeOperation = dark ? 'lighter' : 'source-over';
        for (const r of rays) { const H = T - 6, w = r.w, a = r.a * g * (dark ? .62 : .5) * (.82 + .18 * Math.sin(now * .55 + r.ph)); c.save(); c.globalAlpha = a; c.transform(1, 0, -.46, 1, S + r.u * W - w / 2 + Math.sin(now * .2 + r.ph) * 5, T - 4); c.drawImage(A.sun, 0, -H, w, H); c.restore(); }
        c.globalCompositeOperation = 'source-over';
        // mặt nước là một dải dày: mép sau cao hơn, mép trước chạy theo mép ô và ôm hai góc bo
        const n = Math.max(40, Math.round(W / 9)), wave = (x, q) => Math.sin(x * .021 + now * (.9 + q * .25) + q * 2.1) * 1.15 + Math.sin(x * .047 - now * .7 + q * 4) * .6, X = i => 1 + (W - 2) * i / n, lift = x => soft(Math.min(x, W - x) / (RADIUS * 1.5));
        const line = (q, start) => { for (let k = 0; k <= n; k++) { const x = X(k), l = lift(x), y = T + edge(x) - q * D * l + (wave(x, q) * .75 - at(x) * (1 - q * .35)) * l; k || !start ? c.lineTo(S + x, y) : c.moveTo(S + x, y); } };
        const slab = () => { c.beginPath(); line(1, true); for (let k = n; k >= 0; k--) { const x = X(k), l = lift(x); c.lineTo(S + x, T + edge(x) + (wave(x, 0) * .75 - at(x)) * l); } c.closePath(); };
        c.save(); slab(); const f = c.createLinearGradient(0, T - D, 0, T + 3); (dark ? [[0, '#3a6b79'], [.45, '#4c8a98'], [.8, '#2f6370'], [1, '#1d4450']] : [[0, '#8fd0de'], [.45, '#a9dfe9'], [.8, '#74c2d3'], [1, '#5fb2c6']]).forEach(([a, b]) => f.addColorStop(a, b)); c.globalAlpha = dark ? .94 : .92; c.fillStyle = f; c.fill(); c.globalAlpha = 1; c.clip();
        for (const r of rays) { const x = S + r.u * W + 2, rw = r.w * .95; c.save(); c.translate(x, T - D * .4); c.scale(1, .17); const q = c.createRadialGradient(0, 0, 0, 0, 0, rw); const a = r.a * g * (.86 + .14 * Math.sin(now * .9 + r.ph)); q.addColorStop(0, dark ? `rgba(255,226,160,${(.92 * a).toFixed(3)})` : `rgba(255,240,190,${(.95 * a).toFixed(3)})`); q.addColorStop(.5, dark ? `rgba(226,188,116,${(.42 * a).toFixed(3)})` : `rgba(255,226,150,${(.5 * a).toFixed(3)})`); q.addColorStop(1, 'rgba(226,188,116,0)'); c.fillStyle = q; c.fillRect(-rw, -rw, rw * 2, rw * 2); c.restore(); }
        c.lineWidth = .7; [.16, .34, .52, .7, .86].forEach((q, i) => { c.strokeStyle = dark ? `rgba(178,226,232,${.2 + (i % 2) * .14})` : `rgba(255,255,255,${.42 + (i % 2) * .22})`; c.beginPath(); line(q, true); c.stroke(); }); c.restore();
        c.lineJoin = c.lineCap = 'round'; c.strokeStyle = dark ? 'rgba(130,206,220,.26)' : 'rgba(60,160,185,.22)'; c.lineWidth = 3.2; c.globalAlpha = g; c.beginPath(); line(0, true); c.stroke(); c.strokeStyle = dark ? '#a5dfe9' : '#ffffff'; c.lineWidth = 1.15; c.beginPath(); line(0, true); c.stroke();
        c.strokeStyle = dark ? 'rgba(150,212,224,.55)' : 'rgba(72,160,184,.55)'; c.lineWidth = .8; c.beginPath(); line(1, true); c.stroke(); c.globalAlpha = 1;
      }
    };
  };

  /* ------------------------------------------------------------------ THU */
  SCENE.autumn = E => {
    const { sky, inn } = E; let A = null, box = '', bins = [], want = [], rest = [], fly = [], layer = null, dirty = true, step = 2.4, BW = 8;
    const TONE = [['#f0703a', '#c94a26', '#ffb27a'], ['#e2542f', '#a9341f', '#ff9a72'], ['#f2a540', '#cf7a22', '#ffd890'], ['#f4c850', '#d79a2a', '#ffeaa0'], ['#b34a3a', '#7d2f2b', '#e08a70'], ['#93463e', '#642c2b', '#c57e6c']];
    const HALF = [[0, -10], [1.5, -6.2], [3.8, -7.6], [3.3, -4.2], [8.7, -5.2], [7.1, -2.3], [9.7, -.2], [5.2, 1.3], [5.8, 3.9], [1.7, 3.1], [.4, 4.2]];   // nửa lá phong, nửa kia soi gương

    function art() {
      const d = E.dpr; A = TONE.map(([a, b, v]) => sprite(22, 22, d, x => {
        x.translate(11, 11.6); const side = s => { x.beginPath(); HALF.forEach(([px, py], i) => i ? x.lineTo(px * s, py) : x.moveTo(px * s, py)); x.closePath(); };
        x.strokeStyle = b; x.lineWidth = .9; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 3.6); x.quadraticCurveTo(.3, 6.6, 1.5, 9.2); x.stroke();
        side(-1); x.fillStyle = a; x.fill(); side(1); x.fillStyle = b; x.fill(); x.save(); x.globalAlpha = .55; x.fillStyle = a; x.beginPath(); x.moveTo(0, 3); x.lineTo(8.7, -5.2); x.lineTo(3.3, -4.2); x.lineTo(1.5, -6.2); x.lineTo(0, -10); x.closePath(); x.fill(); x.fillStyle = b; x.beginPath(); x.moveTo(0, 3); x.lineTo(-9.7, -.2); x.lineTo(-5.2, 1.3); x.lineTo(-5.8, 3.9); x.closePath(); x.fill(); x.restore();
        x.strokeStyle = v; x.globalAlpha = .7; x.lineWidth = .5; x.beginPath(); for (const [px, py] of [[0, -8.6], [7.2, -4.2], [-7.2, -4.2], [7.8, -.3], [-7.8, -.3]]) { x.moveTo(0, 3); x.lineTo(px, py); } x.stroke();
      }));
    }
    const shape = u => (.3 * Math.exp(-(((u - .13) / .085) ** 2)) + .95 * Math.exp(-(((u - .67) / .15) ** 2)) + .56 * Math.exp(-(((u - .88) / .09) ** 2)) + .05) * soft(Math.min(u, 1 - u) / .025);   // đống lớn bên phải, nhúm nhỏ bên trái
    const x0 = RADIUS - 8, span = () => E.fw - 2 * x0, bin = x => clamp(((x - x0) / span() * bins.length) | 0, 0, bins.length - 1);
    const top = b => Math.min(bins[b], want[b] + 1.5) * step;
    const leaf = (r = Math.random) => ({ c: (r() * 6) | 0, s: (.52 + r() * .22) * (E.k < 1 ? .74 : 1), a: r() * TAU, f: .55 + r() * .45 });
    const paint = (c, l, x, y) => { c.save(); c.translate(x, y); c.rotate(l.a); c.scale(l.s, l.s * l.f); c.drawImage(A[l.c], -11, -11, 22, 22); c.restore(); };

    function pile() {
      const r = seed(64); BW = 8 * (E.k < 1 ? .74 : 1); step = 2.5 * (E.k < 1 ? .74 : 1); const n = Math.max(12, Math.round(span() / BW)), H = 9.6 * (E.k < 1 ? .62 : 1) * (E.fw < 460 ? .86 : 1);
      want = Array.from({ length: n }, (_, i) => { const p = shape((i + .5) / n) * H; return (p | 0) + (r() < p % 1 ? 1 : 0); }); bins = want.map(() => 0); rest = [];
      for (let q = 0; q < 14; q++) for (let i = 0; i < n; i++) if (want[i] > q) { const l = leaf(r); l.x = x0 + (i + r()) / n * span(); l.y = 1.5 - q * step - r() * 2 + (q ? 0 : r() * 3); l.b = i; bins[i]++; rest.push(l); }
      dirty = true;
    }
    function redraw() { const w = E.fw + 40, H = 64; if (!layer || layer.w !== w || layer.d !== E.dpr) { layer = sprite(w, H, E.dpr, () => { }); layer.d = E.dpr; } const c = layer.getContext('2d'); c.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); c.clearRect(0, 0, w, H); for (const l of rest) paint(c, l, l.x + 20, l.y + 50); dirty = false; }
    const drop = any => { let x = Math.random(); if (!any) for (let i = 0; i < 6; i++) { const u = Math.random(), b = (u * bins.length) | 0; if (bins[b] < want[b]) { x = u; break; } if (Math.random() < shape(u)) x = u; } return Object.assign(leaf(), { x: E.S + x0 + x * span() + (Math.random() - .5) * 60, y: any ? Math.random() * E.T * .8 : -12 - Math.random() * 40, vx: 0, vy: 20, t: 17 + Math.random() * 15, w: (Math.random() - .5) * 3.4, sp: .8 + Math.random() * 1.5, ph: Math.random() * TAU, fl: 1.4 + Math.random() * 2.2, max: 1 }); };

    return {
      top: 112,
      resize() { const id = [E.fw, E.dpr, E.dark(), E.k].join(); if (id === box) return; box = id; art(); pile(); if (!fly.length) fly = Array.from({ length: E.k < 1 ? 5 : E.fw < 460 ? 8 : 12 }, () => drop(true)); },
      inside() {
        const W = E.fw, H = E.fh, dark = E.dark(), r = seed(3), blob = (x, y, R, a) => { const g = inn.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, dark ? `rgba(206,104,44,${a})` : `rgba(240,150,70,${a * 1.25})`); g.addColorStop(1, dark ? 'rgba(206,104,44,0)' : 'rgba(240,150,70,0)'); inn.fillStyle = g; inn.fillRect(x - R, y - R, R * 2, R * 2); };
        blob(W, 0, Math.min(200, W * .4), .2); blob(W, H, Math.min(170, W * .36), .13); blob(0, H, Math.min(150, W * .32), .13); blob(W * .1, 0, 90, .09); for (let i = 0; i < 12; i++) { const s = r() < .35 ? r() * .16 : .74 + r() * .26; blob(s * W, r() * H, 8 + r() * 17, .035 + r() * .05); }
      },
      frame(dt, now) {
        const c = sky, S = E.S, T = E.T, p = E.ptr, L = S + x0, R = L + span();
        if (dt && p.on && Math.abs(p.vx) + Math.abs(p.vy) > 40 && p.y > T - 46 && p.y < T + 14) {   // quét con trỏ qua đống lá: lá trong tầm tay bay lên
          const px = p.x - S, py = p.y - T; let hit = 0; rest = rest.filter(l => { const dx = l.x - px, dy = l.y - py; if (hit > 26 || dx * dx + dy * dy * .5 > 360 || Math.random() < .25) return true; hit++; bins[l.b]--; fly.push(Object.assign(l, { x: S + l.x, y: T + l.y, vx: clamp(p.vx * (.22 + Math.random() * .3), -190, 190) + (Math.random() - .5) * 50, vy: -38 - Math.random() * 74 - Math.min(50, Math.abs(p.vy) * .1), t: 20 + Math.random() * 16, w: (Math.random() - .5) * 12, sp: .8 + Math.random() * 1.5, ph: Math.random() * TAU, fl: 2 + Math.random() * 3, max: 1, kick: true })); return false; }); if (hit) dirty = true;
        }
        const grow = out(E.age / .9);
        for (let i = fly.length - 1; i >= 0; i--) {
          const l = fly[i];
          if (dt) {
            const wind = Math.sin(now * l.sp + l.ph) * 24 + Math.sin(now * .23) * 8; let g = 0; if (p.on) { const d = Math.hypot(l.x - p.x, l.y - p.y); if (d < 60) g = p.vx * (1 - d / 60) * 1.4; }
            l.vx += (wind + g - l.vx) * Math.min(1, 1.7 * dt); l.vy += (l.t * (1 + .35 * Math.sin(now * l.sp * 2 + l.ph)) - l.vy) * Math.min(1, 1.9 * dt); l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.w * dt; l.w *= 1 - .25 * dt;
            const flat = l.x > L && l.x < R, b = flat ? bin(l.x - S) : 0;
            if (flat && l.vy > 0 && l.y > T - top(b) && l.y < T + 16) {   // đáp xuống đống lá
              l.x -= S; l.y = 1 - top(b) - Math.random() * 1.5; l.f = .55 + Math.random() * .45; l.b = b; bins[b]++; rest.push(l); if (layer && !dirty) paint(layer.getContext('2d'), l, l.x + 20, l.y + 50);
              if (bins[b] > want[b] + 1) { const o = rest.findIndex(q => q.b === b); if (o >= 0 && o < rest.length - 1) { rest.splice(o, 1); bins[b]--; dirty = true; } }   // đủ dày rồi thì rút bớt lá nằm dưới cùng
              if (l.kick) fly.splice(i, 1); else fly[i] = drop(); l.kick = false; continue;
            }
            if (l.y > T + E.fh * .5 || l.x < -20 || l.x > E.sw + 20) { if (l.kick) fly.splice(i, 1); else fly[i] = drop(); continue; }
          }
          const a = clamp((l.y + 6) / 26, 0, 1) * clamp(Math.min(l.x, E.sw - l.x) / 30, 0, 1) * (l.y > T + 4 && (l.x < L || l.x > R) ? clamp(1 - (l.y - T - 4) / (E.fh * .4), 0, 1) : 1) * grow; if (a < .02) continue;
          c.save(); c.globalAlpha = a; c.translate(l.x, l.y); c.rotate(l.a); const q = Math.cos(now * l.fl + l.ph); c.scale(l.s * 1.08, l.s * 1.08 * (Math.abs(q) < .12 ? .12 : q)); c.drawImage(A[l.c], -11, -11, 22, 22); c.restore();
        }
        if (dirty) redraw(); c.globalAlpha = grow; c.drawImage(layer, S - 20, T - 50 - (1 - grow) * 14, layer.w, layer.h); c.globalAlpha = 1;
      }
    };
  };

  /* ------------------------------------------------------------------ ĐÔNG: tuyết ba lớp xa gần, gờ tuyết trên mép ô, băng kết ở các góc */
  SCENE.winter = E => {
    const { sky, inn } = E; let air = 0;
  function drawFrost() {
    const { fw, fh } = E, dark = E.dark(), rnd = seed(20261221);
    const rgb = dark ? '226, 239, 255' : '105, 148, 212';
    const hiRgb = dark ? '255, 255, 255' : '155, 192, 240';

    // Soft corner frost mist (organic icy fog creeping inward from corners)
    const mists = [
      [0, fh, Math.min(fw * 0.22, 140), dark ? 0.16 : 0.16],
      [fw, 0, Math.min(fw * 0.20, 128), dark ? 0.15 : 0.14],
      [fw, fh, Math.min(fw * 0.22, 140), dark ? 0.16 : 0.15],
      [0, 0, Math.min(fw * 0.12, 82), dark ? 0.08 : 0.09],
    ];
    for (const [cx, cy, r, a] of mists) {
      const g = inn.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(${rgb}, ${a})`);
      g.addColorStop(0.38, `rgba(${rgb}, ${a * 0.48})`);
      g.addColorStop(0.72, `rgba(${rgb}, ${a * 0.14})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      inn.fillStyle = g;
      inn.fillRect(0, 0, fw, fh);
    }

    // Soft organic frosty condensation clusters (mottled icy haze + feathery micro-rime)
    const anchors = [
      [0, fh, 118, 1.0],
      [fw, 0, 108, 0.92],
      [fw, fh, 122, 1.0],
      [0, 0, 62, 0.45],
    ];
    for (const [ax, ay, radius, weight] of anchors) {
      // Layered frosted cloud puffs along the corner arc
      const puffsCount = Math.round(34 * weight);
      for (let i = 0; i < puffsCount; i++) {
        const d = Math.pow(rnd(), 1.65) * radius;
        const ang = rnd() * Math.PI * 2;
        const px = ax + Math.cos(ang) * d;
        const py = ay + Math.sin(ang) * d;
        if (px < -10 || px > fw + 10 || py < -10 || py > fh + 10) continue;
        const falloff = 1 - d / radius;
        const pr = 6 + rnd() * 20 * falloff;
        const pa = falloff * falloff * (dark ? 0.11 : 0.13) * weight * (0.45 + rnd() * 0.55);
        const g = inn.createRadialGradient(px, py, 0, px, py, pr);
        g.addColorStop(0, `rgba(${hiRgb}, ${pa.toFixed(3)})`);
        g.addColorStop(0.6, `rgba(${rgb}, ${(pa * 0.4).toFixed(3)})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        inn.fillStyle = g;
        inn.beginPath();
        inn.arc(px, py, pr, 0, Math.PI * 2);
        inn.fill();
      }
    }

    // Delicate curved hoarfrost fern fronds (soft, short, organic instead of harsh straight cracks)
    function fern(x, y, ang, len, depth, alpha, lw) {
      if (depth <= 0 || len < 2.5 || alpha < 0.012) return;
      const steps = 4;
      let cx = x, cy = y, curA = ang;
      const curve = (rnd() - 0.5) * 0.24;
      inn.beginPath();
      inn.moveTo(cx, cy);
      for (let s = 0; s < steps; s++) {
        curA += curve + (rnd() - 0.5) * 0.14;
        const seg = len / steps;
        cx += Math.cos(curA) * seg;
        cy += Math.sin(curA) * seg;
        inn.lineTo(cx, cy);
        if (depth >= 2 && rnd() < 0.9) {
          const sp = 0.55 + rnd() * 0.35;
          fern(cx, cy, curA + sp, len * (0.28 + rnd() * 0.16), depth - 1, alpha * 0.65, lw * 0.7);
          fern(cx, cy, curA - sp, len * (0.26 + rnd() * 0.16), depth - 1, alpha * 0.65, lw * 0.7);
        }
      }
      inn.strokeStyle = `rgba(${hiRgb}, ${alpha.toFixed(3)})`;
      inn.lineWidth = lw;
      inn.lineCap = 'round';
      inn.stroke();
    }

    const corners = [
      [2, fh - 2, -Math.PI * 0.25, 1.05, 10, 38, 0.95],
      [24, fh, -Math.PI * 0.44, 0.85, 6, 26, 0.7],
      [fw - 2, 2, Math.PI * 0.75, 1.05, 9, 36, 0.9],
      [fw - 24, 0, Math.PI * 0.56, 0.8, 5, 24, 0.65],
      [fw - 2, fh - 2, -Math.PI * 0.75, 1.05, 10, 40, 0.95],
      [fw - 26, fh, -Math.PI * 0.56, 0.85, 6, 28, 0.7],
      [2, 2, Math.PI * 0.25, 0.85, 4, 22, 0.45],
    ];
    const baseAlpha = dark ? 0.16 : 0.20;
    for (const [ox, oy, baseA, sp, count, maxLen, aScale] of corners) {
      for (let i = 0; i < count; i++) {
        const jx = ox + (rnd() - 0.5) * 14;
        const jy = oy + (rnd() - 0.5) * 14;
        const a = baseA + (rnd() - 0.5) * sp;
        const len = maxLen * (0.45 + rnd() * 0.55);
        fern(jx, jy, a, len, 2, baseAlpha * aScale * (0.55 + rnd() * 0.45), 0.65 + rnd() * 0.35);
      }
    }

    // Fine sparkling frost rime dust along corners
    for (let i = 0; i < 340; i++) {
      const [ax, ay, rad, wt] = anchors[i % 4];
      const dist = Math.pow(rnd(), 2.0) * rad;
      const ang = rnd() * Math.PI * 2;
      const px = ax + Math.cos(ang) * dist;
      const py = ay + Math.sin(ang) * dist;
      if (px < 0 || px > fw || py < 0 || py > fh) continue;
      const fade = (1 - dist / rad) * wt;
      const r = 0.45 + rnd() * 0.95;
      inn.fillStyle = `rgba(${hiRgb}, ${(fade * (dark ? 0.34 : 0.36) * (0.35 + rnd() * 0.65)).toFixed(3)})`;
      inn.beginPath();
      inn.arc(px, py, r, 0, Math.PI * 2);
      inn.fill();
    }

    // Subtle frosty inner rim sheen along top edge under the snow
    const rim = inn.createLinearGradient(0, 0, 0, 14);
    rim.addColorStop(0, `rgba(${rgb}, ${dark ? 0.14 : 0.16})`);
    rim.addColorStop(1, `rgba(${rgb}, 0)`);
    inn.fillStyle = rim;
    inn.fillRect(0, 0, fw, 14);
  }

  const BINS = 140;
  const drift = new Float32Array(BINS + 1);
  const driftTarget = new Float32Array(BINS + 1);
  const MAX_DRIFT = 8.5;

  let taperU = 0.055;   // taper length as a share of the flat edge; set in px (resize) so narrow phones get the same soft ends
  const base = new Float32Array(BINS + 1);
  function edgeMask(u) {
    // Taper smoothly to 0 right at both rounded corner tangent points
    const tL = clamp(u / taperU, 0, 1);
    const tR = clamp((1 - u) / taperU, 0, 1);
    const sL = tL * tL * (3 - 2 * tL);
    const sR = tR * tR * (3 - 2 * tR);
    return Math.min(sL, sR);
  }

  function initDrift() {
    // Sculpted organic snowdrift sitting cleanly along the entire flat top edge
    for (let i = 0; i <= BINS; i++) {
      const u = i / BINS;
      const mask = edgeMask(u);
      const wave =
        3.4 +
        1.15 * Math.sin(u * Math.PI * 6.0 + 0.5) +
        0.75 * Math.sin(u * Math.PI * 13.0 + 1.9) +
        0.42 * Math.sin(u * Math.PI * 25.0 + 0.3) +
        0.25 * Math.cos(u * Math.PI * 41.0);
      base[i] = Math.max(0, wave * mask);
      drift[i] = base[i];
      driftTarget[i] = drift[i];
    }
  }
  initDrift();

  function addSnowAt(u, amount) {
    const center = u * BINS;
    const spread = 3.2;
    const i0 = Math.max(0, Math.floor(center - spread * 2));
    const i1 = Math.min(BINS, Math.ceil(center + spread * 2));
    for (let i = i0; i <= i1; i++) {
      const d = (i - center) / spread;
      const mask = edgeMask(i / BINS);
      if (mask <= 0) continue;
      const inc = amount * Math.exp(-d * d) * mask;
      driftTarget[i] = Math.min(base[i] + 1.6, MAX_DRIFT * mask, driftTarget[i] + inc);   // a gentle, wavy cap so the pile never turns into a flat slab
    }
  }

  // Snowflakes & landing puffs
  const FLAKE_COUNT = 68;
  const flakes = [];
  const puffs = [];

  function makeFlake(randomY) {
    const layer = Math.random(); // 0 = far, 1 = near
    const r = layer < 0.55 ? 0.9 + Math.random() * 0.8 : layer < 0.88 ? 1.5 + Math.random() * 1.0 : 2.3 + Math.random() * 1.1;
    const vy = 12 + layer * 24 + Math.random() * 10;
    return {
      x: Math.random() * Math.max(320, E.sw),
      y: randomY ? Math.random() * (E.T + 24) : -6 - Math.random() * 28,
      r,
      vy,
      vx: (Math.random() - 0.5) * 8,
      phase: Math.random() * Math.PI * 2,
      freq: 0.7 + Math.random() * 1.3,
      amp: 6 + Math.random() * 12,
      alpha: 0.35 + layer * 0.55,
      soft: layer > 0.82,
    };
  }

  function spawnPuff(x, y) {
    for (let k = 0; k < 2; k++) {
      puffs.push({
        x, y,
        vx: (Math.random() - 0.5) * 18,
        vy: -6 - Math.random() * 14,
        r: 0.7 + Math.random() * 0.9,
        life: 0,
        max: 0.45 + Math.random() * 0.35,
      });
    }
  }

    return {
      top: 92,
      resize() {
        const tu = clamp(34 / Math.max(60, E.fw - 2 * RADIUS + 4), 0.055, 0.16);   // ~34px soft ends whatever the width
        if (Math.abs(tu - taperU) > 0.003) { taperU = tu; initDrift(); }
        if (!flakes.length) for (let i = 0; i < FLAKE_COUNT; i++) flakes.push(makeFlake(true));
      },
      inside: drawFrost,
      frame(dt, now) {
        const ctx = sky, { fw, fh, sw, S, T } = E, dark = E.dark(), p0 = E.ptr; air = p0.on ? clamp(p0.step * .65, -26, 26) : 0;
    const boxLeft = S;
    const boxRight = S + fw;
    const boxTop = T;

    // Ease drift heights smoothly toward accumulated targets
    if (dt > 0) {
      const k = 1 - Math.exp(-3.5 * dt);
      const melt = 1 - Math.exp(-0.08 * dt);   // the pile slowly settles back toward its natural drift shape
      for (let i = 0; i <= BINS; i++) {
        driftTarget[i] += (base[i] - driftTarget[i]) * melt;
        drift[i] += (driftTarget[i] - drift[i]) * k;
      }
    }

    // 1. Update & draw falling snowflakes
    const snowRGB = dark ? '245, 250, 255' : '115, 155, 210';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (dt > 0) {
        let sway = Math.sin(now * f.freq + f.phase) * f.amp;
        if (p0.on) {
          const dx = f.x - p0.x, dy = f.y - p0.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 6400) {
            const w = 1 - Math.sqrt(d2) / 80;
            sway += air * w * 2.2;
          }
        }
        f.x += (f.vx + sway * 0.35) * dt;
        f.y += f.vy * dt;

        // Check landing on flat top edge of prompt box (strictly between the rounded corners)
        const flatL = boxLeft + RADIUS - 2;
        const flatR = boxRight - RADIUS + 2;
        if (f.x >= flatL && f.x <= flatR) {
          const u = clamp((f.x - flatL) / Math.max(1, flatR - flatL), 0, 1);
          const bin = Math.round(u * BINS);
          const surfaceY = boxTop - drift[bin] + 0.5;
          if (f.y >= surfaceY) {
            addSnowAt(u, 0.07 + f.r * 0.045);
            if (Math.random() < 0.35 && puffs.length < 36) spawnPuff(f.x, surfaceY);
            flakes[i] = makeFlake(false);
            continue;
          }
        }
        // Outside box horizontal bounds: fade past the side/bottom of card
        if (f.y > boxTop + fh * 0.55 || f.x < -12 || f.x > sw + 12) {
          flakes[i] = makeFlake(false);
          continue;
        }
      }

      // Soft spatial vignette so snow fades gracefully at top & outer edges of sky
      const topFade = clamp(f.y / 28, 0, 1);
      const sideFade = clamp(Math.min(f.x, sw - f.x) / 36, 0, 1);
      const belowFade = f.y > boxTop ? clamp(1 - (f.y - boxTop) / (fh * 0.45), 0, 1) : 1;
      const a = f.alpha * topFade * sideFade * belowFade;
      if (a <= 0.01) continue;

      if (f.soft) {
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
        g.addColorStop(0, `rgba(${snowRGB}, ${(a * 0.85).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${snowRGB}, ${(a * 0.35).toFixed(3)})`);
        g.addColorStop(1, `rgba(${snowRGB}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(${snowRGB}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Tiny landing puffs
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      if (dt > 0) {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 28 * dt;
      }
      if (p.life >= p.max) { puffs.splice(i, 1); continue; }
      const a = (1 - p.life / p.max) * (dark ? 0.55 : 0.45);
      ctx.fillStyle = `rgba(${snowRGB}, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Sculpted snowdrift ridge sitting flush along the flat top border (strictly inside rounded corner tangents)
    const startX = boxLeft + RADIUS - 2;
    const endX = boxRight - RADIUS + 2;
    const span = Math.max(1, endX - startX);
    const baseY = boxTop + 0.8;

    const traceCrest = () => {
      ctx.moveTo(startX, baseY);
      for (let i = 1; i <= BINS; i++) {
        const pu = (i - 1) / BINS;
        const u = i / BINS;
        const px = startX + pu * span;
        const py = baseY - drift[i - 1];
        const x = startX + u * span;
        const y = baseY - drift[i];
        ctx.quadraticCurveTo(px, py, (px + x) * 0.5, (py + y) * 0.5);
      }
      ctx.lineTo(endX, baseY);
    };

    ctx.save();
    ctx.beginPath();
    traceCrest();
    ctx.closePath();

    // Soft ambient frost shadow under snow ridge
    ctx.shadowColor = dark ? 'rgba(185, 218, 255, 0.28)' : 'rgba(70, 105, 160, 0.26)';
    ctx.shadowBlur = dark ? 7 : 5;
    ctx.shadowOffsetY = dark ? 0 : 1.2;

    const snowGrad = ctx.createLinearGradient(0, boxTop - MAX_DRIFT, 0, baseY + 1);
    if (dark) {
      snowGrad.addColorStop(0, '#ffffff');
      snowGrad.addColorStop(0.62, '#eef5fd');
      snowGrad.addColorStop(1, '#c8daf0');
    } else {
      snowGrad.addColorStop(0, '#ffffff');
      snowGrad.addColorStop(0.65, '#f2f7fd');
      snowGrad.addColorStop(1, '#d2e2f5');
    }
    ctx.fillStyle = snowGrad;
    ctx.fill();

    // Crisp highlight ONLY along the top crest (never stroke the flat bottom edge!)
    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    traceCrest();
    ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.78)' : 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();
      }
    };
  };

  /* ------------------------------------------------------------------ gắn vào form */
  const all = []; let now = (() => { try { const s = localStorage.getItem(KEY); return ORDER.includes(s) ? s : FIRST; } catch (e) { return FIRST; } })();
  const svg = (d, c) => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  function choose(s, save) { if (!ORDER.includes(s) || s === now) return; now = s; if (save) try { localStorage.setItem(KEY, s); } catch (e) { } all.forEach(f => f(s)); }
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) choose(e.newValue); });   // đổi ở thẻ khác hoặc khung xem trước thì ô ở đây đổi theo

  function init(form) {
    const wrap = document.createElement('div'), cin = document.createElement('canvas'), csky = document.createElement('canvas'); wrap.className = 'season-wrap'; cin.className = 'season-in'; csky.className = 'season-sky'; wrap.setAttribute('aria-hidden', 'true'); csky.setAttribute('aria-hidden', 'true'); wrap.append(cin); form.prepend(csky, wrap);
    const E = { inn: cin.getContext('2d'), sky: csky.getContext('2d'), fw: 0, fh: 0, sw: 0, sh: 0, T: 92, S: 44, k: form.closest('.chat-dock') ? .52 : 1, dpr: 1, age: reduce ? 99 : 0, dark: () => document.documentElement.classList.contains('dark'), ptr: { on: false, x: 0, y: 0, vx: 0, vy: 0, step: 0 } }, p = E.ptr;
    let scene = null, raf = 0, last = 0, vis = false, swap = 0, wasDark = E.dark(); const panel = form.closest('.chat-panel'), idle = () => panel && !panel.classList.contains('open');   // khung chat đóng thì cảnh ngủ

    function draw(dt) {
      if (!E.fw || !scene) return; const t = performance.now() / 1000; E.age += dt; const live = scene.inside.length > 0;   // cảnh có tham số (dt, now) thì phần trong ô cũng chuyển động, không thì chỉ vẽ lại khi đổi cỡ hay đổi sáng tối
      if (live || !dt) { E.inn.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); E.inn.clearRect(0, 0, E.fw, E.fh); scene.inside(dt, t); }
      E.sky.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); E.sky.clearRect(0, 0, E.sw, E.sh); scene.frame(dt, t); if (dt) { p.step *= Math.exp(-8 * dt); p.vx *= Math.exp(-9 * dt); p.vy *= Math.exp(-9 * dt); }
    }
    function size() {
      const w = form.offsetWidth, h = form.offsetHeight; if (!w || !h) return;   // cỡ bố cục, không bị ảnh hưởng khi khung chat phóng to thu nhỏ lúc mở
      E.dpr = Math.min(devicePixelRatio || 1, 2); E.fw = w; E.fh = h; E.T = Math.round(scene.top * (E.k < 1 && now !== 'winter' ? .66 : 1)); E.sw = w + E.S * 2; E.sh = h + E.T + 16;
      Object.assign(csky.style, { width: E.sw + 'px', height: E.sh + 'px', left: -E.S + 'px', top: -E.T + 'px' }); cin.width = Math.round(w * E.dpr); cin.height = Math.round(h * E.dpr); csky.width = Math.round(E.sw * E.dpr); csky.height = Math.round(E.sh * E.dpr); scene.resize(); draw(0);
    }
    const run = () => vis && !reduce && !idle() && document.visibilityState === 'visible';
    function tick(t) { raf = 0; const dt = last ? Math.min((t - last) / 1000, .05) : .016; last = t; draw(dt); if (run()) raf = requestAnimationFrame(tick); else last = 0; }
    function wake() { if (raf) return; if (run()) { last = 0; raf = requestAnimationFrame(tick); } else draw(0); }
    function show(s) { form.dataset.season = s; scene = SCENE[s](E); E.age = reduce ? 99 : 0; size(); wake(); }
    all.push(s => { mark(s); clearTimeout(swap); csky.classList.add('off'); cin.classList.add('off'); swap = setTimeout(() => { show(s); csky.classList.remove('off'); cin.classList.remove('off'); }, reduce ? 0 : 180); });

    let lx = 0, ly = 0, lt = 0;
    const move = e => { if (!vis || idle()) return; const r = csky.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = performance.now(); if (x < 0 || x > E.sw || y < 0 || y > E.sh) { p.on = false; return; } if (p.on) { const d = Math.max(8, t - lt) / 1000; p.vx = mix(p.vx, clamp((x - lx) / d, -900, 900), .5); p.vy = mix(p.vy, clamp((y - ly) / d, -900, 900), .5); p.step = x - lx; } p.on = true; p.x = lx = x; p.y = ly = y; lt = t; };
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true }); const gone = e => { if (e.pointerType !== 'mouse') p.on = false; }; addEventListener('pointerup', gone, { passive: true }); addEventListener('pointercancel', gone, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { p.on = false; });

    /* nút đổi mùa: nằm cạnh nút dấu cộng */
    let mark = () => { }; const tools = form.querySelector('.chat-tools'), plus = tools && tools.querySelector('.round-btn:not(.solid)');
    if (tools) {
      const left = document.createElement('div'), pick = document.createElement('div'), btn = document.createElement('button'), menu = document.createElement('div'); left.className = 'chat-left'; pick.className = 'season-pick'; btn.type = 'button'; btn.className = 'season-btn'; btn.setAttribute('aria-haspopup', 'menu'); menu.className = 'season-menu' + (panel ? ' up' : ''); menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', NAME.pick); menu.inert = true;
      menu.innerHTML = ORDER.map(s => `<button type="button" role="menuitemradio" data-s="${s}">${svg(ICON[s], 's15')}<span>${NAME[s]}</span>${svg('<path d="M20 6 9 17l-5-5"/>', 's14 tick')}</button>`).join(''); const items = [...menu.children];
      mark = s => { btn.innerHTML = svg(ICON[s], 's15') + `<span>${NAME[s]}</span>` + svg('<path d="m6 9 6 6 6-6"/>', 's12'); btn.setAttribute('aria-label', NAME.pick + ': ' + NAME[s]); items.forEach(b => b.setAttribute('aria-checked', b.dataset.s === s)); };
      const isOpen = () => menu.classList.contains('open'), open = (on, focus) => { if (on && !panel) { const r = btn.getBoundingClientRect(), h = menu.offsetHeight + 12; menu.classList.toggle('up', r.bottom + h > innerHeight && r.top > h); } menu.classList.toggle('open', on); menu.inert = !on; btn.setAttribute('aria-expanded', on); if (on && focus) items[ORDER.indexOf(now)].focus(); if (!on && focus) btn.focus(); }; open(false);
      btn.onclick = e => open(!isOpen(), !e.detail); items.forEach(b => { b.onclick = e => { choose(b.dataset.s, true); open(false, !e.detail); }; });
      menu.addEventListener('keydown', e => { const i = items.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: 3 }[e.key]; if (to != null) { e.preventDefault(); items[(to + 4) % 4].focus(); } if (e.key === 'Tab') open(false); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); open(false, true); } }, true); document.addEventListener('pointerdown', e => { if (isOpen() && !pick.contains(e.target)) open(false); });
      pick.append(btn, menu); if (plus) { plus.before(left); left.append(plus, pick); } else { left.append(pick); tools.prepend(left); }
    }

    mark(now); show(now);
    new ResizeObserver(() => { if (form.offsetWidth !== E.fw || form.offsetHeight !== E.fh) size(); }).observe(form);
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) wake(); }, { rootMargin: '120px 0px' }).observe(form);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); });
    new MutationObserver(() => { if (E.dark() !== wasDark) { wasDark = E.dark(); size(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (panel) new MutationObserver(() => { if (!idle()) { size(); wake(); } }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  }
  document.querySelectorAll('form.season-fx').forEach(init);
})();
