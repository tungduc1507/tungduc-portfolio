/* ==========================================================================
   Ô hỏi có năm cảnh để chọn (bốn mùa và đại dương): form.season-fx
   - Xuân: cây đào trên mép ô, chạm vào cành thì cành rung, cánh hoa rụng, nụ nở; đôi én bay qua
   - Hạ:   vòm lá, đồng cỏ gợn theo gió, hướng dương, chuồn chuồn; giao diện tối có đom đóm
   - Thu:  lá phong rơi, dồn thành đống, quét con trỏ qua là lá bay
   - Đông: tuyết rơi, đọng trên mép ô, băng ở các góc; quét qua là gờ tuyết tung lên rồi đầy lại
   - Đại dương: khối nước 3D có sóng, đàn cá, cá voi sát thủ phóng lên rồi lặn xuống; gửi câu hỏi thì nước tối lại, con trỏ thành đèn rọi, mắt cá mở ra. Cảnh này nằm ở js/ocean.js
   Mặc định là Đại dương. Người xem đổi cảnh bằng nút trong ô, lựa chọn nhớ ở localStorage 'season' và dùng chung cho mọi ô.
   Mỗi cảnh vẽ lên hai canvas: .season-in nằm trong ô (dưới chữ), .season-sky phủ quanh ô (không chặn chuột).
   Tự nghỉ khi ô ra khỏi màn hình, khung chat đóng, tab ẩn; tôn trọng prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'season', ORDER = ['spring', 'summer', 'autumn', 'winter', 'ocean'], FIRST = 'ocean';   // FIRST: cảnh của người chưa chọn gì
  const vi = () => (window.LANG || document.documentElement.lang || 'en').slice(0, 2) === 'vi';
  const NAME = () => vi() ? { spring: 'Xuân', summer: 'Hạ', autumn: 'Thu', winter: 'Đông', ocean: 'Đại dương', pick: 'Đổi cảnh của ô chat' } : { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter', ocean: 'Ocean', pick: 'Change the scene of the chat box' };
  const ICON = {
    spring: '<path d="M8.71 7.47C5.2 4.4 8.2 1.9 12 1.1C15.8 1.9 18.8 4.4 15.29 7.47C17.13 3.18 20.43 5.26 22.37 8.63C22.78 12.49 21.33 16.12 17.33 13.73C21.97 14.15 21.01 17.94 18.41 20.82C14.86 22.4 10.97 22.15 12 17.6C13.03 22.15 9.14 22.4 5.59 20.82C2.99 17.94 2.03 14.15 6.67 13.73C2.67 16.12 1.22 12.49 1.63 8.63C3.57 5.26 6.87 3.18 8.71 7.47Z"/><path d="M12 12L12 8.7M12 12L15.14 10.98M12 12L13.94 14.67M12 12L10.06 14.67M12 12L8.86 10.98"/>',
    summer: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    autumn: '<path d="M12 2.6L14.4 7.4L17 6L16.3 11L21.8 9.6L20.4 13L22.4 14.8L17.2 17.6L17.4 19.8L12 19L6.6 19.8L6.8 17.6L1.6 14.8L3.6 13L2.2 9.6L7.7 11L7 6L9.6 7.4Z"/><path d="M12 19L12 22.2"/>',
    winter: '<path d="m10 20-1.25-2.5L6 18M10 4 8.75 6.5 6 6M14 20l1.25-2.5L18 18M14 4l1.25 2.5L18 6M17 21l-3-6h-4M17 3l-3 6 1.5 3M2 12h6.5L10 9M20 10l-1.5 2 1.5 2M22 12h-6.5L14 15M4 10l1.5 2L4 14M7 21l3-6-1.5-3M7 3l3 6h4"/>',
    ocean: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>'
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, soft = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, out = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const seed = n => { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const RADIUS = 22;
  const nhat = (h, k) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(h.slice(i, i + 2), 16), 255, k)).toString(16).padStart(2, '0')).join('');   // pha thêm trắng: giao diện sáng dùng màu dịu hơn để không gắt trên nền trắng
  /* hình vẽ sẵn: vẽ một lần ở độ nét của màn hình, sau đó chỉ dán lại nên mỗi khung hình rất nhẹ */
  const sprite = (w, h, dpr, draw) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr); draw(x); c.w = w; c.h = h; return c; };

  /* E: kích thước và trạng thái dùng chung. fw, fh: ô nhập; sw, sh: khung quanh ô; T, S: lề trên và hai bên; k: tỉ lệ (khung chat thì nhỏ lại để không che tin nhắn);
     age: số giây từ lúc mùa này hiện ra; ptr: con trỏ theo toạ độ của khung quanh ô; tap: đúng ở khung hình vừa có một cú bấm hoặc chạm */
  const SCENE = {};

  /* dùng chung cho các cảnh cây cỏ */
  const bend = E => (o, dt, now, reach, height, power) => {   // lò xo: gió đưa nhẹ, con trỏ tới gần thì ngả ra
    let to = Math.sin(now * .9 + o.ph + o.x * .012) * .045 + Math.sin(now * .37 + o.x * .006) * .035; const p = E.ptr;
    if (p.on) { const dx = E.S + o.x + Math.sin(o.a) * height * .6 - p.x, dy = p.y - E.T; if (Math.abs(dx) < reach && dy > -height - 26 && dy < 16) to += (dx < 0 ? -1 : 1) * (1 - Math.abs(dx) / reach) * power + clamp(p.vx * .0009, -.2, .2); }
    if (dt) { o.va += ((to - o.a) * 58 - o.va * 6.5) * dt; o.a += o.va * dt; } else if (!E.age) o.a = to;
  };
  const blades = (d, tones, sd, w, h, n) => { const r = seed(sd); return Array.from({ length: 6 }, () => sprite(w, h, d, x => { for (let i = 0; i < n; i++) { const b = w / 2 + (r() - .5) * w * .4, t = h * (.45 + r() * .53), l = (r() - .5) * w * .62, q = w * .036, g = x.createLinearGradient(0, h, 0, h - t), m = (r() * (tones.length - 1)) | 0; g.addColorStop(0, tones[m]); g.addColorStop(1, tones[m + 1]); x.fillStyle = g; x.beginPath(); x.moveTo(b - q, h); x.quadraticCurveTo(b - q * .5 + l * .2, h - t * .6, clamp(b + l, .5, w - .5), h - t); x.quadraticCurveTo(b + q + l * .25, h - t * .5, b + q, h); x.fill(); } })); };   // sáu khóm cỏ khác nhau
  const wood = (seg, [lo, mid, hi], d) => {   // thân và cành: khối tối, mặt sáng ở phía nắng, vài vệt vỏ cây
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const [x, y, u, v, w] of seg) { a = Math.min(a, x - w, u - w); b = Math.min(b, y - w, v - w); e = Math.max(e, x + w, u + w); f = Math.max(f, y + w, v + w); } a -= 1; b -= 1; const r = seed(3);
    const im = sprite(e - a + 1, f - b + 1, d, x => { x.translate(-a, -b); x.lineCap = x.lineJoin = 'round'; const go = (c, k, o) => { x.strokeStyle = c; for (const [p, q, u, v, w] of seg) { const n = Math.hypot(u - p, v - q) || 1, s = o * w, i = (v - q) / n * s, j = -(u - p) / n * s, g = i * -.5 + j * -.86 < 0 ? -1 : 1; x.lineWidth = Math.max(.4, w * k); x.beginPath(); x.moveTo(p + i * g, q + j * g); x.lineTo(u + i * g, v + j * g); x.stroke(); } }; go(lo, 1, 0); go(mid, .58, .14); go(hi, .16, .3);
      x.strokeStyle = lo; x.globalAlpha = .55; x.lineWidth = .5; for (const [p, q, u, v, w] of seg) if (w > 3) for (let i = 0; i < 3; i++) { const t = r(), m = mix(p, u, t), k = mix(q, v, t), n = Math.hypot(u - p, v - q) || 1, i1 = -(v - q) / n * w * .34, j1 = (u - p) / n * w * .34; x.beginPath(); x.moveTo(m - i1, k - j1); x.quadraticCurveTo(m + (r() - .5), k + 1, m + i1 * .5, k + j1 * .5); x.stroke(); } });
    im.ox = a; im.oy = b; return im;
  };

  /* ------------------------------------------------------------------ XUÂN, hoa đào: cây đào mọc trên mép ô, cánh hoa rơi và đọng lại, đôi én bay qua */
  SCENE.spring = E => {
    const { sky, inn } = E; let A = null, box = '', trees = [], rest = [], air = [], birds = [], sprouts = [], layer = null, dirty = true, cap = 0;
    const swing = bend(E), x0 = RADIUS - 8, span = () => E.fw - 2 * x0;
    const TONE = [['#cf4a74', '#b03060', '#e487a6'], ['#ee7ba1', '#d44a7b', '#f9b9cd'], ['#f5a0bb', '#dc5e88', '#fdd9e4']];   // [giữa cánh, gốc cánh, đầu cánh]: đậm nằm sau, nhạt nằm trước

    function art() {
      const d = E.dpr, dark = E.dark(), r = seed(18), T = dark ? TONE : TONE.map((t, i) => t.map((h, j) => nhat(h, [.32, .26, .2][i] + (j === 1 ? .06 : 0)))); A = { bark: dark ? ['#6d4c42', '#8f6a5b', '#b08a76'] : ['#745a50', '#957565', '#bb9a86'] };
      const petal = (x, L, w) => { x.beginPath(); x.moveTo(0, -.5); x.bezierCurveTo(-w * .8, -L * .26, -w * 1.2, -L * .84, -w * .22, -L * .98); x.quadraticCurveTo(0, -L * 1.06, w * .22, -L * .98); x.bezierCurveTo(w * 1.2, -L * .84, w * .8, -L * .26, 0, -.5); };
      const fill = (x, t, L, w) => { const [a, b, e] = T[t], g = x.createLinearGradient(0, -1, 0, -L); g.addColorStop(0, b); g.addColorStop(.38, a); g.addColorStop(1, e); petal(x, L, w); x.fillStyle = g; x.fill(); x.strokeStyle = dark ? 'rgba(158,34,82,.34)' : 'rgba(190,84,122,.30)'; x.lineWidth = .4; x.stroke(); };
      A.bloom = TONE.map((_, t) => [0, 1].map(dbl => sprite(24, 24, d, x => {
        x.translate(12, 12); const ring = (L, w, o) => { for (let i = 0; i < 5; i++) { x.save(); x.rotate(i / 5 * TAU + o + (r() - .5) * .12); fill(x, t, L * (.95 + r() * .09), w); x.restore(); } }; ring(10.6, 5.3, 0); if (dbl) ring(7.3, 4, TAU / 10);
        for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + r() * .3, q = 2.6 + r() * 2.7; x.strokeStyle = 'rgba(255,232,238,.85)'; x.lineWidth = .38; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); x.stroke(); x.fillStyle = i % 4 ? '#f8d57c' : dark ? '#b22d55' : '#c9607f'; x.beginPath(); x.arc(Math.cos(a) * q, Math.sin(a) * q, .6, 0, TAU); x.fill(); }
        x.fillStyle = dark ? '#a5244f' : '#c2587c'; x.beginPath(); x.arc(0, 0, 1.15, 0, TAU); x.fill();
      })));
      const cup = x => { x.fillStyle = dark ? '#7f3a3c' : '#a4696a'; x.beginPath(); x.ellipse(0, -.4, 1.7, 1.9, 0, 0, TAU); x.fill(); };
      A.side = TONE.map((_, t) => sprite(20, 16, d, x => { x.translate(10, 14); for (const a of [-.95, .95, -.42, .42, 0]) { x.save(); x.rotate(a); fill(x, Math.abs(a) > .9 ? 0 : t, a ? 9.6 : 10.4, 4.6); x.restore(); } cup(x); }));
      A.bud = sprite(10, 12, d, x => { x.translate(5, 10); fill(x, 0, 7.6, 3.4); x.save(); x.rotate(.22); fill(x, 1, 6.6, 2); x.restore(); cup(x); });
      A.leaf = ['#8fb457', '#6f9a48', '#a98a4e'].map(h => dark ? h : nhat(h, .2)).map(a => sprite(14, 6, d, x => { x.fillStyle = a; x.beginPath(); x.moveTo(0, 3); x.bezierCurveTo(4, -.4, 10, .4, 14, 3); x.bezierCurveTo(10, 5.6, 4, 6.4, 0, 3); x.fill(); x.strokeStyle = 'rgba(240,246,200,.5)'; x.lineWidth = .45; x.beginPath(); x.moveTo(.6, 3); x.lineTo(12.4, 3); x.stroke(); }));
      A.petal = TONE.map((_, t) => sprite(12, 12, d, x => { x.translate(6, 11); fill(x, t, 9.6, 4.6); }));
      A.tuft = blades(d, dark ? ['#33502d', '#4c6f3b', '#6d9448'] : ['#86a774', '#9dbd80', '#b6d392'], 23, 22, 18, 6);
    }

    /* một cành: trục chính gấp khúc, nhánh con so le, hoa bám theo nhánh. Toạ độ riêng: gốc cành ở (0,0), cành chạy theo +x */
    function limb(r, L, w, turn, z) {
      const seg = [], fl = [], n = Math.max(4, Math.round(L / 9)), put = (x, y, big, tip) => { const q = r(), s = (.56 + r() * .27) * big; fl.push({ x: x * z, y: y * z, s: s * Math.pow(z, .72), r: r() * TAU, k: tip && q < .6 ? 3 : q < .6 ? 0 : q < .8 ? 1 : q < .9 ? 2 : 3, t: r() < .3 ? 0 : r() < .55 ? 1 : 2, v: r() < .55 ? 1 : 0, back: r() < .34, o: 0, d: r() * .6 }); };
      const grow = (x, y, a, len, wd, m, cur, twig) => { let px = x, py = y; for (let i = 1; i <= m; i++) { const h = a + cur * i / m + (i % 2 ? 1 : -1) * (.1 + r() * .16), s = len / m, nx = px + Math.cos(h) * s, ny = py + Math.sin(h) * s, u = i / m; seg.push([px * z, py * z, nx * z, ny * z, Math.max(.7, wd * (1 - u * .72)) * z]);
        if (twig || i > 1) { const c = twig ? 1 + (r() < .16) : (r() < .7) + (r() < .14); for (let q = 0; q < c; q++) put(mix(px, nx, r()) + (r() - .5) * 5, mix(py, ny, r()) + (r() - .5) * 5, 1, twig && i === m && q); }
        if (!twig && i > 1 && i < m) { const sd = i % 2 ? 1 : -1; grow(nx, ny, h + sd * (.55 + r() * .4), len * (.2 + r() * .17) * (1.15 - u * .5), wd * .42, 3, -sd * .25, true); }
        px = nx; py = ny; } fl.push({ x: px * z, y: py * z, s: (.5 + r() * .2) * Math.pow(z, .72), r: a + cur, k: r() < .5 ? 4 : 3, t: (r() * 3) | 0, back: false, o: 0, d: .5 }); };
      grow(0, 0, 0, L, w, n, turn, false); return { seg, fl };
    }
    const TREE = [
      { u: .79, z: 1, sd: 5, trunk: [[0, -3], [-3, -10], [3, -20], [-2, -30], [2, -40]], w: 8.4, limbs: [[2, .3, -2.94, 134, 4.8, .2], [3, .5, -2.52, 88, 4.2, .3], [4, 0, -1.94, 56, 3.9, .1], [4, 0, -1.26, 52, 3.6, .1], [3, .2, -.78, 70, 3.9, -.2], [2, .7, -.3, 74, 3.6, -.3]] },
      { u: .13, z: .74, sd: 12, trunk: [[0, -2], [2, -10], [-1, -20]], w: 5.6, limbs: [[2, 0, -2.4, 46, 3, .5], [2, 0, -1.5, 50, 3, .1], [1, .5, -.7, 74, 3.2, .16]] }
    ];

    const heap = x => { let q = .5; for (const t of trees) q += 2.9 * Math.exp(-(((x - t.x) / (52 * t.z)) ** 2)); return q * soft(Math.min(x - x0, E.fw - x0 - x) / 26); };   // cánh hoa dồn dày quanh gốc
    const flake = o => Object.assign({ t: (Math.random() * 3) | 0, s: (.4 + Math.random() * .24) * (E.k < 1 ? .72 : 1), a: Math.random() * TAU, f: .5 + Math.random() * .5, vx: 0, vy: 8, g: 13 + Math.random() * 13, w: (Math.random() - .5) * 3, sp: .7 + Math.random() * 1.4, ph: Math.random() * TAU, fl: 1.2 + Math.random() * 2.2 }, o);

    function plan() {
      const W = E.fw, tight = W < 460, zz = E.k * (tight && E.k === 1 ? .76 : 1); layer = null; dirty = true;
      trees = TREE.map(T => { const r = seed(T.sd), z = T.z * zz, at = (i, f) => { const a = T.trunk[i], b = T.trunk[Math.min(T.trunk.length - 1, i + 1)]; return [mix(a[0], b[0], f) * z, mix(a[1], b[1], f) * z]; };
        const seg = T.trunk.slice(1).map((p, i) => [T.trunk[i][0] * z, T.trunk[i][1] * z, p[0] * z, p[1] * z, T.w * (1 - i / T.trunk.length * .42) * z]); seg.unshift([-4.6 * z, -1.4 * z, 0, -7 * z, 3.6 * z], [5 * z, -1.4 * z, 0, -6 * z, 3.2 * z]);
        return { x: x0 + span() * T.u, z, im: wood(seg, A.bark, E.dpr), limbs: T.limbs.map(([i, f, a, L, w, cur], n) => { const b = limb(r, L, w, cur, z); return { j: at(i, f), a0: a, L: L * z, im: wood(b.seg, A.bark, E.dpr), fl: b.fl, a: 0, va: 0, ph: r() * TAU, d: .1 + n * .12 }; }) }; });
      const r = seed(44); cap = Math.round(W / (tight ? 3.6 : 4.4) * (E.k < 1 ? .8 : 1)); rest = [];
      for (let n = 0; rest.length < cap && n < 4000; n++) { const x = x0 + r() * span(), q = heap(x); if (r() * 3.6 > q) continue; rest.push({ x, y: 1.4 - r() * q * E.k, t: (r() * 3) | 0, s: (.4 + r() * .24) * (E.k < 1 ? .72 : 1), a: r() * TAU, f: .4 + r() * .5 }); }
      sprouts = []; for (let x = x0 + 6; x < W - x0 - 6; x += (9 + r() * 15) * (E.k < 1 ? .7 : 1)) sprouts.push({ x, i: (r() * 6) | 0, s: (.34 + r() * .3 + .22 * Math.min(1, heap(x) / 3)) * (E.k < 1 ? .62 : 1) * soft(Math.min(x - x0, W - x0 - x) / 24 + .2), f: r() < .5 ? 1 : -1, a: 0, va: 0, ph: r() * TAU });
      if (!air.length) air = Array.from({ length: E.k < 1 ? 5 : tight ? 9 : 14 }, () => fall(true));
      if (!birds.length) birds = [0, 1].map(i => ({ on: false, wait: 1.6 + i * .35, x: 0, y: 0, dir: 1, v: 0, i, ph: i * 2 }));
    }
    function fall(any) {   // cánh hoa rụng từ một bông bất kỳ trên cây, thỉnh thoảng bay từ xa tới
      const T = trees[Math.random() < .78 ? 0 : 1], b = T.limbs[(Math.random() * T.limbs.length) | 0], f = b.fl[(Math.random() * b.fl.length) | 0], [x, y] = spot(T, b, f);
      return Math.random() < .7 && !any ? flake({ x, y, age: 0 }) : flake({ x: Math.random() * E.sw, y: any ? Math.random() * E.T * .85 : -10, age: any ? 1 : 0 });
    }
    const spot = (T, b, f) => { const c = Math.cos(b.a0 + b.a), s = Math.sin(b.a0 + b.a); return [E.S + T.x + b.j[0] + c * f.x - s * f.y, E.T + b.j[1] + s * f.x + c * f.y]; };
    const paint = (c, l, x, y) => { c.save(); c.translate(x, y); c.rotate(l.a); c.scale(l.s, l.s * l.f); c.drawImage(A.petal[l.t], -6, -6, 12, 12); c.restore(); };
    function redraw() { const w = E.fw + 20, H = 20; if (!layer) layer = sprite(w, H, E.dpr, () => { }); const c = layer.getContext('2d'); c.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); c.clearRect(0, 0, w, H); for (const l of rest) paint(c, l, l.x + 10, l.y + 14); dirty = false; }

    function bloom(c, f, g) {   // 0 nhìn thẳng, 1 nghiêng, 2 nhìn ngang, 3 nụ (nở khi con trỏ tới gần), 4 chồi lá
      const s = f.s * out((E.age - .45 - f.d) / .7) * g; if (s <= 0) return; c.save(); c.translate(f.x, f.y); c.rotate(f.r);
      if (f.k === 4) { for (const [i, a] of [[0, -.5], [1, .12], [2, .66]]) { c.save(); c.rotate(a); c.scale(s * 1.25, s * 1.15); c.drawImage(A.leaf[i], 0, -3, 14, 6); c.restore(); } }
      else if (f.k === 2) { c.scale(s, s); c.drawImage(A.side[f.t], -10, -14, 20, 16); }
      else if (f.k === 3) { if (f.o < .98) { c.save(); c.scale(s * 1.05 * (1 - f.o * .5), s * 1.05); c.globalAlpha *= 1 - f.o; c.drawImage(A.bud, -5, -10, 10, 12); c.restore(); } if (f.o > .02) { const q = s * out(f.o) * 1.08; c.globalAlpha *= Math.min(1, f.o * 2); c.scale(q, q); c.drawImage(A.bloom[2][1], -12, -12, 24, 24); } }
      else { c.scale(s, s * (f.k ? .62 : .96)); c.drawImage(A.bloom[f.back ? 0 : f.t][f.v], -12, -12, 24, 24); }
      c.restore();
    }

    function tree(T, dt, now) {
      const c = sky, p = E.ptr, X = E.S + T.x, Y = E.T, near = p.on && Math.abs(p.x - X) < 130 * T.z + 20 && p.y < Y + 8;
      for (const b of T.limbs) {
        let to = Math.sin(now * .85 + b.ph) * .02 + Math.sin(now * .33 + b.ph * 2) * .02;
        if (near) { const a = b.a0 + b.a, dx = p.x - X - b.j[0], dy = p.y - Y - b.j[1], lx = Math.cos(a) * dx + Math.sin(a) * dy, ly = -Math.sin(a) * dx + Math.cos(a) * dy; if (lx > 4 && lx < b.L + 14 && Math.abs(ly) < 30) { const q = (1 - Math.abs(ly) / 30) * Math.min(1, lx / b.L + .2); to += (ly < 0 ? 1 : -1) * q * .2 + clamp((-Math.sin(a) * p.vx + Math.cos(a) * p.vy) * .0007, -.16, .16) * q; if (E.tap) b.va += (ly < 0 ? 1 : -1) * q * 1.5; for (let n = E.tap ? 5 : 1; dt && n-- && air.length < (E.k < 1 ? 22 : 46);) if (E.tap || Math.random() < Math.min(26, 3 + Math.hypot(p.vx, p.vy) * .07) * q * dt) { let x = 0, y = 0, best = 1e9; for (let i = 0; i < 4; i++) { const e = spot(T, b, b.fl[(Math.random() * b.fl.length) | 0]), m = Math.hypot(e[0] - p.x, e[1] - p.y); if (m < best) { best = m; [x, y] = e; } } air.push(flake({ x, y, age: 0, vx: p.vx * .12 + (Math.random() - .5) * 26, vy: -8 - Math.random() * 18, extra: true })); } } }
        if (dt) { b.va += ((to - b.a) * 46 - b.va * 4.4) * dt; b.a += b.va * dt; } else if (!E.age) b.a = to;
        if (dt) for (const f of b.fl) if (f.k === 3) { let hit = false; if (near) { const [x, y] = spot(T, b, f); hit = Math.hypot(x - p.x, y - p.y) < 46 * E.k + 8; } f.hold = hit ? 5 : Math.max(0, (f.hold || 0) - dt); f.o = clamp(f.o + (f.hold ? 2.4 : -.7) * dt, 0, 1); }
      }
      const part = (b, back) => { const g = out((E.age - b.d) / .9); if (g <= 0) return; c.save(); c.translate(X + b.j[0], Y + b.j[1]); c.rotate(b.a0 + b.a); c.scale(g, g); if (back) { for (const f of b.fl) if (f.back) bloom(c, f, 1); c.drawImage(b.im, b.im.ox, b.im.oy, b.im.w, b.im.h); } else for (const f of b.fl) if (!f.back) bloom(c, f, 1); c.restore(); };
      T.limbs.forEach(b => part(b, true)); c.save(); c.translate(X, Y); const g = out(E.age / .7); c.scale(1, g); c.drawImage(T.im, T.im.ox, T.im.oy, T.im.w, T.im.h); c.restore(); T.limbs.forEach(b => part(b, false));
    }

    /* chim én nhìn nghiêng, đầu hướng +x: lưng xanh đen, bụng kem, họng đỏ gạch, đuôi chẻ đôi; f: độ xoè của cánh (1 xoè hết, 0 khép ngang thân) */
    function bird(c, f, dark) {
      const wing = dark ? '#5f76b0' : '#26345c', far = dark ? '#465a90' : '#435586', back = dark ? '#748bc4' : '#1f2c50', belly = dark ? '#f3ece0' : '#f4ead9', red = '#c2512f', edge = dark ? 'rgba(214,226,255,.4)' : 'rgba(160,180,226,.55)';
      const liem = (x, y, k, g, col) => {   // cánh lưỡi liềm: gập ở khuỷu rồi vuốt nhọn về sau
        const s = Math.abs(g), d = g < 0 ? 1 : -1, X = (a, b) => x + a * k - (1 - s) * b * 5, Y = b => y + d * b * 21 * k * (.12 + .88 * s);
        c.beginPath(); c.moveTo(X(4.6, 0), y); c.bezierCurveTo(X(6.6, .2), Y(.24), X(5.6, .4), Y(.46), X(2.2, .55), Y(.6)); c.bezierCurveTo(X(-1.4, .7), Y(.76), X(-6.4, .9), Y(.92), X(-12, 1), Y(1)); c.bezierCurveTo(X(-7.8, .8), Y(.76), X(-5.2, .6), Y(.54), X(-4.6, .35), Y(.34)); c.bezierCurveTo(X(-4.2, .2), Y(.2), X(-4.4, .1), Y(.1), X(-4.8, 0), y); c.closePath(); c.fillStyle = col; c.fill();
        c.strokeStyle = edge; c.lineWidth = .55; c.beginPath(); c.moveTo(X(3.6, .1), Y(.12)); c.bezierCurveTo(X(4.4, .3), Y(.34), X(2.4, .5), Y(.52), X(-3.4, .8), Y(.8)); c.stroke();
      };
      liem(2.6, .4, .88, -f, far);
      // đuôi chẻ đôi, hai lông ngoài dài và mảnh
      c.fillStyle = back; c.beginPath(); c.moveTo(-3.6, -1.9); c.bezierCurveTo(-9, -1.8, -16, -3.2, -23.5, -5.6); c.bezierCurveTo(-17, -2.6, -13, -.9, -10.6, .2); c.bezierCurveTo(-13.4, .9, -17, 2, -22, 4.2); c.bezierCurveTo(-15.6, 2.9, -9.6, 1.8, -3.6, 1); c.closePath(); c.fill();
      // thân: lưng xanh đen, bụng kem, họng đỏ gạch
      c.beginPath(); c.moveTo(13.6, -.5); c.bezierCurveTo(11.8, -1.5, 11.6, -3.5, 8.6, -3.6); c.bezierCurveTo(4.4, -3.8, -1.6, -3, -7.4, -.6); c.bezierCurveTo(-2.4, 2.6, 4.2, 3.7, 8.6, 2.5); c.bezierCurveTo(10.8, 1.9, 11.6, .5, 13.6, -.5); c.closePath(); c.fillStyle = belly; c.fill(); c.save(); c.clip();
      c.fillStyle = red; c.beginPath(); c.ellipse(10, 1.3, 2.9, 2, -.35, 0, TAU); c.fill();
      c.fillStyle = back; c.beginPath(); c.moveTo(15, -.4); c.bezierCurveTo(11.4, .1, 9.6, .4, 7.6, 1.5); c.bezierCurveTo(6.8, 1.9, 6.2, .9, 5.4, .2); c.bezierCurveTo(1, .4, -4, .3, -9, .6); c.lineTo(-9, -6); c.lineTo(15, -6); c.closePath(); c.fill(); c.restore();
      c.fillStyle = dark ? '#10131c' : '#f4ead9'; c.beginPath(); c.arc(10.4, -1.5, .5, 0, TAU); c.fill();
      liem(1.2, -.6, 1, f, wing);
    }
    function swallow(b, dt, now) {
      const c = sky, p = E.ptr; if (!b.on) { b.wait -= dt; if (b.wait > 0 || !dt) return; b.on = true; b.dir = b.i ? birds[0].dir : Math.random() < .5 ? 1 : -1; b.x = b.dir > 0 ? -10 - b.i * 34 : E.sw + 10 + b.i * 34; b.y = b.i ? birds[0].y + 20 * E.k + 4 : E.T * (.2 + Math.random() * .3); b.y0 = b.y; b.v = 74 + Math.random() * 12; b.vy = 0; }
      if (dt) { let to = Math.sin(now * 1.1 + b.ph) * 15 + (b.y0 - b.y) * .8; if (p.on) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < 60) to += (b.y < p.y ? -1 : 1) * (1 - d / 60) * 150; } b.vy += (to - b.vy) * Math.min(1, 3.4 * dt); b.x += b.dir * b.v * (E.k < 1 ? .7 : 1) * dt; b.y = clamp(b.y + b.vy * dt, 8, E.T - 22); if (b.x < -60 || b.x > E.sw + 60) { b.on = false; b.wait = b.i ? birds[0].wait + .3 : 6 + Math.random() * 6; return; } }
      const a = clamp(Math.min(b.x, E.sw - b.x) / 46, 0, 1) * (E.dark() ? .85 : .9); if (a <= 0) return; const beat = Math.sin(now * .9 + b.ph) > -.25 ? .62 + .36 * Math.sin(now * 15 + b.ph) : .9, z = (E.k < 1 ? .5 : .76) * (b.i ? .84 : 1);   // vỗ một đợt rồi lượn
      c.save(); c.globalAlpha = a; c.translate(b.x, b.y); c.scale(b.dir * z, z); c.rotate(Math.atan2(b.vy, b.v) * .8); bird(c, beat, E.dark()); c.restore();
    }

    return {
      top: 124,
      resize() { const id = [E.fw, E.dpr, E.dark(), E.k].join(); if (id === box) return; box = id; art(); plan(); },
      inside() {
        const W = E.fw, H = E.fh, dark = E.dark(), r = seed(8), blob = (x, y, R, a) => { const g = inn.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, dark ? `rgba(226,92,140,${a})` : `rgba(246,176,200,${a * 1.15})`); g.addColorStop(1, dark ? 'rgba(226,92,140,0)' : 'rgba(246,176,200,0)'); inn.fillStyle = g; inn.fillRect(x - R, y - R, R * 2, R * 2); };
        blob(W * .8, 0, Math.min(210, W * .42), .13); blob(W * .13, 0, Math.min(120, W * .26), .09); blob(W, H, Math.min(150, W * .32), .07);
        for (let i = 0; i < (W < 460 ? 9 : 16); i++) { const u = .62 + r() * .36, l = { t: (r() * 3) | 0, s: (.42 + r() * .3) * (E.k < 1 ? .8 : 1), a: r() * TAU, f: .5 + r() * .5 }; inn.globalAlpha = (dark ? .16 : .3) + r() * .16; paint(inn, l, u * W, 8 + r() * (H - 16)); } inn.globalAlpha = 1;
      },
      frame(dt, now) {
        const c = sky, S = E.S, T = E.T, p = E.ptr, L = S + x0, R = L + span();
        for (const b of birds) swallow(b, dt, now);
        for (const t of sprouts) { swing(t, dt, now, 30, 14 * E.k, .5); const g = out(E.age / .7); c.save(); c.translate(S + t.x, T + .8); c.rotate(t.a); c.scale(t.s * t.f, t.s * g); const im = A.tuft[t.i]; c.drawImage(im, -im.w / 2, -im.h, im.w, im.h); c.restore(); }
        for (const t of trees) tree(t, dt, now);
        if (dt && p.on && (E.tap || Math.abs(p.vx) + Math.abs(p.vy) > 40) && p.y > T - 26 && p.y < T + 14) {   // quét con trỏ qua mép ô: cánh hoa bay lên
          const px = p.x - S, py = p.y - T; let hit = 0; rest = rest.filter(l => { const dx = l.x - px, dy = l.y - py; if (hit > 20 || dx * dx + dy * dy * .5 > 340 || Math.random() < .3) return true; hit++; air.push(flake({ t: l.t, s: l.s, a: l.a, x: S + l.x, y: T + l.y - 1, age: 1, vx: clamp(p.vx * (.2 + Math.random() * .3), -170, 170) + (Math.random() - .5) * 46, vy: -34 - Math.random() * 66 - Math.min(46, Math.abs(p.vy) * .1), w: (Math.random() - .5) * 10, extra: true })); return false; }); if (hit) dirty = true;
        }
        const grow = out((E.age - .3) / .9);
        for (let i = air.length - 1; i >= 0; i--) {
          const l = air[i]; if (dt) {
            l.age += dt; const wind = Math.sin(now * l.sp + l.ph) * 20 - 7 + Math.sin(now * .21) * 9; let g = 0; if (p.on) { const d = Math.hypot(l.x - p.x, l.y - p.y); if (d < 64) g = p.vx * (1 - d / 64) * 1.4; }
            l.vx += (wind + g - l.vx) * Math.min(1, 1.8 * dt); l.vy += (l.g * (1 + .4 * Math.sin(now * l.sp * 2 + l.ph)) - l.vy) * Math.min(1, 2 * dt); l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.w * dt; l.w *= 1 - .2 * dt;
            const land = l.x > L && l.x < R && l.vy > 0 && l.y > T - heap(l.x - S) * E.k * .8 && l.y < T + 14;
            if (land) { const o = { x: l.x - S, y: 1.2 - Math.random() * heap(l.x - S) * E.k, t: l.t, s: l.s, a: l.a, f: .4 + Math.random() * .5 }; rest.push(o); if (rest.length > cap + 14) { rest.splice((Math.random() * 20) | 0, 1); dirty = true; } if (layer && !dirty) paint(layer.getContext('2d'), o, o.x + 10, o.y + 14); }
            if (land || l.y > T + E.fh * .5 || l.x < -20 || l.x > E.sw + 20) { if (l.extra) air.splice(i, 1); else air[i] = fall(); continue; }
          }
          const a = Math.min(1, l.age * 2.5) * clamp((l.y + 6) / 26, 0, 1) * clamp(Math.min(l.x, E.sw - l.x) / 30, 0, 1) * (l.y > T + 4 ? clamp(1 - (l.y - T - 4) / (E.fh * .4), 0, 1) : 1) * grow; if (a < .02) continue;
          c.save(); c.globalAlpha = a; c.translate(l.x, l.y); c.rotate(l.a); const q = Math.cos(now * l.fl + l.ph); c.scale(l.s * 1.1, l.s * 1.1 * (Math.abs(q) < .16 ? .16 : q)); c.drawImage(A.petal[l.t], -6, -6, 12, 12); c.restore();
        }
        if (dirty) redraw(); c.globalAlpha = grow; c.drawImage(layer, S - 10, T - 14, layer.w, layer.h); c.globalAlpha = 1;
      }
    };
  };

  /* ------------------------------------------------------------------ HẠ, cây cỏ: vòm lá, đồng cỏ gợn theo gió, dương xỉ, hướng dương, chuồn chuồn; tối thì có đom đóm */
  SCENE.summer = E => {
    const { sky, inn } = E, swing = bend(E); let A = null, box = '', trees = [], rows = [], ferns = [], stems = [], motes = [], flies = [], drops = [], spots = [], shake = 0;
    const x0 = RADIUS - 8, near = u => Math.min(1, Math.exp(-(((u - .17) / .13) ** 2)) + Math.exp(-(((u - .77) / .19) ** 2)));   // rậm ở hai bên, giữa thoáng

    function art() {
      const d = E.dpr, dark = E.dark(), G = dark ? ['#17331d', '#24502a', '#367238', '#559a45', '#86c25a'] : ['#457c4d', '#5f9a5c', '#80b56c', '#a4cc83', '#cce4a6'];
      A = { G, bark: dark ? ['#4c3d30', '#6d5945', '#8d775c'] : ['#7a6552', '#9a8067', '#bca283'] };
      A.clump = [0, 1, 2, 3].map(v => sprite(60, 54, d, x => {   // một đám lá: lá nhỏ xếp từ tối lên sáng, nắng từ trên xuống
        const r = seed(40 + v), L = []; x.translate(30, 28); x.fillStyle = G[0]; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; x.beginPath(); x.ellipse(Math.cos(a) * 12, Math.sin(a) * 10, 8.5, 8, 0, 0, TAU); x.fill(); } x.beginPath(); x.arc(0, 0, 13, 0, TAU); x.fill();
        for (let i = 0; i < 210; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 22.5 * (1 + .1 * Math.sin(a * 5 + v)), y = Math.sin(a) * q * .9; L.push([Math.cos(a) * q * 1.08, y, (-Math.cos(a) * q * .3 - y * .95) / 23 + (r() - .5) * .75, a + (r() - .5) * 1.5, r()]); } L.sort((a, b) => a[2] - b[2]);
        for (const [px, py, l, a, s] of L) { x.save(); x.translate(px, py); x.rotate(a); const m = clamp((l + .95) / 1.9 * 5 | 0, 0, 4), z = .82 + s * .4; x.scale(z, z); x.fillStyle = G[m]; x.beginPath(); x.moveTo(-3.4, 0); x.quadraticCurveTo(-.4, -2.3, 3.6, 0); x.quadraticCurveTo(-.4, 2.3, -3.4, 0); x.fill(); if (m > 2) { x.strokeStyle = 'rgba(240,255,200,.32)'; x.lineWidth = .35; x.beginPath(); x.moveTo(-2.8, 0); x.lineTo(3, 0); x.stroke(); } x.restore(); }
      }));
      A.grass = [blades(d, [G[0], G[1], G[2]], 51, 26, 44, 8), blades(d, [G[1], G[2], G[3]], 52, 26, 32, 9), blades(d, [G[2], G[3], G[4]], 53, 24, 22, 9)];
      A.frond = [0, 1].map(v => sprite(46, 34, d, x => {   // lá dương xỉ mọc từ góc trái dưới, cong sang phải
        const P = t => [3 + 40 * t, 32 - 46 * t * (1 - t * .62) + 3 * t * t]; x.strokeStyle = G[1]; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= 20; i++) { const [a, b] = P(i / 20); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke();
        for (let i = 3; i < 25; i++) { const t = i / 25, [a, b] = P(t), [e, f] = P(t + .02), h = Math.atan2(f - b, e - a), L = 9.6 * Math.sin(Math.min(1, t * 1.6 + .16) * Math.PI * .52) * (1 - t * .78); for (const q of [-1, 1]) { x.save(); x.translate(a, b); x.rotate(h + q * 1.12); x.fillStyle = G[q < 0 ? 3 : 2 - v * (i % 2)]; x.beginPath(); x.moveTo(0, -.9); x.quadraticCurveTo(L * .6, -1.5, L, 0); x.quadraticCurveTo(L * .5, 1.2, 0, .9); x.fill(); x.restore(); } }
      }));
      A.big = [0, 1].map(v => sprite(22, 18, d, x => { x.beginPath(); x.moveTo(0, 9); x.bezierCurveTo(1, 1, 10, -1.6, 22, 8); x.bezierCurveTo(13, 19, 2, 18, 0, 9); x.fillStyle = G[v + 2]; x.fill(); x.save(); x.clip(); x.fillStyle = G[v + 1]; x.beginPath(); x.moveTo(0, 9); x.quadraticCurveTo(10, 8, 22, 8); x.lineTo(22, 20); x.lineTo(0, 20); x.fill(); x.restore(); x.strokeStyle = 'rgba(230,250,190,.5)'; x.lineWidth = .5; x.beginPath(); x.moveTo(0, 9); x.quadraticCurveTo(10, 8, 21, 8.1); for (const t of [5, 9.5, 14]) { x.moveTo(t, 8.6); x.lineTo(t + 3.6, 4.2); x.moveTo(t, 8.6); x.lineTo(t + 3.2, 13.4); } x.stroke(); }));
      A.sun = sprite(30, 30, d, x => { x.translate(15, 15); const r = seed(6); for (const [n, L, w, a, b, o] of [[15, 14, 2.9, '#e89a1c', '#f6b92c', .1], [15, 12.6, 2.6, '#f7b92b', '#ffdf62', .31]].map(p => dark ? p : [p[0], p[1], p[2], nhat(p[3], .26), nhat(p[4], .26), p[5]])) for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * TAU + o + (r() - .5) * .1); const l = L * (.92 + r() * .1), g = x.createLinearGradient(0, -4, 0, -l); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.moveTo(-1, -4); x.quadraticCurveTo(-w, -l * .66, 0, -l); x.quadraticCurveTo(w, -l * .66, 1, -4); x.fill(); x.restore(); }
        const g = x.createRadialGradient(-1, -1, .5, 0, 0, 6); g.addColorStop(0, '#6b4420'); g.addColorStop(.6, '#4a2c14'); g.addColorStop(1, '#7a4a18'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 5.9, 0, TAU); x.fill(); for (let i = 0; i < 46; i++) { const q = Math.sqrt(i / 46) * 5.4, a = i * 2.39996; x.fillStyle = i < 16 ? '#8fae4a' : i % 2 ? '#c98a34' : '#2f1b0c'; x.fillRect(Math.cos(a) * q - .3, Math.sin(a) * q - .3, .62, .62); } });
      const five = (a, b, m) => sprite(12, 12, d, x => { x.translate(6, 6); for (let i = 0; i < 5; i++) { x.save(); x.rotate(i / 5 * TAU); x.fillStyle = a; x.beginPath(); x.ellipse(0, -3, 2.3, 2.7, 0, 0, TAU); x.fill(); x.strokeStyle = b; x.lineWidth = .5; x.beginPath(); x.moveTo(0, -1); x.lineTo(0, -4.2); x.stroke(); x.restore(); } x.fillStyle = m; x.beginPath(); x.arc(0, 0, 1.4, 0, TAU); x.fill(); });
      A.w = five('#ffffff', dark ? '#cfd9c0' : '#a9bd92', '#f2c244'); A.y = five(...['#ffd84a', '#e3a51f', '#c9801a'].map(h => dark ? h : nhat(h, .24))); A.b = five(...['#7ea6f0', '#4f79cc', '#fbe08a'].map(h => dark ? h : nhat(h, .24)));
      const glow = (rgb, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.45, `rgba(${rgb},.45)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, n, n); return c; };
      A.spot = glow(dark ? '150,205,96' : '214,232,168', 48); A.fire = glow('214,255,120', 24);
      A.body = [['#e2452c', '#8f2418'], ['#2aa3b4', '#14606c']].map(([a, b]) => sprite(24, 6, d, x => { x.lineCap = 'round'; x.strokeStyle = a; x.lineWidth = 1.7; x.beginPath(); x.moveTo(1.2, 3); x.lineTo(15, 3); x.stroke(); x.strokeStyle = b; x.lineWidth = .5; for (let i = 3; i < 15; i += 2.4) { x.beginPath(); x.moveTo(i, 2.2); x.lineTo(i, 3.8); x.stroke(); } x.fillStyle = a; x.beginPath(); x.ellipse(17.4, 3, 3.1, 1.9, 0, 0, TAU); x.fill(); x.fillStyle = b; x.beginPath(); x.arc(21.4, 3, 1.75, 0, TAU); x.fill(); }));
    }

    // [x, y, cỡ] của từng đám lá so với gốc cây, xếp từ sau ra trước
    const TREE = [
      { u: .815, z: 1, trunk: [[-5, -1.8, 0, -9, 4], [5.4, -1.8, 0, -8, 3.6], [0, -3.4, -1, -20, 7.4], [-1, -20, 1, -38, 6], [0, -30, -17, -50, 3.6], [1, -34, 19, -54, 3.6], [1, -38, 2, -62, 4]], c: [[-30, -53, .82], [31, -56, .84], [1, -62, 1], [-41, -64, .66], [43, -67, .66], [-19, -76, .95], [22, -79, .95], [1, -91, .84], [-33, -80, .6], [36, -86, .55], [-9, -59, .72], [16, -60, .7]] },
      { u: .105, z: .8, trunk: [[-3, -1.4, 0, -6, 2.6], [3.4, -1.4, 0, -6, 2.6], [0, -2, 1, -24, 4.4], [1, -16, -10, -30, 2.4], [1, -18, 12, -32, 2.4]], c: [[-15, -33, .66], [16, -35, .68], [0, -44, .8], [-12, -53, .56], [12, -55, .54], [1, -62, .5]] }
    ];

    function plan() {
      const r = seed(27), W = E.fw, k = E.k, tight = W < 460, x1 = W - x0, at = u => x0 + (x1 - x0) * u, zz = k * (tight && k === 1 ? .86 : 1), end = x => soft(Math.min(x - x0, x1 - x) / (22 * k) + .12);
      trees = TREE.map(T => { const z = T.z * zz; return { x: at(T.u), z, h: 100 * z, im: wood(T.trunk.map(s => s.map(v => v * z)), A.bark, E.dpr), a: 0, va: 0, ph: r() * TAU, c: T.c.map(([x, y, s], i) => ({ x: x * z, y: y * z, s: s * z * 1.04, i: (r() * 4) | 0, f: r() < .5 ? 1 : -1, ox: 0, oy: 0, vx: 0, vy: 0, ph: r() * TAU, d: .12 + i * .035 })) }; });
      rows = [[0, 6.4, .5, .62], [1, 5.6, .52, .5], [2, 5, .56, .34]].map(([q, gap, lo, up]) => { const L = []; for (let x = x0 + 1; x < x1; x += gap * (k < 1 ? .72 : 1) * (.7 + r() * .6)) { const u = (x - x0) / (x1 - x0), n = near(u); L.push({ x, i: (r() * 6) | 0, s: (lo + n * up * .8 + r() * .2) * (k < 1 ? .56 : tight ? .92 : 1) * end(x), f: r() < .5 ? 1 : -1, ph: r() * 1.4, a: 0, va: 0 }); } return L; });
      ferns = [.215, .635, .94].slice(0, tight ? 2 : 3).map((u, i) => ({ x: at(u), s: (i === 1 ? .92 : .78) * zz, a: 0, va: 0, ph: r() * TAU, l: [[-1, -.62], [1, -.62], [-1, -.12], [1, -.16], [-1, .32], [1, .3]].map(([f, a]) => ({ f, a: a + (r() - .5) * .16, v: (r() * 2) | 0, s: .84 + r() * .3 })) }));
      const L = [[.262, 60, 's', .82], [.3, 44, 's', .66, 1], [.232, 34, 'w', 0, 1], [.335, 27, 'b'], [.365, 22, 'w', 0, 1], [.44, 18, 'y'], [.5, 15, 'w', 0, 1], [.555, 23, 'b'], [.585, 30, 'y', 0, 1], [.665, 40, 'b', 0, 1], [.69, 56, 's', .76], [.725, 32, 'y'], [.9, 30, 'b', 0, 1], [.955, 26, 'w'], [.035, 24, 'y'], [.165, 30, 'b', 0, 1]];
      stems = L.filter(p => !tight || !p[4]).map(([u, h, c, s]) => ({ x: at(u), h: h * zz, c, s: (s || .84 + r() * .24) * (k < 1 ? .62 : 1), lean: (r() - .5) * .3, a: 0, va: 0, ph: r() * TAU, d: .15 + r() * .45, r: (r() - .5) * .5, l: c === 's' ? [[.3, 1, .82], [.44, -1, .8], [.62, 1, .62], [.76, -1, .46]] : [[.34, r() < .5 ? 1 : -1, .36], [.58, r() < .5 ? 1 : -1, .28]] }));
      motes = Array.from({ length: k < 1 ? 5 : tight ? 9 : 14 }, () => ({ x: r() * E.sw, y: E.T * (.2 + r() * .75), r: .5 + r() * .8, ph: r() * TAU, v: 2 + r() * 4, vx: 0, vy: 0 }));
      spots = Array.from({ length: tight ? 13 : 22 }, () => { const l = r() < .28; return { u: l ? .02 + r() * .22 : .6 + r() * .4, v: r(), w: (10 + r() * 26) * (k < 1 ? .7 : 1), q: .5 + r() * .4, ph: r() * TAU, l: l ? 1 : 0 }; });
      if (!flies.length) flies = [0, 1].slice(0, k < 1 ? 1 : 2).map(i => ({ t: i, x: E.sw * (i ? .62 : .42), y: E.T * .5, vx: 0, vy: 0, h: i ? Math.PI : 0, tx: E.sw * .45, ty: E.T * .45, go: i, on: null, rest: 0, ph: i * 2 }));
    }
    const puff = (x, y, vx) => drops.push({ x, y, vx: vx * .16 + (Math.random() - .5) * 30, vy: -10 - Math.random() * 16, a: Math.random() * TAU, w: (Math.random() - .5) * 5, sp: 1 + Math.random() * 1.6, fl: 1.6 + Math.random() * 2, ph: Math.random() * TAU, s: (.7 + Math.random() * .5) * (E.k < 1 ? .7 : 1), g: 2 + ((Math.random() * 3) | 0), t: 0 });

    function dragonfly(b, dt, now) {   // bay giật từng quãng, đứng yên giữa không trung, thỉnh thoảng đậu lên ngọn hoa
      const c = sky, p = E.ptr; if (dt) {
        let scare = false; if (p.on) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy); if (d < 46) { scare = true; b.on = null; b.go = .5; b.tx = clamp(b.x + dx / (d || 1) * 120, 20, E.sw - 20); b.ty = clamp(b.y + dy / (d || 1) * 60 - 20, 14, E.T - 26); } }
        b.go -= dt; if (b.on) { b.tx = b.on.tx || b.tx; b.ty = (b.on.ty || b.ty) - 3; if (Math.hypot(b.tx - b.x, b.ty - b.y) < 6) { b.rest -= dt; if (b.rest < 0) { b.on = null; b.go = 0; } } }
        else if (b.go < 0) { if (Math.random() < .34) { const l = stems.filter(o => o.h > 22 * E.k && o.tx); b.on = l[(Math.random() * l.length) | 0] || null; b.rest = 2 + Math.random() * 3; b.go = 9; } else { b.tx = clamp(b.x + (Math.random() - .5) * 260 * E.k, 26, E.sw - 26); b.ty = E.T * (.14 + Math.random() * .52); b.go = .9 + Math.random() * 1.7; } }
        b.sit = b.on && !scare && Math.hypot(b.tx - b.x, b.ty - b.y) < 6; const dx = b.tx - b.x, dy = b.ty - b.y; b.vx += (dx * 20 - b.vx * 7.4) * dt; b.vy += (dy * 20 + (b.sit ? 0 : Math.sin(now * 5 + b.ph) * 26) - b.vy * 7.4) * dt; const v = Math.hypot(b.vx, b.vy), m = 330 * E.k; if (v > m) { b.vx *= m / v; b.vy *= m / v; } b.x += b.vx * dt; b.y += b.vy * dt;
        if (Math.abs(b.vx) > 16) b.dir = b.vx < 0 ? -1 : 1; b.h += (clamp(b.vy * .004, -.5, .5) + (b.sit ? -.22 : -.08) - b.h) * Math.min(1, 7 * dt);
      }
      const z = (E.k < 1 ? .7 : 1) * .98, f = b.sit ? .92 + .08 * Math.sin(now * 2.4) : .8 + .2 * Math.sin(now * 74 + b.ph); c.save(); c.globalAlpha = out((E.age - 1) / .8); c.translate(b.x, b.y); c.scale((b.dir || 1) * z, z); c.rotate(b.h); c.drawImage(A.body[b.t], -14, -3, 24, 6);
      c.fillStyle = E.dark() ? 'rgba(206,236,240,.5)' : 'rgba(126,176,190,.42)'; c.strokeStyle = E.dark() ? 'rgba(222,244,246,.7)' : 'rgba(70,120,136,.6)'; c.lineWidth = .45; for (const [q, l, a] of [[-1, 12.5, -.24], [-1, 11, .34], [1, 9, .2], [1, 8, -.3]]) { c.beginPath(); c.save(); c.translate(3.4 - (a > 0 === q < 0 ? 2.4 : 0), 0); c.rotate(a); c.ellipse(0, q * l * .5 * f, 1.75, l * .5 * Math.abs(f) + .4, 0, 0, TAU); c.restore(); c.fill(); c.stroke(); } c.restore();
    }

    function canopy(T, dt, now) {
      const c = sky, X = E.S + T.x, Y = E.T, p = E.ptr, g0 = out(E.age / .8); swing(T, dt, now, 60 * T.z, T.h, .07); const lean = T.a * .42;
      c.save(); c.translate(X, Y); c.scale(1, g0); c.transform(1, 0, -lean * .5, 1, 0, 0); c.drawImage(T.im, T.im.ox, T.im.oy, T.im.w, T.im.h); c.restore();
      for (const q of T.c) {
        const bx = X + q.x - lean * q.y, by = Y + q.y; if (dt) {
          let fx = Math.sin(now * 1.25 + q.ph + q.x * .03) * 46 * T.z, fy = Math.cos(now * 1.05 + q.ph) * 26 * T.z; if (p.on) { const dx = bx - p.x, dy = by - p.y, d = Math.hypot(dx, dy), R = 27 * q.s + 14; if (d < R) { const w = 1 - d / R; fx += dx / (d || 1) * w * 620 + p.vx * w * 1.5; fy += dy / (d || 1) * w * 420 + p.vy * w; if (E.tap) { q.vx += dx / (d || 1) * w * 90; q.vy += dy / (d || 1) * w * 60; } for (let n = E.tap ? 2 : 1; n-- && drops.length < 26;) if (E.tap || Math.random() < Math.hypot(p.vx, p.vy) * .022 * w * dt) puff(p.x + (Math.random() - .5) * 20, p.y + (Math.random() - .5) * 16, p.vx); } }
          q.vx += (fx - q.ox * 52 - q.vx * 6) * dt; q.vy += (fy - q.oy * 52 - q.vy * 6) * dt; q.ox += q.vx * dt; q.oy += q.vy * dt;
        }
        const g = out((E.age - q.d) / .8); if (g <= 0) continue; c.save(); c.translate(bx + q.ox, by + q.oy + (1 - g) * 14); c.rotate(clamp(q.ox * .012 + lean, -.3, .3)); c.scale(q.s * g * q.f, q.s * g); c.drawImage(A.clump[q.i], -30, -28, 60, 54); c.restore();
      }
    }

    function row(n, dt, now) {   // một hàng cỏ, gió đi qua thành từng đợt
      const c = sky, S = E.S, y = E.T + .8, im0 = A.grass[n], g = out((E.age - n * .06) / .7), hg = [44, 32, 22][n]; for (const t of rows[n]) { swing(t, dt, now, 40, hg * t.s, .62); const im = im0[t.i], w = Math.sin(now * 1.5 - t.x * .024 + n * .6) * .09, a = clamp(t.a + w, -1, 1); c.save(); c.transform(t.f * t.s, 0, -a * t.s * g, t.s * g, S + t.x, y); c.drawImage(im, -im.w / 2, -im.h, im.w, im.h); c.restore(); }
    }

    return {
      top: 122,
      resize() { const id = [E.fw, E.dpr, E.dark(), E.k].join(); if (id === box) return; box = id; art(); plan(); },
      inside(dt, now) {   // nắng lọt qua tán lá, đốm sáng đung đưa theo cây
        const c = inn, W = E.fw, H = E.fh, dark = E.dark(), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dark ? 'rgba(84,140,62,.22)' : 'rgba(166,206,140,.13)'); g.addColorStop(.6, dark ? 'rgba(60,110,56,.08)' : 'rgba(176,214,150,.04)'); g.addColorStop(1, dark ? 'rgba(60,110,56,.02)' : 'rgba(176,214,150,.05)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        const q0 = out(E.age / 1.2); for (const s of spots) { const T = trees[s.l], a = (dark ? .15 : .30) * (.62 + .38 * Math.sin(now * .8 + s.ph)) * (1 - s.v * .5) * q0, w = s.w * (1 + .12 * Math.sin(now * .6 + s.ph)); c.globalAlpha = a; c.drawImage(A.spot, s.u * W - w / 2 + Math.sin(now * .7 + s.ph) * 4 + T.a * 60, s.v * H - w * s.q / 2 + Math.cos(now * .55 + s.ph) * 2, w, w * s.q); } c.globalAlpha = 1;
      },
      frame(dt, now) {
        const c = sky, S = E.S, y0 = E.T + .8, p = E.ptr, dark = E.dark();
        row(0, dt, now); for (const t of trees) canopy(t, dt, now);
        for (const f of ferns) { swing(f, dt, now, 42, 28 * f.s, .4); const g = out((E.age - .2) / .8); if (g <= 0) continue; for (const l of f.l) { c.save(); c.translate(S + f.x, y0); c.scale(l.f, 1); c.rotate(l.a - .26 + f.a * l.f * .8); const s = f.s * l.s * g; c.scale(s, s); c.drawImage(A.frond[l.v], -3, -32, 46, 34); c.restore(); } }
        row(1, dt, now);
        for (const s of stems) {
          swing(s, dt, now, 42, s.h, .6); const g = out((E.age - s.d) / 1); if (g <= 0) continue; const a = s.a + s.lean, h = s.h * g, bx = S + s.x, qx = bx + Math.sin(s.lean) * h * .2, qy = y0 - h * .55, tx = bx + Math.sin(a) * h, ty = y0 - Math.cos(a) * h, sun = s.c === 's'; s.tx = tx; s.ty = ty;
          c.strokeStyle = A.G[2]; c.lineWidth = (sun ? 1.9 : 1) * (E.k < 1 ? .7 : 1); c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, y0); c.quadraticCurveTo(qx, qy, tx, ty); c.stroke();
          for (const [t, q, z] of s.l) { const m = 1 - t, x = m * m * bx + 2 * m * t * qx + t * t * tx, y = m * m * y0 + 2 * m * t * qy + t * t * ty, e = z * g * (E.k < 1 ? .62 : 1); c.save(); c.translate(x, y); c.scale(q, 1); c.rotate(-.42 + a * q * .5 + s.va * q * .05); c.scale(e, e); c.drawImage(A.big[q > 0 ? 1 : 0], 0, -9, 22, 18); c.restore(); }
          const f = sun ? A.sun : A[s.c], z = s.s * out((E.age - s.d - .3) / .7); if (z > 0) { c.save(); c.translate(tx, ty); c.rotate(a * .9 + s.r); c.scale(z, z * .95); c.drawImage(f, -f.w / 2, -f.h / 2, f.w, f.h); c.restore(); }
        }
        row(2, dt, now);
        for (let i = drops.length - 1; i >= 0; i--) { const l = drops[i]; if (dt) { l.t += dt; l.vx += (Math.sin(now * l.sp + l.ph) * 22 - l.vx) * Math.min(1, 1.6 * dt); l.vy += (26 - l.vy) * Math.min(1, 1.8 * dt); l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.w * dt; } const a = Math.min(1, l.t * 6) * clamp((E.T + 2 - l.y) / 10, 0, 1); if (l.t > .2 && a <= 0) { drops.splice(i, 1); continue; } const q = Math.cos(now * l.fl + l.ph); c.save(); c.globalAlpha = a; c.translate(l.x, l.y); c.rotate(l.a); c.scale(l.s, l.s * (Math.abs(q) < .2 ? .2 : q)); c.fillStyle = A.G[l.g]; c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(-.5, -2.9, 4.4, 0); c.quadraticCurveTo(-.5, 2.9, -4, 0); c.fill(); c.restore(); }
        for (const m of motes) {   // sáng: phấn hoa; tối: đom đóm, tản ra khi con trỏ tới gần
          if (dt) { if (p.on) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy); if (d < 54) { m.vx += dx / (d || 1) * 190 * dt; m.vy += dy / (d || 1) * 190 * dt; } } m.vx *= 1 - 1.6 * dt; m.vy *= 1 - 1.6 * dt; m.x += (Math.sin(now * .5 + m.ph) * 7 + m.vx) * dt; m.y += (Math.cos(now * .43 + m.ph * 2) * 5 - (dark ? 0 : m.v) + m.vy) * dt; if (m.y < 4) m.y = E.T - 8; if (m.y > E.T - 4) { m.y = E.T - 4; } if (m.x < 0) m.x = E.sw; if (m.x > E.sw) m.x = 0; }
          const e = clamp(m.y / 24, 0, 1) * clamp(Math.min(m.x, E.sw - m.x) / 30, 0, 1) * out((E.age - .8) / 1), b = Math.sin(now * (dark ? 1.7 : 1.3) + m.ph); if (dark) { const a = e * soft(b * .9 + .35), z = 9 + m.r * 5; if (a > .02) { c.globalAlpha = a; c.drawImage(A.fire, m.x - z / 2, m.y - z / 2, z, z); c.fillStyle = '#f4ffcf'; c.beginPath(); c.arc(m.x, m.y, .9, 0, TAU); c.fill(); c.globalAlpha = 1; } } else { c.fillStyle = `rgba(150,176,60,${(e * (.34 + .3 * b)).toFixed(3)})`; c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.fill(); }
        }
        if (E.age > 1) for (const b of flies) dragonfly(b, dt, now);
      }
    };
  };

  /* ------------------------------------------------------------------ THU */
  SCENE.autumn = E => {
    const { sky, inn } = E; let A = null, box = '', bins = [], want = [], rest = [], fly = [], layer = null, dirty = true, step = 2.4, BW = 8;
    const TONE = [['#f0703a', '#c94a26', '#ffb27a'], ['#e2542f', '#a9341f', '#ff9a72'], ['#f2a540', '#cf7a22', '#ffd890'], ['#f4c850', '#d79a2a', '#ffeaa0'], ['#b34a3a', '#7d2f2b', '#e08a70'], ['#93463e', '#642c2b', '#c57e6c']],
      SANG = [['#f2915f', '#d9704a', '#ffcba2'], ['#e98260', '#c96046', '#ffb999'], ['#f5bb69', '#de994b', '#ffe2ab'], ['#f6d57b', '#e4b456', '#fff1bf'], ['#cf7f66', '#ab5b48', '#edb09a'], ['#b5705c', '#925042', '#dca38f']];   // giao diện sáng: cùng những màu lá đó, dịu hơn
    const HALF = [[0, -10], [1.5, -6.2], [3.8, -7.6], [3.3, -4.2], [8.7, -5.2], [7.1, -2.3], [9.7, -.2], [5.2, 1.3], [5.8, 3.9], [1.7, 3.1], [.4, 4.2]];   // nửa lá phong, nửa kia soi gương

    function art() {
      const d = E.dpr; A = (E.dark() ? TONE : SANG).map(([a, b, v]) => sprite(22, 22, d, x => {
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
        const W = E.fw, H = E.fh, dark = E.dark(), r = seed(3), blob = (x, y, R, a) => { const g = inn.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, dark ? `rgba(206,104,44,${a})` : `rgba(244,194,146,${a * .95})`); g.addColorStop(1, dark ? 'rgba(206,104,44,0)' : 'rgba(244,194,146,0)'); inn.fillStyle = g; inn.fillRect(x - R, y - R, R * 2, R * 2); };
        blob(W, 0, Math.min(200, W * .4), .2); blob(W, H, Math.min(170, W * .36), .13); blob(0, H, Math.min(150, W * .32), .13); blob(W * .1, 0, 90, .09); for (let i = 0; i < 12; i++) { const s = r() < .35 ? r() * .16 : .74 + r() * .26; blob(s * W, r() * H, 8 + r() * 17, .035 + r() * .05); }
      },
      frame(dt, now) {
        const c = sky, S = E.S, T = E.T, p = E.ptr, L = S + x0, R = L + span();
        if (dt && p.on && (E.tap || Math.abs(p.vx) + Math.abs(p.vy) > 40) && p.y > T - 46 && p.y < T + 14) {   // quét con trỏ qua đống lá: lá trong tầm tay bay lên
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
    const { sky, inn } = E;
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
      gx: 0,
      gy: 0,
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
        const ctx = sky, { fw, fh, sw, S, T } = E, dark = E.dark(), p0 = E.ptr;
    const boxLeft = S;
    const boxRight = S + fw;
    const boxTop = T;

    // Ease drift heights smoothly toward accumulated targets
    if (dt > 0) {
      const k = 1 - Math.exp(-3.5 * dt);
      const melt = 1 - Math.exp(-0.16 * dt);   // the pile slowly settles back toward its natural drift shape
      for (let i = 0; i <= BINS; i++) {
        driftTarget[i] += (base[i] - driftTarget[i]) * melt;
        drift[i] += (driftTarget[i] - drift[i]) * k;
      }
    }

    // quét con trỏ hoặc chạm vào gờ tuyết: tuyết bị gạt đi, bụi tuyết tung theo hướng tay, rồi tuyết rơi lấp lại dần
    if (dt > 0 && p0.on) {
      const flat = fw - 2 * RADIUS + 4, px = p0.x - boxLeft - RADIUS + 2, py = p0.y - boxTop, tap = E.tap, power = tap ? 1 : clamp((Math.hypot(p0.vx, p0.vy) - 24) / 260, 0, 1);
      if (power > 0 && py > -24 && py < 13 && px > -12 && px < flat + 12) {
        const mid = px / flat * BINS, wide = (tap ? 17 : 12) / flat * BINS * (E.k < 1 ? .75 : 1); let lost = 0;
        for (let i = Math.max(0, Math.floor(mid - wide * 2)); i <= Math.min(BINS, Math.ceil(mid + wide * 2)); i++) { const take = drift[i] * Math.exp(-(((i - mid) / wide) ** 2)) * Math.min(1, power * (tap ? .9 : 22 * dt)); drift[i] -= take; driftTarget[i] = Math.min(driftTarget[i], drift[i]); lost += take; }
        const n = Math.min(tap ? 22 : 9, lost * flat / BINS * .34 + (lost > .4 ? 1 : 0)); for (let k = 0; k < n && puffs.length < 150; k++) puffs.push({ x: p0.x + (Math.random() - .5) * 22, y: boxTop - Math.random() * 5, vx: clamp(p0.vx * (.12 + Math.random() * .34), -230, 230) + (Math.random() - .5) * 74, vy: -26 - Math.random() * 84 - Math.min(40, Math.abs(p0.vy) * .1), r: (.8 + Math.random() * Math.random() * 2.3) * (E.k < 1 ? .75 : 1), life: 0, max: .8 + Math.random() * .8, g: 135 });
      }
    }

    // 1. Update & draw falling snowflakes
    const snowRGB = dark ? '245, 250, 255' : '115, 155, 210';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (dt > 0) {
        const sway = Math.sin(now * f.freq + f.phase) * f.amp;
        if (p0.on && p0.y < boxTop + 16) {   // bông tuyết dạt ra khỏi con trỏ, xoáy theo hướng tay
          const dx = f.x - p0.x, dy = f.y - p0.y, d = Math.hypot(dx, dy) || 1, R = 92 * (E.k < 1 ? .7 : 1);
          if (d < R) { const w = 1 - d / R, turn = clamp(p0.vx * .9, -260, 260); f.gx += (dx / d * 300 + p0.vx * 1.5 - dy / d * turn) * w * dt; f.gy += (dy / d * 300 + p0.vy * 1.2 + dx / d * turn) * w * dt; }
        }
        const calm = Math.exp(-1.9 * dt); f.gx = clamp(f.gx * calm, -190, 190); f.gy = clamp(f.gy * calm, -150, 150);
        f.x += (f.vx + sway * 0.35 + f.gx) * dt;
        f.y += (f.vy + f.gy) * dt;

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
        p.vy += (p.g || 28) * dt; if (p.g) p.vx *= 1 - 1.5 * dt;
        if (p.g && p.vy > 0 && p.y > boxTop - 1 && p.x > boxLeft + RADIUS && p.x < boxRight - RADIUS) { addSnowAt((p.x - boxLeft - RADIUS + 2) / (fw - 2 * RADIUS + 4), .1 * p.r); p.life = p.max; }   // rơi xuống lại thành tuyết trên mép ô
      }
      if (p.life >= p.max) { puffs.splice(i, 1); continue; }
      const a = (1 - p.life / p.max) * (p.g ? (dark ? 0.95 : 0.85) : dark ? 0.55 : 0.45);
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

  /* ------------------------------------------------------------------ ĐẠI DƯƠNG: cảnh 3D nằm riêng ở js/ocean.js, chỉ tải khi ô sắp vào màn hình hoặc khung chat được mở.
     Trong lúc tải, hoặc khi máy không vẽ được 3D, ô là một khối nước phẳng có nắng và sóng nhẹ */
  const SRC = document.currentScript && document.currentScript.src; let taiBien = null;
  const bien = () => taiBien || (taiBien = new Promise((ok, no) => { const s = document.createElement('script'), u = new URL(SRC || 'js/season-prompt.js', location.href); s.src = new URL('ocean.js' + u.search, u).href; s.onload = () => ok(window.SeasonOcean); s.onerror = () => { taiBien = null; s.remove(); no(); }; document.head.append(s); }));   // số ?v= đi theo tệp này
  SCENE.ocean = E => {
    let g = null, tat = false, hoi = false; const gan = () => { E.form.classList.add('co-3d'); g.on(); g.resize(); E.lai(); };
    return {
      top: 40, bottom: 16, get gl() { return !!g; },
      near() { if (hoi || g) return; hoi = true; if (E.bien) { g = E.bien; gan(); return; } bien().then(m => E.dang || (E.dang = m.dung(E, E.form, reduce, vi))).then(v => { E.bien = v; if (tat) return; g = v; if (g) gan(); }).catch(() => { hoi = false; E.dang = null; }); },
      off() { tat = true; E.form.classList.remove('co-3d'); if (g) g.off(); },
      resize() { if (g) g.resize(); }, send() { if (g) g.send(); },
      inside(dt, now) {
        const c = E.inn, w = E.fw, h = E.fh, M = E.dark() ? ['#1c86a8', '#125a78', '#083650', '70,190,220', .26] : ['#c9eaf2', '#a9d9e6', '#7dbbd2', '240,252,255', .42]; let q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, M[0]); q.addColorStop(.5, M[1]); q.addColorStop(1, M[2]); c.fillStyle = q; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 5; i++) { const x = w * (.08 + i * .22 + .03 * Math.sin(now * .2 + i * 2)), b = 34 + i * 17 % 40; q = c.createLinearGradient(x - b, 0, x + b, 0); q.addColorStop(0, `rgba(${M[3]},0)`); q.addColorStop(.5, `rgba(${M[3]},${M[4]})`); q.addColorStop(1, `rgba(${M[3]},0)`); c.save(); c.transform(1, 0, -.5, 1, h * .25, 0); c.fillStyle = q; c.fillRect(x - b, 0, b * 2, h); c.restore(); }
      },
      frame(dt, now) { if (g) { g.frame(dt, now); return; } const c = E.sky, w = E.fw, y = x => E.T - 7 - Math.sin(x * .02 + now) * 3 - Math.sin(x * .009 - now * .6) * 2.4; c.beginPath(); c.moveTo(E.S + 12, E.T + 5); for (let x = 22; x <= w - 22; x += 6) c.lineTo(E.S + x, y(x)); c.lineTo(E.S + w - 12, E.T + 5); c.closePath(); c.fillStyle = E.dark() ? 'rgba(52,112,136,.6)' : 'rgba(150,200,218,.7)'; c.fill(); }
    };
  };

  /* ------------------------------------------------------------------ gắn vào form */
  const all = []; let now = (() => { try { const s = localStorage.getItem(KEY); return ORDER.includes(s) ? s : FIRST; } catch (e) { return FIRST; } })();
  const svg = (d, c, y = 0) => `<svg class="i ${c}" viewBox="0 ${y} 24 24" aria-hidden="true">${d}</svg>`, MID = { spring: -.6, summer: -.5, autumn: .4 };   // MID: nét vẽ của mỗi icon nằm đúng giữa khung, đổi cảnh không bị nhấp nhô
  function choose(s, save) { if (!ORDER.includes(s) || s === now) return; now = s; if (save) try { localStorage.setItem(KEY, s); } catch (e) { } all.forEach(f => f(s)); }
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) choose(e.newValue); });   // đổi ở thẻ khác hoặc khung xem trước thì ô ở đây đổi theo

  function init(form) {
    const wrap = document.createElement('div'), cin = document.createElement('canvas'), csky = document.createElement('canvas'); wrap.className = 'season-wrap'; cin.className = 'season-in'; csky.className = 'season-sky'; wrap.setAttribute('aria-hidden', 'true'); csky.setAttribute('aria-hidden', 'true'); wrap.append(cin); form.prepend(csky, wrap);
    const E = { inn: cin.getContext('2d'), sky: csky.getContext('2d'), fw: 0, fh: 0, sw: 0, sh: 0, T: 92, S: 44, k: form.closest('.chat-dock') ? .52 : 1, dpr: 1, age: reduce ? 99 : 0, dark: () => document.documentElement.classList.contains('dark'), ptr: { on: false, x: 0, y: 0, vx: 0, vy: 0 }, tap: false, form, lai: () => { size(); wake(); } }, p = E.ptr;
    let scene = null, raf = 0, last = 0, vis = false, swap = 0, tapped = false, leave = 0, wasDark = E.dark(); const panel = form.closest('.chat-panel'), hop = panel ? null : document.getElementById('chatPanel'), che = () => !!hop && innerWidth < 640 && hop.classList.contains('open'), idle = () => panel ? !panel.classList.contains('open') : che();   // khung chat đóng thì cảnh trong đó ngủ; trên điện thoại khung chat che ô ở trang thì ô ở trang ngủ

    function draw(dt) {
      if (!E.fw || !scene) return; const t = performance.now() / 1000; E.age += dt; E.tap = dt > 0 && tapped; if (dt) tapped = false; if (scene.gl) { scene.frame(dt, t); return; } const live = scene.inside.length > 0;   // cảnh có tham số (dt, now) thì phần trong ô cũng chuyển động, không thì chỉ vẽ lại khi đổi cỡ hay đổi sáng tối
      if (live || !dt) { E.inn.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); E.inn.clearRect(0, 0, E.fw, E.fh); scene.inside(dt, t); }
      E.sky.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); E.sky.clearRect(0, 0, E.sw, E.sh); scene.frame(dt, t); if (dt) { p.vx *= Math.exp(-9 * dt); p.vy *= Math.exp(-9 * dt); }
    }
    function size() {
      const w = form.offsetWidth, h = form.offsetHeight; if (!w || !h) return;   // cỡ bố cục, không bị ảnh hưởng khi khung chat phóng to thu nhỏ lúc mở
      E.dpr = Math.min(devicePixelRatio || 1, 2); E.fw = w; E.fh = h; E.T = Math.round(scene.top * (E.k < 1 && now !== 'winter' ? .66 : 1)); E.sw = w + E.S * 2; E.sh = h + E.T + (scene.bottom || 16);
      Object.assign(csky.style, { width: E.sw + 'px', height: E.sh + 'px', left: -E.S + 'px', top: -E.T + 'px' }); cin.width = Math.round(w * E.dpr); cin.height = Math.round(h * E.dpr); csky.width = Math.round(E.sw * E.dpr); csky.height = Math.round(E.sh * E.dpr); scene.resize(); draw(0);
    }
    const run = () => vis && !reduce && !idle() && document.visibilityState === 'visible';
    function tick(t) { raf = 0; const dt = last ? Math.min((t - last) / 1000, .05) : .016; last = t; draw(dt); if (run()) raf = requestAnimationFrame(tick); else last = 0; }
    function wake() { if (raf) return; if (run()) { last = 0; raf = requestAnimationFrame(tick); } else draw(0); }
    const gan = () => { if (vis && !idle() && scene.near) scene.near(); };
    function show(s) { if (scene && scene.off) scene.off(); form.dataset.season = s; scene = SCENE[s](E); E.age = reduce ? 99 : 0; size(); gan(); wake(); }
    all.push(s => { mark(s); clearTimeout(swap); form.classList.add('doi'); csky.classList.add('off'); cin.classList.add('off'); swap = setTimeout(() => { show(s); form.classList.remove('doi'); csky.classList.remove('off'); cin.classList.remove('off'); }, reduce ? 0 : 180); });

    let lx = 0, ly = 0, lt = 0;
    const move = e => { if (!vis || idle()) return; const r = csky.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = performance.now(); if (x < 0 || x > E.sw || y < 0 || y > E.sh) { p.on = false; return; } if (p.on) { const d = Math.max(8, t - lt) / 1000; p.vx = mix(p.vx, clamp((x - lx) / d, -900, 900), .5); p.vy = mix(p.vy, clamp((y - ly) / d, -900, 900), .5); } p.on = true; p.x = lx = x; p.y = ly = y; lt = t; };
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', e => { clearTimeout(leave); move(e); if (p.on) tapped = true; }, { passive: true }); const gone = e => { if (e.pointerType !== 'mouse') { clearTimeout(leave); leave = setTimeout(() => { p.on = false; }, 320); } };   // nhấc tay ra thì cảnh còn phản ứng thêm một chút, đủ để thấy sau một cú chạm nhanh
    addEventListener('pointerup', gone, { passive: true }); addEventListener('pointercancel', gone, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { p.on = false; });

    /* nút đổi mùa: nằm cạnh nút dấu cộng */
    let mark = () => { }; const tools = form.querySelector('.chat-tools'), plus = tools && tools.querySelector('.round-btn:not(.solid)');
    if (tools) {
      const left = document.createElement('div'), pick = document.createElement('div'), btn = document.createElement('button'), menu = document.createElement('div'); left.className = 'chat-left'; pick.className = 'season-pick'; btn.type = 'button'; btn.className = 'season-btn'; btn.setAttribute('aria-haspopup', 'menu'); menu.className = 'season-menu' + (panel ? ' up' : ''); menu.setAttribute('role', 'menu'); menu.inert = true;
      menu.innerHTML = ORDER.map(s => `<button type="button" role="menuitemradio" data-s="${s}">${svg(ICON[s], 's15', MID[s])}<span></span>${svg('<path d="M20 6 9 17l-5-5"/>', 's14 tick')}</button>`).join(''); const items = [...menu.children];
      mark = s => { btn.innerHTML = svg(ICON[s], 's14', MID[s]) + `<span>${NAME()[s]}</span>` + svg('<path d="m6 9 6 6 6-6"/>', 's12'); btn.setAttribute('aria-label', NAME().pick + ': ' + NAME()[s]); items.forEach(b => b.setAttribute('aria-checked', b.dataset.s === s)); };
      const call = () => { const n = NAME(); menu.setAttribute('aria-label', n.pick); items.forEach(b => { b.querySelector('span').textContent = n[b.dataset.s]; }); mark(now); }; call(); window.Lang && Lang.on(call);
      const isOpen = () => menu.classList.contains('open'), open = (on, focus) => { if (on && !panel) { menu.style.maxHeight = ''; const r = btn.getBoundingClientRect(), h = menu.offsetHeight + 12, up = r.top, down = innerHeight - r.bottom, over = down < h && up > down; menu.classList.toggle('up', over); if ((over ? up : down) < h) menu.style.maxHeight = Math.max(120, (over ? up : down) - 14) + 'px'; }   // mở về phía còn chỗ; khung quá thấp thì danh sách tự cuộn
        menu.classList.toggle('open', on); menu.inert = !on; btn.setAttribute('aria-expanded', on); if (on && focus) items[ORDER.indexOf(now)].focus(); if (!on && focus) btn.focus(); }; open(false);
      btn.onclick = e => open(!isOpen(), !e.detail); items.forEach(b => { b.onclick = e => { choose(b.dataset.s, true); open(false, !e.detail); }; });
      menu.addEventListener('keydown', e => { const i = items.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key]; if (to != null) { e.preventDefault(); items[(to + items.length) % items.length].focus(); } if (e.key === 'Tab') open(false); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); open(false, true); } }, true); document.addEventListener('pointerdown', e => { if (isOpen() && !pick.contains(e.target)) open(false); });
      pick.append(btn, menu); if (plus) { plus.before(left); left.append(plus, pick); } else { left.append(pick); tools.prepend(left); }
    }

    /* gửi câu hỏi: cảnh nào có phần riêng thì diễn (đại dương: tối xuống, đèn rọi, cá voi phóng lên) */
    form.addEventListener('submit', () => { const q = form.querySelector('textarea, input'); if (reduce || !q || !q.value.trim() || form.classList.contains('busy')) return; setTimeout(() => { if (scene.send) scene.send(); }, 0); }, true); if (panel) { const nut = document.getElementById('chatFab'); nut && nut.addEventListener('pointerenter', () => scene.near && scene.near(), { passive: true }); }   // sắp mở khung nổi thì dựng sẵn cảnh 3D trong đó, để khung mở ra không khựng

    mark(now); show(now);
    new ResizeObserver(() => { if (form.offsetWidth !== E.fw || form.offsetHeight !== E.fh) size(); }).observe(form);
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { gan(); wake(); } }, { rootMargin: '120px 0px' }).observe(form);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); });
    new MutationObserver(() => { if (E.dark() !== wasDark) { wasDark = E.dark(); size(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (panel || hop) new MutationObserver(() => { if (!idle()) { gan(); if (panel) size(); wake(); } }).observe(panel || hop, { attributes: true, attributeFilter: ['class'] });
  }
  /* ô hỏi nằm cuối trang: chỉ dựng cảnh khi người xem sắp tới gần, hoặc khi trang đã tải xong và máy rảnh, để lúc mở trang được nhẹ */
  document.querySelectorAll('form.season-fx').forEach(form => {
    let made = false; const go = () => { if (made) return; made = true; near.disconnect(); init(form); }, near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) go(); }, { rootMargin: '900px 0px' });
    if (document.readyState === 'complete') return go();
    near.observe(form); form.addEventListener('focusin', go, { once: true }); addEventListener('load', () => setTimeout(() => window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2500 }) : go(), 900), { once: true });
  });
})();
