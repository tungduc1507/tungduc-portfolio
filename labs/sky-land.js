/* Khung cảnh thật quanh chỗ người xem đứng, dùng cho trang Skypiea.
   Độ cao mặt đất: Mapterhorn (Copernicus GLO-30). Nước, nhà: OpenFreeMap (OpenStreetMap). Loại đất (cây, cỏ, đất trồng trọt, khu nhà): ESA WorldCover 2021, đo từ vệ tinh, mỗi điểm 10 m, lấy qua Planetary Computer. Màu mặt đất: ảnh Sentinel-2 không mây năm 2016 của EOX (CC BY 4.0). Đều miễn phí, không cần khoá.
   Tệp này chạy ở hai nơi: trên trang thì tải dữ liệu và tô màu theo giờ, trong luồng phụ (Worker) thì quét đủ 360 độ quanh mắt nhìn thành một dải ảnh. Xoay chỉ là trượt dải đó nên máy yếu vẫn mượt. */
(function (g) {
  const TAU = Math.PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* số ngẫu nhiên cố định theo toạ độ, để cùng một chỗ lúc nào cũng ra cùng cái cây, thửa ruộng */
  const RT = (() => { const a = new Float32Array(65536); for (let k = 0; k < 65536; k++) { let n = Math.imul(k + 1, 374761393); n = Math.imul(n ^ (n >>> 13), 1274126177); n = Math.imul(n ^ (n >>> 15), 668265263); a[k] = ((n ^ (n >>> 16)) >>> 0) / 4294967296; } return a; })();
  const h2 = (i, j) => RT[((i + (j >> 8) * 37) & 255) | (((j + (i >> 8) * 91) & 255) << 8)];
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), a), lerp(h2(i, j + 1), h2(i + 1, j + 1), a), b); };

  /* ================= luồng phụ: quét cảnh ================= */
  /* loại đất: 1 ruộng, vườn; 2 rừng; 3 cỏ, cây bụi; 4 nước; 5 khu nhà ở; 6 đầm lầy; 7 đá, cát; 8 vườn, rẫy xen cây; 0 bản đồ chưa ghi */
  const SHAPES = {};   // dáng cây đã dựng, dùng lại cho lần sau
  /* q.patch: chỉ quét một khoảng hẹp nhưng dày điểm hơn, để phóng to vẫn nét. {a0: hướng bắt đầu, aw: rộng bao nhiêu (radian), bot, top: góc thấp nhất, cao nhất, f: dày gấp mấy lần dải thường} */
  function build(q) {
    const { G, C, B, N, M, kind, month } = q; let { E0, N0 } = q; const P = q.patch, A0 = P ? P.a0 : 0, AW = P ? P.aw : TAU, f = P ? P.f : 1, ff = Math.min(3, f), D2 = 1 / (2 * 6371000 * 1.15);
    G.forEach(l => { l.R = Math.min(l.ox, l.oy, l.n - l.ox, l.n - l.oy) * l.mpp * .98; });
    const at = (l, x, y) => { const px = clamp(l.ox + x / l.mpp, 0, l.n - 1.001), py = clamp(l.oy - y / l.mpp, 0, l.n - 1.001), i = px | 0, j = py | 0, u = px - i, v = py - j, o = j * l.n + i, h = l.h; return (h[o] * (1 - u) + h[o + 1] * u) * (1 - v) + (h[o + l.n] * (1 - u) + h[o + l.n + 1] * u) * v; };
    const raw = (x, y, d) => { for (let i = 0; i < G.length; i++) { const l = G[i], last = i === G.length - 1; if (d > l.R && !last) continue; const t = last ? 0 : soft(l.R * .78, l.R, d), h = at(l, x, y); return t > 0 ? lerp(h, at(G[i + 1], x, y), t) : h; } };
    const land = (x, y) => { for (const l of C) { const i = (l.ox + x / l.mpp) | 0, j = (l.oy - y / l.mpp) | 0; if (i >= 0 && j >= 0 && i < l.n && j < l.n) return l.d[j * l.n + i]; } return 0; };
    /* loại đất đo từ vệ tinh thay cho bản đồ người vẽ, vì ở nhiều nơi bản đồ bỏ trống hoặc tô cả vùng là rừng. Vệ tinh gộp đồi chè vào cây, nên trong vùng chè chỉ lấy phần nhà và nước */
    if (q.S) { const near = q.S.find(w => w.z > 12) || q.S[0], v = [[], [], []], lum = []; for (let k = 0; k < near.n * near.n; k += 7) for (let c = 0; c < 3; c++) v[c].push(near.d[k * 4 + c]); const low = v.map(a => a.slice().sort((x, y) => x - y)[a.length * .02 | 0] * .8);
      const l0 = C.find(l => l.z === near.z), f0 = l0 ? l0.n / near.n : 1; for (let j = 0; j < near.n; j += 3) for (let i = 0; i < near.n; i += 3) { if (l0 && l0.d[(j * f0 | 0) * l0.n + (i * f0 | 0)] === 4) continue; const o = (j * near.n + i) * 4; lum.push((near.d[o] - low[0]) * .3 + (near.d[o + 1] - low[1]) * .6 + (near.d[o + 2] - low[2]) * .1); }
      const mid = lum.sort((a, b) => a - b)[lum.length >> 1] || 40, gain = clamp(84 / Math.max(8, mid), 1.15, 2.6); q.S.forEach(w => { const l = C.find(l => l.z === w.z); if (l) { l.s = w; l.low = low; l.gain = gain; if (q.W || kind === 'tea') return; const f = w.n / l.n;   /* chưa có loại đất thì đoán tạm theo màu ảnh: xanh đậm là cây, ngả nâu là rẫy, còn lại là cỏ */
        for (let j = 0; j < l.n; j++) for (let i = 0; i < l.n; i++) { const o = j * l.n + i; if (l.d[o]) continue; const p = ((j * f | 0) * w.n + (i * f | 0)) * 4, r = w.d[p], g = w.d[p + 1]; if (w.d[p + 2] < g) l.d[o] = r < g * .72 ? 2 : r > g * .775 ? 8 : 3; } } }); q.S = null; }
    /* ảnh nơi này ngả nâu hay xanh đậm: rẫy, vườn thì đỏ gần bằng lục, rừng thì lục trội hẳn */
    const brown = (l, i, j) => { if (!l.s) return false; const f = l.s.n / l.n, o = ((j * f | 0) * l.s.n + (i * f | 0)) * 4; return l.s.d[o] > l.s.d[o + 1] * .775 && l.s.d[o + 2] < l.s.d[o + 1] * .93; };   // mây còn sót trong ảnh thì ba màu gần bằng nhau, không tính
    if (q.W) { q.W.forEach(w => { const l = C.find(l => l.z === w.z); if (!l) return; const f = w.n / l.n, jit = l.mpp < 8 ? 1.5 : 1.3; for (let j = 0; j < l.n; j++) for (let i = 0; i < l.n; i++) {
      const o = j * l.n + i, c = l.d[o]; if (c === 4 || c === 7) continue; const a = clamp((i + .5) * f + (vn(i / 3.1, j / 3.1) - .5) * jit, 0, w.n - 1) | 0, b = clamp((j + .5) * f + (vn(i / 3.1 + 70, j / 3.1 + 40) - .5) * jit, 0, w.n - 1) | 0; let v = w.d[b * w.n + a]; if (!v || v === 4 && (c === 1 || c === 6) || kind === 'tea' && v !== 4 && v !== 5) continue; if (v === 2 && brown(l, i, j)) v = 8; l.d[o] = v; } }); q.W = null; }
    const pic = [0, 0, 0, 0], photo = (x, y) => { for (const l of C) { if (!l.s) continue; const n = l.s.n, f = n / l.n, px = (l.ox + x / l.mpp) * f - .5, py = (l.oy - y / l.mpp) * f - .5; if (px < 0 || py < 0 || px >= n - 1 || py >= n - 1) continue; const i = px | 0, j = py | 0, u = px - i, w = py - j, o = (j * n + i) * 4, d = l.s.d; pic[3] = 255; for (let c = 0; c < 3; c++) { const v = (d[o + c] * (1 - u) + d[o + 4 + c] * u) * (1 - w) + (d[o + n * 4 + c] * (1 - u) + d[o + n * 4 + 4 + c] * u) * w; if (v < pic[3]) pic[3] = v; pic[c] = clamp((v - l.low[c]) * l.gain, 0, 235); } return true; } return false; };
    /* tên xã, tên vùng chỉ là một chấm giữa bản đồ, có khi rơi vào khe núi. Khi đó đứng ở gò thoáng nhất quanh đấy, như người đi chụp vẫn làm */
    let moved = q.moved || 0; if (q.area) {
      let bx = 0, by = 0, bs = 1e9; const z0 = raw(0, 0, 0), S = q.area; for (let y = -S; y <= S; y += 60) for (let x = -S; x <= S; x += 60) { const e = Math.hypot(x, y); if (e > S) continue; const c = land(x, y); if (c === 4) continue; const z = raw(x, y, e); let m = 0; for (let a = 0; a < 16; a++) { const sx = Math.sin(a / 16 * TAU), sy = Math.cos(a / 16 * TAU); let t = -.05; for (const d of [50, 110, 200, 380, 700, 1200, 2000, 3400]) { const u = x + sx * d, v = y + sy * d, k = (raw(u, v, Math.hypot(u, v)) - z - 13) / d; if (k > t) t = k; } m += t / 16; } const p = m * 57 + (c === 2 ? 4 : 0) + e / 500 + Math.max(0, z - z0 - 110) / 30 - (q.isle ? clamp(z - z0, 0, 110) / 10 : 0); if (p < bs) { bs = p; bx = x; by = y; } }
      moved = q.moved = Math.hypot(bx, by); q.E0 = E0 += bx; q.N0 = N0 += by; q.area = 0; [...G, ...C, ...(B ? [B] : [])].forEach(l => { l.ox += bx / l.mpp; l.oy -= by / l.mpp; }); G.forEach(l => { l.R = Math.min(l.ox, l.oy, l.n - l.ox, l.n - l.oy) * l.mpp * .98; });
    }
    /* đất gần: nội suy trơn ô 3 m, đồi chè thêm dáng bát úp mà dữ liệu 30 m làm mờ mất */
    const NG = 560, NM = 3, near = q.near || new Float32Array(NG * NG), NR = NG / 2 * NM - 8;
    const w4 = t => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], L0 = G[0];
    const dome = (X, Y) => { let m = 0; const c = 118, i0 = Math.floor(X / c), j0 = Math.floor(Y / c); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = i0 + i, b = j0 + j, dx = X - (a + .2 + .6 * h2(a, b)) * c, dy = Y - (b + .2 + .6 * h2(b + 71, a)) * c, r = (dx * dx + dy * dy) / ((62 + 34 * h2(a + 9, b + 3)) ** 2); if (r < 1) m = Math.max(m, (1 - r) * (1 - r * .35) * (7 + 9 * h2(a + 31, b))); } return m; };
    if (!q.near) for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
      const x = (i - NG / 2) * NM, y = (NG / 2 - j) * NM, px = clamp(L0.ox + x / L0.mpp, 1, L0.n - 3), py = clamp(L0.oy - y / L0.mpp, 1, L0.n - 3), a = px | 0, b = py | 0, wx = w4(px - a), wy = w4(py - b); let v = 0; for (let m = 0; m < 4; m++) for (let n = 0; n < 4; n++) v += L0.h[(b + m - 1) * L0.n + a + n - 1] * wx[n] * wy[m];
      if (kind === 'tea') { const c = land(x, y); if (c !== 4) v += dome(x + E0, y + N0) * (c === 2 ? .5 : 1) * (1 - soft(NR * .7, NR, Math.hypot(x, y))); }
      near[j * NG + i] = v;
    }
    if (!q.fast && !q.part) q.near = near;
    const nl = { h: near, n: NG, mpp: NM, ox: NG / 2, oy: NG / 2 };
    const ground = (x, y, d) => { if (d > NR) return raw(x, y, d); const t = soft(NR * .8, NR, d), h = at(nl, x, y); return t > 0 ? lerp(h, raw(x, y, d), t) : h; };
    const homes = (x, y) => { if (!B) return 0; const i = (B.ox + x / B.mpp) >> 5, j = (B.oy - y / B.mpp) >> 5; return i >= 0 && j >= 0 && i < BC.n && j < BC.n && BC.a[j * BC.n + i]; };
    const type = (x, y, sl, z) => { const c = land(x, y); if (c) return (c === 1 || c === 8) && kind !== 'tea' && (sl > .36 || z > 2300 || q.wild && Math.hypot(x, y) < q.wild) || c === 5 && !q.city && (sl > .45 || z > 2200) ? 3 : c; if (q.city && Math.hypot(x, y) < 3000 || homes(x, y)) return 5; if (z <= .05 && sl < .02) return 4; return sl > .24 ? 2 : 3; };   // không nguồn nào ghi thì để cỏ, cây bụi, không đoán là ruộng. Vệ tinh hay nhầm trảng cỏ trên sườn dốc, đỉnh núi là ruộng, khu nhà nên trả về cỏ. q.wild: quanh đây trong bấy nhiêu mét chắc chắn không có ruộng (mũi biển, khu bảo tồn)
    /* nhà có trên bản đồ thì đúng chỗ, đúng cao. Khu dân cư mà bản đồ chưa vẽ từng căn thì rải nhà thấp minh hoạ */
    const BC = B && (() => { const n = Math.ceil(B.n / 32), a = new Uint8Array(n * n), m = new Float32Array(n * n), s = new Float32Array(n * n); for (let j = 0; j < B.n; j++) for (let i = 0; i < B.n; i++) if (B.d[j * B.n + i]) { const o = (j >> 5) * n + (i >> 5); a[o] = 1; m[o] += 1 / 1024; }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let t = 0, k = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (i + u >= 0 && j + v >= 0 && i + u < n && j + v < n) { t += m[(j + v) * n + i + u]; k++; } s[j * n + i] = t / k; }   // phần đất đã có nhà trên bản đồ, tính cả ô quanh
      if (q.full > .02) { const c = a.slice(); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (c[j * n + i] === 1) for (let v = -3; v < 4; v++) for (let u = -3; u < 4; u++) { const x = i + u, y = j + v; if (x >= 0 && y >= 0 && x < n && y < n && !c[y * n + x]) a[y * n + x] = 2; } }   // 2: sát khu có nhà trong thị xã, thành phố
      return { n, a, s }; })();
    /* xóm quê thì nhà thưa và thấp, phố thì dày và cao hơn: xét quanh đó bao nhiêu phần là khu nhà */
    const near5 = C[0] && (() => { const l = C[0], n = Math.ceil(l.n / 32), m = new Float32Array(n * n), a = new Float32Array(n * n); for (let j = 0; j < l.n; j++) for (let i = 0; i < l.n; i++) if (l.d[j * l.n + i] === 5) m[(j >> 5) * n + (i >> 5)] += 1 / 1024; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let t = 0, k = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (i + u >= 0 && j + v >= 0 && i + u < n && j + v < n) { t += m[(j + v) * n + i + u]; k++; } a[j * n + i] = soft(.3, .72, t / k); } return { a, n }; })();
    const town = (x, y) => { if (q.city) return 1; const l = C[0]; if (!l) return 0; const i = (l.ox + x / l.mpp) >> 5, j = (l.oy - y / l.mpp) >> 5; return i >= 0 && j >= 0 && i < near5.n && j < near5.n ? near5.a[j * near5.n + i] : .4; };
    const roof = (x, y) => {
      if (B) { const i = (B.ox + x / B.mpp) | 0, j = (B.oy - y / B.mpp) | 0; if (i >= 0 && j >= 0 && i < B.n && j < B.n) { const h = B.d[j * B.n + i]; if (h === 5) { const k = h2(Math.floor((x + E0) / 9), Math.floor((y + N0) / 12)); return q.city ? 7 + Math.floor(k * 4) * 3.3 : 4 + Math.floor(k * 3) * 2.2; }   /* chưa ghi chiều cao thì ước chừng 1 đến 5 tầng */
        if (h || BC.s[(j >> 5) * BC.n + (i >> 5)] > .2) return h; } } const c = land(x, y); if (c !== 5 && (c || homes(x, y) !== 2)) return 0; if (!q.city) { const d = Math.hypot(x, y), z = ground(x, y, d); if (z > 2200 || Math.hypot(ground(x + 6, y, d) - z, ground(x, y + 6, d) - z) > 2.7) return 0; }
      const X = x + E0, Y = y + N0, a = .9 * h2(Math.floor(X / 260), Math.floor(Y / 260)), u = (X * Math.cos(a) + Y * Math.sin(a)) / 17, v = (Y * Math.cos(a) - X * Math.sin(a)) / 21, i = Math.floor(u), j = Math.floor(v), k = h2(i + 5, j + 9); if (k > .84) return 0; const tw = town(x, y); if (k > .3 + .54 * tw) return 0; const w = .24 + .14 * h2(i, j + 60); return Math.abs(u - i - .5) < w && Math.abs(v - j - .5) < w * 1.1 ? 4 + Math.floor(h2(i + 41, j + 3) * (q.city ? 5 : 1.5 + 1.9 * tw)) * 2.6 : 0;
    };
    /* rừng: từng tán cây tròn cao thấp khác nhau; tg là độ nghiêng của tán tại điểm đó, để bắt sáng */
    const tg = [0, 0, 0], tree = (X, Y) => { const c = 7.6, u = X / c - .5, v = Y / c - .5, i0 = Math.floor(u), j0 = Math.floor(v); let m = 0; tg[0] = tg[1] = 0; tg[2] = .5; m = 2.6 + 1.6 * h2(i0, j0); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = i0 + i, b = j0 + j, k = h2(a + 13, b + 57), R = .52 + .2 * k, dx = (u - a - .34 * (h2(a, b) - .5)) / R, dy = (v - b - .34 * (h2(b + 91, a + 17) - .5)) / R, q = dx * dx + dy * dy; if (q >= 1) continue; const w = Math.sqrt(1 - q), h = (4.6 + 7.5 * k) * (.45 + .55 * w); if (h > m) { m = h; tg[0] = dx; tg[1] = dy; tg[2] = k; } } return m + 2.2 * (vn(X * .9, Y * .9) - .5) + 1.1 * (vn(X * 2.3, Y * 2.3) - .5); };
    /* hạt lá, cỏ: cỡ hạt giữ nguyên trên màn hình dù gần hay xa */
    const grain = (X, Y, d) => { const l = Math.log2(Math.max(.05, d * .0042 / f)), k = Math.floor(l), t = l - k, a = 2 ** -k; return lerp(vn(X * a, Y * a), vn(X * a / 2 + 31, Y * a / 2 + 7), t); };
    const base = ground(0, 0, 0), under = roof(0, 0), eyeZ = Math.max(base, 0) + Math.max(q.city ? 30 : 13, under + 3);
    /* lượt 1: đường quét, đo trước đỉnh cao nhất để chia hàng */
    const D = []; for (let d = 2; d < q.far; d += Math.max(.35, d * .006) / ff * (q.fast ? 2.2 : 1)) D.push(d); const K = D.length, Z = new Float32Array(K), F = new Uint8Array(K);
    const bot = P ? P.bot : -52 / 360 * TAU; let top = 0; if (!P) for (let c = 0; c < 720; c += q.fast ? 2 : 1) { const a = c / 720 * TAU, sx = Math.sin(a), sy = Math.cos(a); for (let k = q.fast ? 18 : 40; k < K; k += 2) { const d = D[k], x = sx * d, y = sy * d, t = (ground(x, y, d) + (d > 24 ? 13 : 0) + (d < 2600 ? roof(x, y) : 0) - d * d * D2 - eyeZ) / d; if (t > top) top = t; } }
    top = P ? P.top : clamp(Math.atan(top) * 1.04 + .03, .06, 1.35); const PA = new Uint8Array(N * M * 4), PB = new Uint8Array(N * M * 4), PD = new Float32Array(N * M), step = (top - bot) / M, tanR = new Float32Array(M + 1); for (let r = 0; r <= M; r++) tanR[r] = Math.tan(bot + (r + .5) * step);
    const spring = month >= 4 && month <= 5, terr = spring ? [92, 112, 104] : month < 8 && month > 5 ? [86, 128, 54] : month === 8 || month === 9 ? [196, 162, 66] : [128, 112, 74];   // ruộng bậc thang: đổ nước tháng 5-6, xanh tháng 7-8, chín tháng 9-10, còn lại là gốc rạ
    const col = [0, 0, 0], nn = [0, 0], set = (r, gg, b) => { col[0] = r; col[1] = gg; col[2] = b; };
    let flag = 128, row = 1; const mix = [0, 0];
    function skin(x, y, z, d, wall, rf, sx, sy) {   // màu và hướng mặt đất tại một điểm
      const X = x + E0, Y = y + N0, dl = d / f, e = Math.max(1.6, dl * .0035), gz = ground(x, y, d); let gx = (ground(x + e, y, d) - gz) / e, gy = (ground(x, y + e, d) - gz) / e; const sl = Math.hypot(gx, gy), t = type(x, y, sl, gz); flag = 128;
      if (rf > 0) {
        const id = Math.floor(X / 9) * 7 + Math.floor(Y / 12) * 13, k = h2(id, 5), l = h2(id, 9);
        if (wall) { const f = Math.floor((z - gz) / 3.3), a = Math.abs(sx) > Math.abs(sy) ? Y : X, w = Math.floor(a / 2.7), inn = Math.abs((a / 2.7) % 1 - .5 * Math.sign(a)) < .23 && Math.abs(((z - gz) / 3.3) % 1 - .55) < .24, fade = 1 - soft(350, 1100, dl), tone = k < .3 ? [214, 200, 160] : k < .55 ? [206, 206, 202] : k < .75 ? [186, 160, 128] : [168, 176, 180], s = .72 + .28 * l; set(tone[0] * s, tone[1] * s, tone[2] * s); if (inn) { const m = .5 * fade; for (let i = 0; i < 3; i++) col[i] *= 1 - m; } if (h2(w + id, f * 31 + 7) < .34) flag = 128 - 126 * (inn ? lerp(.34, 1, fade) : .34 * (1 - fade)); const n = Math.hypot(x, y); nn[0] = -x / n * .8; nn[1] = -y / n * .8; const u = roof(x + 2.5, y) - roof(x - 2.5, y), v = roof(x, y + 2.5) - roof(x, y - 2.5), m2 = Math.hypot(u, v); if (m2 > 1) { nn[0] = -u / m2 * .96; nn[1] = -v / m2 * .96; } }
        else { const s = .8 + .3 * l; k < .34 ? set(150 * s, 78 * s, 58 * s) : k < .7 ? set(150 * s, 148 * s, 144 * s) : set(104 * s, 118 * s, 128 * s); nn[0] = nn[1] = 0; } return;
      }
      const leaf = grain(X + z * .83, Y + z * .61, d), fine = lerp(leaf, vn(X / 1.7, Y / 1.7), .4), big = vn(X / 60, Y / 60), blur = soft(320, 1300, dl);
      if (t === 4) { set(40, 62, 70); nn[0] = nn[1] = 0; flag = 255; return; }
      row = 1; mix[0] = mix[1] = 0; const tea = kind === 'tea' && t !== 2 && t !== 5 && t !== 7;
      if (tea) {   // luống chè chạy theo sườn, giữa hai luống tối
        const p = z * .8 + (X * .34 + Y * .2) + .7 * vn(X / 26, Y / 26), blur = soft(200, 800, dl), r = Math.abs(p - Math.floor(p) - .5) * 2, bush = 1 - soft(.62, .9, r), m = lerp(bush, .74, blur), lf = .56 + .88 * leaf, tip = soft(.45, .85, leaf);
        set(lerp(34, 82 + 42 * tip, m) * lf, lerp(38, 110 + 38 * tip, m) * lf, lerp(24, 46 + 14 * tip, m) * lf); const sgn = (p - Math.floor(p) < .5 ? -1 : 1) * r * .55 * (1 - blur); gx += sgn * .8; gy += sgn * .5;
      } else if (t === 2) {
        const far = soft(500, 1600, dl); let sh = .8; if (d > 24) { const h = tree(X, Y), q = 1 - far, low = clamp((z - gz) / Math.max(3, h), 0, 1); gx = gx * (1 - .6 * q) - (h ? -tg[0] : 0) * 1.5 * q; gy = gy * (1 - .6 * q) - (h ? tg[1] : 0) * 1.5 * q; sh = lerp(h ? (.34 + .5 * low) * (.8 + .03 * h) : .2, .78, far); gx += (vn(X * 1.3, z * 1.3) - .5) * 1.3 * q; gy += (vn(Y * 1.3, z * 1.3 + 9) - .5) * 1.3 * q; if (far > 0) { gx += (vn(X / 40, Y / 40) - .5) * .5 * far; gy += (vn(X / 40 + 9, Y / 40) - .5) * .5 * far; } }
        const s = sh * (.5 + leaf) * (.82 + .36 * big), k = lerp(tg[2], .5, far); set((52 + 34 * k) * s, (76 + 16 * k) * s, (42 + 6 * k) * s);
      } else if (kind === 'terrace' && sl > .06) { const p = gz / 2.4, r = p - Math.floor(p), bank = r > .72 ? 1 : 0, m = lerp(bank, .28, blur), s = .84 + .3 * vn(X / 14, Y / 14); set(lerp(terr[0], 64, m) * s, lerp(terr[1], 74, m) * s, lerp(terr[2], 40, m) * s); if (!bank) { gx *= .25; gy *= .25; } if (spring && !bank && blur < .6) flag = 200; }
      else if (t === 5) { const s = .74 + .4 * fine, k = q.city ? .2 : soft(.3, .7, vn(X / 22, Y / 22)); set(lerp(122, 88, k) * s, lerp(118, 104, k) * s, lerp(108, 58, k) * s); }
      else if (t === 7) { const s = .8 + .3 * fine, k = soft(25, 140, gz); set(lerp(170, 116, k) * s, lerp(160, 116, k) * s, lerp(138, 78, k) * s); }
      else if (t === 3 || t === 6) { const s = .74 + .42 * fine; set(92 * s, 108 * s, 56 * s); }
      else { const a = .35 * Math.floor(vn(X / 900, Y / 900) * 9), u = X * Math.cos(a) + Y * Math.sin(a), v = Y * Math.cos(a) - X * Math.sin(a), k = h2(Math.floor(u / 46), Math.floor(v / 24)), side = Math.min(Math.abs((u / 46) % 1) * 46, Math.abs((v / 24) % 1) * 24), edge = side < 1.2 ? .72 : 1, s = (.84 + .26 * fine) * lerp(edge, .95, blur); set(lerp(88, 142, k) * s, lerp(116, 134, k) * s, lerp(52, 74, k) * s);
        const n = 1 - soft(90, 420, dl), w = Math.abs(v / 1.5 - Math.floor(v / 1.5) - .5) * 2, green = soft(.35, .75, k); row = 1; mix[0] = side < .8 + 1.1 * leaf ? n : 0; mix[1] = n * green * (1 - soft(.3, .62, w)) * soft(.25, .5, leaf); row = lerp(1, lerp(.84, 1.08, soft(.2, .8, 1 - w)), n) * lerp(.9, 1.1, k); }   // bờ thửa có cỏ, luống trong thửa, thửa trồng thửa để đất
      if (kind !== 'tea' && !(kind === 'terrace' && sl > .06) && photo(x, y)) { const hi = Math.max(pic[0], pic[1], pic[2]), hk = soft(140, 215, hi); if (hk > 0) for (let c = 0; c < 3; c++) pic[c] = lerp(pic[c], hi * (c ? c === 1 ? .9 : .76 : .97), .82 * hk); if (t === 7) { const k = soft(150, 220, Math.min(pic[0], pic[1], pic[2])); pic[0] *= 1 - .06 * k; pic[1] *= 1 - .07 * k; pic[2] *= 1 - .08 * k; }   /* chỗ sáng cạnh bãi cát bị ngả vàng, ngả hồng: kéo về màu cát */
        if (t === 5) { const g = (pic[0] + pic[1] + pic[2]) / 3; for (let c = 0; c < 3; c++) pic[c] = lerp(pic[c], g, .7); } const m = (t === 2 ? .3 : t === 5 ? .5 : .82) * (t === 5 || t === 7 && gz < 60 ? 1 : 1 - (t === 2 ? soft(52, 84, pic[3]) : Math.max(soft(95, 140, pic[3]), .9 * soft(88, 150, Math.min(pic[0], pic[1], pic[2]))))) * soft(20, 72, pic[0] * .3 + pic[1] * .6 + pic[2] * .1),   /* chỗ đen kịt là bóng núi lúc chụp, không phải màu đất */   /* rừng mà sáng trắng là mây sót trong ảnh */ g2 = (t === 2 ? 1 : .78 + .36 * fine) * row, h = Math.min(.85, mix[0] * .75 + mix[1] * .7), lf = .5 + .9 * leaf; for (let c = 0; c < 3; c++) { col[c] = lerp(col[c], pic[c] * g2, m); if (h > 0) col[c] = lerp(col[c], (c === 0 ? 84 : c === 1 ? 104 : 50) * lf, h); } }   // màu thật của mặt đất chụp từ vệ tinh, thêm hạt đất, cỏ cho gần khỏi nhoè
      if (sl > .95 && t !== 5) { const k = soft(.95, 1.9, sl) * soft(.34, .74, vn(X / 16, z / 5) * .6 + vn(X / 4.5, z / 1.8) * .4) * (t === 2 ? .7 : .85), s = .62 + .62 * fine; col[0] = lerp(col[0], 134 * s, k); col[1] = lerp(col[1], 131 * s, k); col[2] = lerp(col[2], 116 * s, k); }   // vách đá
      const l = 1 / Math.sqrt(1 + gx * gx + gy * gy); nn[0] = -gx * l; nn[1] = -gy * l;
    }
    const put = (o, d) => { const p = o * 4; PA[p] = clamp(col[0], 0, 255); PA[p + 1] = clamp(col[1], 0, 255); PA[p + 2] = clamp(col[2], 0, 255); PA[p + 3] = 255; PB[p] = nn[0] * 127 + 128; PB[p + 1] = nn[1] * 127 + 128; PB[p + 2] = clamp(Math.log2(d / 2) / 14 * 255, 0, 255); PB[p + 3] = clamp(flag, 0, 255); PD[o] = d; };
    for (let c = 0; c < N; c++) {
      const a = A0 + c / N * AW, sx = Math.sin(a), sy = Math.cos(a); let r = 0, pd = .5, pz = base, best = -1e9, wood = false;
      for (let k = 0; k < K && r < M; k++) {
        const d = D[k], x = sx * d, y = sy * d; let z = ground(x, y, d), rf = 0, on = false;
        if (d < 2600 && d > 16) { rf = roof(x, y); if (rf) z += rf; }
        if (!rf && d > 24) { const l = land(x, y); if (l === 2 || !l && kind !== 'tea' && kind !== 'terrace' && d > 60) { on = l === 2; if (!on) { const e = 40; on = Math.hypot(raw(x + e, y, d) - raw(x, y, d), raw(x, y + e, d) - raw(x, y, d)) / e > .24; } if (on) z += tree(x + E0, y + N0) * soft(24, 70, d); } else if (l === 4) z = Math.min(z, base + 400); }
        z -= d * d * D2; const t = (z - eyeZ) / d;
        if (t > best) {
          const s = (z - pz) / (d - pd), wall = rf > 0 && z - pz > 1.2, edge = on && !wood;   // edge: mặt trước của mép rừng, lấy màu cây chứ không lấy màu bãi cỏ phía trước
          while (r < M && tanR[r] <= t) { let dd = clamp((pz - eyeZ - s * pd) / (tanR[r] - s), pd, d); if (!(dd > 0)) dd = d; const zz = eyeZ + tanR[r] * dd + dd * dd * D2; skin(wall || edge ? x : sx * dd, wall || edge ? y : sy * dd, zz, wall ? d : dd, wall && zz < z - .5, rf, sx, sy); put(r * N + c, dd); r++; }
          best = t;
        }
        pd = d; pz = z; wood = on;
      }
      if (r > 0 && r < M) { const o = ((r - 1) * N + c) * 4; for (let j = r; j < M; j++) { const p = (j * N + c) * 4; for (let i = 0; i < 4; i++) { PA[p + i] = i === 3 ? 0 : PA[o + i]; PB[p + i] = PB[o + i]; } PD[j * N + c] = 1e9; } }
    }
    trees();
    /* cây lẻ: dựng vài dáng cây rồi cắm lên đồi, đúng xa gần */
    function trees() {
      const S = P ? 288 : 128, sk = 128 / S, shapes = SHAPES[S] || (SHAPES[S] = [0, 1, 2, 3].map(v => { const al = new Float32Array(S * S), sh = new Float32Array(S * S), bl = []; for (let i = 0; i < 40; i++) { const a = h2(i, v * 17 + 1) * TAU, r = Math.sqrt(h2(i, v * 17 + 2)), w = v === 1 ? .22 : .33; bl.push([.5 + Math.cos(a) * r * w, .4 + Math.sin(a) * r * (v === 2 ? .3 : .24) - (v === 1 ? .04 : 0), .085 + .075 * h2(i, v * 17 + 3)]); }
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, w = y / S; let m = 0, s = 0; for (const [a, b, c] of bl) { const e = 1 - Math.hypot(u - a, w - b) / c; if (e > m) { m = e; s = clamp(.5 + (b - w) / c * .5 + (a - u) / c * .16, 0, 1); } } const n = vn(x * sk / 3.4 + v * 50, y * sk / 3.4) * .62 + vn(x * sk / 1.6, y * sk / 1.6 + v * 50) * .38 + (P ? (vn(x / 2.1, y / 2.1 + v * 50) - .5) * .42 : 0); let q = soft(.16, .32, m * 1.25 + n * .62 - .34); const tr = w > .55 && Math.abs(u - .5 - (w - .75) * .06 * (v - 1.5)) < .013 + .012 * soft(.6, 1, w) ? 1 : 0; if (tr > q) { q = 1; s = .1; } al[y * S + x] = q; sh[y * S + x] = s * .75 + n * .3; } return { al, sh }; }));
      const list = [], cell = 46, far = 760; for (let j = -17; j <= 17; j++) for (let i = -17; i <= 17; i++) {
        const a = Math.floor(E0 / cell) + i, b = Math.floor(N0 / cell) + j, x = (a + .15 + .7 * h2(a, b + 400)) * cell - E0, y = (b + .15 + .7 * h2(a + 400, b)) * cell - N0, d = Math.hypot(x, y); if (d < 46 || d > far) continue; const l = land(x, y), z = ground(x, y, d), sl = Math.hypot(ground(x + 6, y, d) - z, ground(x, y + 6, d) - z) / 6, t = type(x, y, sl, z), p = kind === 'tea' ? .16 : t === 1 ? .13 : t === 8 ? .42 : t === 3 ? .3 : t === 5 ? (q.city ? .5 : .22) : 0; if (l === 4 || roof(x, y) || roof(x + 3, y) || roof(x, y + 3) || h2(a + 77, b + 77) > p) continue;
        list.push({ x, y, z, d, h: 6 + 7 * h2(a + 5, b + 5), v: (h2(a + 8, b) * 4) | 0 }); }
      list.sort((a, b) => b.d - a.d).forEach(o => {
        const az = Math.atan2(o.x, o.y), hw = o.h * .5 / o.d; let rel = P ? (((az - A0) % TAU) + TAU) % TAU : az; if (P && rel > (AW + TAU) / 2) rel -= TAU; const c0 = Math.floor((rel - hw) / AW * N), c1 = Math.ceil((rel + hw) / AW * N); if (P && (c1 < 0 || c0 >= N)) return; const zb = o.z - .3 - eyeZ - o.d * o.d * D2, r0 = Math.max(0, Math.floor((Math.atan(zb / o.d) - bot) / step)), r1 = Math.min(M - 1, Math.ceil((Math.atan((zb + o.h) / o.d) - bot) / step)); const T = shapes[o.v];
        for (let c = c0; c <= c1; c++) { const u = ((c + .5) / N * AW - rel) / hw * .5 + .5; if (u < 0 || u >= 1 || P && (c < 0 || c >= N)) continue; const cc = ((c % N) + N) % N;
          for (let r = r0; r <= r1; r++) { const w = 1 - (tanR[r] * o.d - zb) / o.h; if (w < 0 || w >= 1) continue; const oo = r * N + cc; if (PD[oo] < o.d - 1) continue; const i = ((w * S) | 0) * S + ((u * S) | 0), al = T.al[i]; if (al < .04) continue; const p = oo * 4, air = PD[oo] > 1e8 && PA[p + 3] === 0, s = .5 + .8 * T.sh[i], k = air ? 1 : al, mixv = (A, j, v) => { A[p + j] = clamp(lerp(A[p + j], v, k), 0, 255); };
            mixv(PA, 0, 66 * s); mixv(PA, 1, 90 * s); mixv(PA, 2, 46 * s); PA[p + 3] = Math.max(PA[p + 3], al * 255); mixv(PB, 0, 128 + (u - .5) * 150 * Math.cos(az) - 40 * Math.sin(az)); mixv(PB, 1, 128 - (u - .5) * 150 * Math.sin(az) - 40 * Math.cos(az)); mixv(PB, 2, Math.log2(o.d / 2) / 14 * 255); mixv(PB, 3, 128); if (al > .5) PD[oo] = o.d; } }
      });
    }
    return { A: PA, B: PB, N, M, bot, top, elev: Math.round(base), eye: eyeZ - base, moved: Math.round(moved), full: q.full, any: q.any };
  }
  /* ================= việc nặng khi đọc dữ liệu: chạy trong luồng phụ thứ hai để trang không khựng. Trình duyệt cũ không vẽ được trong luồng phụ thì làm ngay trên trang ================= */
  const cvs = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  /* đọc ô bản đồ dạng vector (Mapbox Vector Tile), chỉ lấy đất, nước, nhà */
  const WANT = { landcover: 1, landuse: 1, water: 1, building: 1 }, UTF = new TextDecoder();
  function decode(buf, each) {
    const b = new Uint8Array(buf), dv = new DataView(buf); let P = 0; const vi = () => { let r = 0, s = 1, c; if (b[P] < 128) return b[P++]; do { c = b[P++]; r += (c & 127) * s; s *= 128; } while (c > 127); return r; };
    const walk = (end, f) => { while (P < end) { const k = vi(), w = k & 7, n = w === 2 ? vi() : 0, a = P; f(k >> 3, w, n); P = w === 2 ? a + n : P === a ? (w === 0 ? (vi(), P) : a + (w === 5 ? 4 : 8)) : P; } };
    walk(b.length, (f, w, n) => { if (f !== 3) return; const s = P, end = P + n; let name = '', ext = 4096; const keys = [], vals = [], feats = [];
      walk(end, (f, w, n) => { if (f === 1) name = UTF.decode(b.subarray(P, P + n)); }); if (!WANT[name]) { P = end; return; } P = s;
      walk(end, (f, w, n) => { if (f === 2) feats.push([P, P + n]); else if (f === 3) keys.push(UTF.decode(b.subarray(P, P + n))); else if (f === 5) ext = vi(); else if (f === 4) { let v; walk(P + n, (f, w, n) => { v = f === 1 ? UTF.decode(b.subarray(P, P + n)) : f === 2 ? dv.getFloat32(P, true) : f === 3 ? dv.getFloat64(P, true) : vi(); if (f === 6) v = v % 2 ? -(v + 1) / 2 : v / 2; }); vals.push(v); } });
      feats.forEach(([s, e]) => { P = s; const tags = {}; let type = 0, g0 = 0, g1 = 0; walk(e, (f, w, n) => { if (f === 2) { const z = P + n; while (P < z) { const k = keys[vi()]; tags[k] = vals[vi()]; } } else if (f === 3) type = vi(); else if (f === 4) { g0 = P; g1 = P + n; } }); if (type !== 3) return;
        each(name, tags, ctx => { P = g0; let x = 0, y = 0; while (P < g1) { const c = vi(), id = c & 7, n = c >> 3; if (id === 7) { ctx.closePath(); continue; } for (let i = 0; i < n; i++) { const a = vi(), d = vi(); x += a % 2 ? -(a + 1) / 2 : a / 2; y += d % 2 ? -(d + 1) / 2 : d / 2; id === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } } }, ext); }); P = end; });
  }
  const KIND = { wood: 2, farmland: 1, grass: 3, wetland: 6, sand: 7, rock: 7, ice: 7, residential: 5, commercial: 5, industrial: 5, retail: 5, suburb: 5, quarter: 5, neighbourhood: 5, school: 5, university: 5, hospital: 5, railway: 5, bus_station: 5 }, RANK = { landuse: 0, landcover: 1, water: 2 };
  const COVER = { 0x006400: 2, 0x00cf75: 2, 0xffbb22: 3, 0xffff4c: 3, 0xfae6a0: 3, 0xf096ff: 1, 0xfa0000: 5, 0xb4b4b4: 7, 0xf0f0f0: 7, 0x0064c8: 4, 0x0096a0: 6 };
  const b0 = (B, i, j) => i >= 0 && j >= 0 && i < B.n && j < B.n && B.d[j * B.n + i];
  const RAW = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
  async function lay(w, h, o, opt) { const x = cvs(w, h).getContext('2d', { willReadFrequently: true }); let ok = 0; for (const [i, j, f] of o) { const m = await createImageBitmap(f, ...(opt ? [opt] : [])).catch(() => null); if (m) { x.drawImage(m, i, j); m.close(); ok++; } } return [x.getImageData(0, 0, w, h).data, ok]; }
  const VIEC = {
    async cao({ o }) { const [p, ok] = await lay(1024, 1024, o, RAW); if (!ok) return null; const h = new Float32Array(1024 * 1024); for (let i = 0, o = 0; i < h.length; i++, o += 4) h[i] = p[o + 3] ? Math.max(-5, p[o] * 256 + p[o + 1] + p[o + 2] / 256 - 32768) : 0; return h; },
    async phu({ o, size }) { const [p, ok] = await lay(size, size, o, RAW); if (!ok) return null; const d = new Uint8Array(size * size); for (let i = 0, o = 0; i < d.length; i++, o += 4) d[i] = p[o + 3] < 128 ? 0 : COVER[p[o] << 16 | p[o + 1] << 8 | p[o + 2]] || 0; return d; },
    async anh({ o }) { const [p, ok] = await lay(512, 512, o); return ok === 4 ? p : null; },
    async dat({ o, t, z, size, houses }) {
      const c = cvs(size * 2, size * 2).getContext('2d', { willReadFrequently: true }), hs = houses, hc = houses && cvs(hs * 2, hs * 2).getContext('2d', { willReadFrequently: true }); let any = 0;
      for (const [i, j, buf] of o) {
        const jobs = [[], [], []];
        const paint = (ctx, sz, geo, ext, css) => { ctx.save(); ctx.beginPath(); ctx.rect(i * sz, j * sz, sz, sz); ctx.clip(); ctx.translate(i * sz, j * sz); ctx.scale(sz / ext, sz / ext); ctx.fillStyle = css; ctx.fill(geo, 'evenodd'); ctx.restore(); };
        decode(buf, (name, tag, geo, ext) => { const path = new Path2D(); geo(path); if (name === 'building') { if (!hc) return; any++; const h = Math.max(5, +tag.render_height || 5); /* 5 là bản đồ chưa ghi chiều cao */ paint(hc, hs, path, ext, `rgb(${Math.min(255, Math.round(h))},0,0)`); return; } const k = name === 'water' ? 4 : KIND[tag.class] || 0; if (k) jobs[RANK[name]].push([path, ext, `rgb(${k & 1 ? 255 : 0},${k & 2 ? 255 : 0},${k & 4 ? 255 : 0})`]); });
        jobs.flat().forEach(([p, e, css]) => paint(c, size, p, e, css));
      }
      const p = c.getImageData(0, 0, size * 2, size * 2).data, d = new Uint8Array(size * size * 4); for (let i = 0, o = 0; i < d.length; i++, o += 4) d[i] = p[o + 3] < 128 ? 0 : (p[o] > 127 ? 1 : 0) | (p[o + 1] > 127 ? 2 : 0) | (p[o + 2] > 127 ? 4 : 0);
      let B = null; if (any) { const p = hc.getImageData(0, 0, hs * 2, hs * 2).data, b = new Uint8Array(hs * hs * 4); for (let i = 0, o = 0; i < b.length; i++, o += 4) b[i] = p[o + 3] < 128 ? 0 : p[o]; B = { d: b, n: hs * 2, ox: t.ox * hs / size, oy: t.oy * hs / size, mpp: t.mpp * size / hs }; }
      let full = 0; if (B) { const R = 400 / B.mpp; let a = 0; for (let k = 0; k < 4000; k++) { const u = Math.sqrt((k + .5) / 4000) * R, v = k * 2.39996, i = (B.ox + u * Math.cos(v)) | 0, j = (B.oy + u * Math.sin(v)) | 0; if (b0(B, i, j)) a++; } full = a / 4000; }   // phần đất có nhà trong vòng 400 m
      return { C: { d, z, n: size * 2, ox: t.ox, oy: t.oy, mpp: t.mpp }, B, any, full };
    }
  };
  if (typeof document === 'undefined') { /* bản phác mờ gửi trước cho người xem thấy ngay, bản nét gửi sau */
    const kept = new Map();   // dữ liệu của hai nơi gần nhất, để vẽ nét chỗ người xem phóng to
    let hold = null, full; g.onmessage = e => { const m = e.data; let q = m; if (m.viec) { VIEC[m.viec](m).then(ra => g.postMessage({ so: m.so, ra }, ra ? [ra.buffer || ra.C.d.buffer] : []), () => g.postMessage({ so: m.so, loi: true })); return; }
      if (m.patch) { const k = kept.get(m.id), t = performance.now(); if (!k) return g.postMessage({ id: m.id, patch: m.patch }); const r = build(Object.assign({}, k, { patch: m.patch, N: m.N, M: m.M, fast: false })); g.postMessage({ id: m.id, patch: Object.assign(m.patch, { A: r.A, B: r.B, N: r.N, M: r.M, ms: Math.round(performance.now() - t) }) }, [r.A.buffer, r.B.buffer]); return; }
      const go = (o, fast) => { const t = performance.now(), r = build(Object.assign(q, o, { fast })); r.ms = Math.round(performance.now() - t); r.id = q.id; r.fast = fast; r.cover = q.cover; r.part = !fast && q.part; if (!fast) { kept.set(q.id, q); if (kept.size > 2) kept.delete(kept.keys().next().value); } g.postMessage(r, [r.A.buffer, r.B.buffer]); }; if (q.G) { hold = q; full = { N: q.N, M: q.M }; go({ N: 1024, M: 256 }, true); return; }
      if (!hold || hold.id !== m.id) return; q = hold; q.part = !m.last; if (m.last) hold = null; q.W = m.cover; if (m.photo) { q.S = m.photo; q.pic = true; } q.cover = !!(m.cover && q.pic); go(full, false); }; return; }   // dữ liệu vệ tinh tới sau bản đồ: đợi tối đa hơn 2 giây, chậm hơn thì vẽ nét theo ảnh trước, có loại đất thì vẽ lại

  /* ================= trên trang: tải dữ liệu ================= */
  const HERE = document.currentScript.src, DEM = 'https://tiles.mapterhorn.com/', MAP = 'https://tiles.openfreemap.org/planet';
  const tile = (lat, lng, z) => { const n = 2 ** z; return [(lng + 180) / 360 * n, (1 - Math.asinh(Math.tan(lat / 57.29577951)) / Math.PI) / 2 * n]; };
  const four = (lat, lng, z, size) => { const [fx, fy] = tile(lat, lng, z), x0 = Math.round(fx) - 1, y0 = Math.round(fy) - 1; return { x0, y0, n: size * 2, ox: (fx - x0) * size, oy: (fy - y0) * size, mpp: 40075016.686 * Math.cos(lat / 57.29577951) / 2 ** z / size }; };
  const each = (t, f) => Promise.all([0, 1, 2, 3].map(i => f(t.x0 + (i & 1), t.y0 + (i >> 1), i & 1, i >> 1)));
  const demUrl = (z, a, b) => `${DEM}${z}/${a}/${b}.webp`, eoxUrl = (z, a, b) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/${z}/${b}/${a}.jpg`, mapUrl = (u, z, a, b) => u.replace('{z}', z).replace('{x}', a).replace('{y}', b);
  async function heights(lat, lng, z) {
    const t = four(lat, lng, z, 512), o = []; let lost = 0;
    await each(t, async (a, b, i, j) => { const r = await layTep(demUrl(z, a, b)).catch(() => null); if (!r) lost++; if (!r || !r.ok) return; o.push([i * 512, j * 512, await r.blob()]); });
    if (!o.length || lost) return null;   // rớt mạng nên thiếu ô thì bỏ cả tấm, không thì chỗ thiếu thành mặt biển
    const h = await nho('cao', { o }); return h && Object.assign(t, { h });
  }
  let plan = null; const url = () => plan || (plan = layTep(MAP, true).then(r => r.json()).then(j => j.tiles[0]).catch(() => (plan = null)));
  async function ground(lat, lng, z, size, houses) {
    const u = await url(), t = four(lat, lng, z, size), [ex, ey] = [t.ox / size, t.oy / size], o = [];
    await each(t, async (a, b, i, j) => {
      if (houses && Math.hypot(Math.max(0, i - ex, ex - i - 1), Math.max(0, j - ey, ey - j - 1)) * size * t.mpp > 900) return;   // ô ở xa thì khỏi tải
      if (!u) return; const r = await layTep(mapUrl(u, z, a, b)).catch(() => null); if (!r || !r.ok) return; const buf = await r.arrayBuffer().catch(() => null); if (buf) o.push([i, j, buf]);
    });
    return nho('dat', { o, t, z, size, houses });
  }
  /* loại đất từ vệ tinh, đúng khuôn 2 x 2 ô của ground(). Dữ liệu chia theo tấm 3 độ, vùng nằm giữa hai tấm thì ghép lại */
  const covers = new Map();
  function coverUrls(z, x0, y0, size) {
    const n = 2 ** z, R = 20037508.3428, w = 2 * R / n, lat0 = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 57.29577951, lng0 = x => x / n * 360 - 180, three = v => Math.floor(v / 3) * 3, box = [x0 * w - R, R - (y0 + 2) * w, (x0 + 2) * w - R, R - y0 * w].map(v => v.toFixed(1)).join(), ids = [];
    for (let a = three(lat0(y0 + 2)); a < lat0(y0); a += 3) for (let b = three(lng0(x0)); b < lng0(x0 + 2); b += 3) ids.push(`N${String(a).padStart(2, '0')}E${String(b).padStart(3, '0')}`);
    return ids.map(id => `https://planetarycomputer.microsoft.com/api/data/v1/item/bbox/${box}/${size}x${size}.png?collection=esa-worldcover&item=ESA_WorldCover_10m_2021_v200_${id}&assets=map&colormap_name=esa-worldcover&coord_crs=epsg:3857&dst_crs=epsg:3857`);
  }
  function cover(lat, lng, z, size) {
    const { x0, y0 } = four(lat, lng, z, 1), key = [z, x0, y0].join(); if (covers.has(key)) return covers.get(key);
    const p = (async () => { const o = [];
      await Promise.all(coverUrls(z, x0, y0, size).map(async u => { const r = await layTep(u).catch(() => null); if (r && r.ok) o.push([0, 0, await r.blob()]); }));
      if (!o.length) return null; const d = await nho('phu', { o, size }); return d && { d, n: size, z };
    })().catch(() => null); covers.set(key, p); if (covers.size > 16) covers.delete(covers.keys().next().value); p.then(r => { if (!r) covers.delete(key); }); return p;
  }
  /* ảnh vệ tinh thật, cùng khuôn 2 x 2 ô */
  async function photos(lat, lng, z) {
    const { x0, y0 } = four(lat, lng, z, 1), key = ['s', z, x0, y0].join(); if (covers.has(key)) return covers.get(key); const p = (async () => { const o = [];
      await each({ x0, y0 }, async (a, b, i, j) => { const r = await layTep(eoxUrl(z, a, b)).catch(() => null); if (r && r.ok) o.push([i * 256, j * 256, await r.blob()]); }); const d = o.length === 4 ? await nho('anh', { o }) : null; return d && { d, n: 512, z }; })().catch(() => null);
    covers.set(key, p); p.then(r => { if (!r) covers.delete(key); }); return p;
  }
  /* mọi ô bản đồ cần để dựng cảnh khi mất sóng: quanh nơi đó và cả khi người xem đứng lệch đi r km */
  g.landFiles = async (o, r = 2) => {
    const u = await url(), out = new Set([MAP]), dy = r / 110.6, dx = r / 111.3 / Math.cos(o.lat / 57.3); if (!u) throw new Error('net');
    const wins = z => { const [a, d] = tile(o.lat + dy, o.lng - dx, z), [b, e] = tile(o.lat - dy, o.lng + dx, z); return [Math.round(a) - 1, Math.round(b) - 1, Math.round(d) - 1, Math.round(e) - 1]; }, run = (z, f, more = 1) => { const [a, b, c, d] = wins(z); for (let y = c; y <= d + more; y++) for (let x = a; x <= b + more; x++) f(x, y); };
    [12, 10, 9].forEach(z => run(z, (x, y) => out.add(demUrl(z, x, y)))); [14, 11].forEach(z => { run(z, (x, y) => { out.add(mapUrl(u, z, x, y)); out.add(eoxUrl(z, x, y)); }); run(z, (x, y) => coverUrls(z, x, y, z > 12 ? 512 : 768).forEach(v => out.add(v)), 0); }); return [...out];
  };
  /* mở luồng phụ từ nội dung tệp chứ không từ địa chỉ: trình duyệt không cho bản đã lưu phục vụ địa chỉ của luồng phụ, mất sóng là không dựng được cảnh */
  let codeAt = HERE, code = null; const readCode = () => code || (code = fetch(HERE).then(r => { if (!r.ok) throw 0; return r.text(); }).then(s => { codeAt = URL.createObjectURL(new Blob([s], { type: 'text/javascript' })); }).catch(() => { code = null; }));
  /* nhờ luồng phụ đọc dữ liệu: bản đồ một luồng, ảnh một luồng, không chờ nhau. Luồng phụ hỏng thì làm trên trang */
  const tho = [null, null], cho = new Map(); let so = 0;
  async function nho(viec, m) {
    if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined') return VIEC[viec](m); await readCode();
    const ra = await new Promise(ok => { const k = viec === 'dat' ? 0 : 1, id = ++so; try {
      if (!tho[k]) { const w = tho[k] = new Worker(codeAt); w.onmessage = e => { const f = cho.get(e.data.so); cho.delete(e.data.so); f && f[1](e.data); }; w.onerror = () => { tho[k] = null; for (const [n, f] of cho) if (f[0] === k) { cho.delete(n); f[1]({ loi: true }); } }; }
      cho.set(id, [k, ok]); tho[k].postMessage({ ...m, viec, so: id }); } catch (e) { cho.delete(id); ok({ loi: true }); } });
    return ra.loi ? VIEC[viec](m) : ra.ra;
  }
  let worker = null, seq = 0, busy = false; const waits = {}, alive = new Map(), forget = l => keep.delete(l.key);   // alive: những cảnh mà luồng phụ còn giữ dữ liệu; busy: đang vẽ nét một vùng
  const scan = (m, early, soil) => new Promise((ok, no) => { const old = Object.keys(waits); if (old.length || busy) { worker.terminate(); worker = null; busy = false; alive.forEach(forget); alive.clear(); old.forEach(k => { waits[k][1](); delete waits[k]; }); }   /* đã đổi nơi khác thì bỏ việc cũ, khỏi xếp hàng chờ */
    if (!worker) { worker = new Worker(codeAt); worker.onmessage = e => { const r = e.data, w = waits[r.id]; if (r.patch) { const l = alive.get(r.id); busy = false; if (l && r.patch.A) { l.patch = r.patch; dispatchEvent(new Event('skyready')); } return; } if (!w) return; if (!r.fast) { r.key = w[4]; alive.set(r.id, r); if (alive.size > 2) { const [i, l] = alive.entries().next().value; alive.delete(i); forget(l); } } if (r.fast || r.part) { r.first = w[3]; w[3] = r; w[2] && w[2](r); return; } r.first = w[3]; w[0](r); delete waits[r.id]; }; worker.onerror = e => { Object.values(waits).forEach(w => w[1](e)); Object.keys(waits).forEach(k => delete waits[k]); worker = null; busy = false; alive.forEach(forget); alive.clear(); }; } m.id = ++seq; waits[m.id] = [ok, no, early, null, m.key]; worker.postMessage(m, [...m.G.map(l => l.h.buffer), ...m.C.map(l => l.d.buffer), ...(m.B ? [m.B.d.buffer] : [])]); const [W, S] = soil, all = Promise.all(soil), send = o => { if (worker && waits[m.id]) worker.postMessage(Object.assign({ id: m.id }, o)); }; Promise.race([all, new Promise(ok => setTimeout(ok, 2200, null))]).then(v => { if (v) return send({ cover: v[0], photo: v[1], last: true }); S.then(s => { if (s) send({ photo: s }); W.then(w => send({ cover: w, last: true })); }); }); });
  const keep = new Map(); let latest = '';   // latest: nơi hỏi sau cùng. Dữ liệu của nơi cũ về muộn thì bỏ, không để nó huỷ cảnh đang dựng
  /* o: {lat, lng, kind: 'tea' | 'terrace' | '', month: 0-11, small: điện thoại, area: được đi tìm chỗ thoáng trong bao nhiêu mét}. early: nhận bản phác trước. Trả về dải ảnh quanh nơi đó, null nếu không tải được */
  g.landAt = (o, early) => {
    const k = [o.lat.toFixed(4), o.lng.toFixed(4), o.kind, o.month, o.area, o.wild].join(); latest = k; if (keep.has(k)) return keep.get(k);
    const late = new Promise(ok => setTimeout(ok, 12000, null)), some = a => Promise.all(a.map(p => Promise.race([p, late]))).then(a => (a = a.filter(Boolean)).length ? a : null), soil = [some([cover(o.lat, o.lng, 14, 512), cover(o.lat, o.lng, 11, 768)]), some([photos(o.lat, o.lng, 14), photos(o.lat, o.lng, 11)])];
    const p = (async () => {
      const [h0, h1, h2_, g0, g1] = await Promise.all([heights(o.lat, o.lng, 12), heights(o.lat, o.lng, 10), heights(o.lat, o.lng, 9), ground(o.lat, o.lng, 14, 512, 1024), ground(o.lat, o.lng, 11, 512), readCode()]); if (!h0 || latest !== k) return null; const city = !!(g0 && g0.full > .14);
      const G = [h0, h1, h2_].filter(Boolean), last = G[G.length - 1], far = Math.min(60000, Math.min(last.ox, last.oy, 1024 - last.ox, 1024 - last.oy) * last.mpp * .97), B = g0 && g0.B, c = Math.cos(Math.round(o.lat) / 57.29577951) * 111320;
      return scan({ G, full: g0 && g0.full, any: g0 && g0.any, C: [g0 && g0.C, g1 && g1.C].filter(Boolean), B, N: 4096, M: o.small || !gl2() ? 512 : 720, E0: Math.round(o.lng * c), N0: Math.round(o.lat * 110574), kind: o.kind || '', month: o.month || 0, area: city ? 0 : o.area || 0, isle: !!o.isle, wild: o.wild || 0, city, far, key: k }, early, soil);
    })().catch(() => null); keep.set(k, p); if (keep.size > 4) keep.delete(keep.keys().next().value); p.then(r => { if (!r || !r.cover) keep.delete(k); }); return p;
  };

  /* ================= trên trang: tô theo giờ ================= */
  let L = null; const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', FS = `precision highp float;uniform sampler2D A,B,A2,B2;uniform vec4 V,P;uniform vec2 T;uniform float X;uniform vec4 R;uniform vec3 sd,md,cs,cm,ca,hz,mi,wm;uniform vec2 Q;uniform float t;
    float n2(vec2 p){return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 q=(gl_FragCoord.xy-V.xy)/(2.*V.z);float k=2./(1.+dot(q,q));float u=q.y*k,f0=k-1.;vec3 d=vec3(q.x*k,f0*T.y-u*T.x,u*T.y+f0*T.x);float th=atan(d.x,d.y),al=asin(clamp(d.z,-1.,1.)),e=al>0.?al/R.z:al,v=(e-R.x)/(R.y-R.x);
      vec2 uv=vec2((V.w+th)/6.2831853,clamp(v,.0006,.9995));vec4 a=texture2D(A,uv),b=texture2D(B,uv);if(X>0.){vec2 p=vec2(fract((V.w+th-P.x)/6.2831853)*6.2831853/P.y,(al-P.z)/(P.w-P.z));vec2 g=min(p,1.-p);float k=X*smoothstep(0.,.02,g.x)*smoothstep(0.,.02,P.w>R.y-1e-4?p.y:g.y);if(k>0.&&p.y<1.){a=mix(a,texture2D(A2,p),k);b=mix(b,texture2D(B2,p),k);}}if(v>1.||a.a<.004){gl_FragColor=vec4(0.);return;}
      float az=V.w+th;vec3 w=vec3(sin(az)*cos(al),cos(az)*cos(al),sin(al));vec3 n=vec3(b.rg*2.-1.,0.);n.z=sqrt(max(.02,1.-dot(n.xy,n.xy)));float m=2.*exp2(14.*b.b),wat=clamp(b.a*2.-1.,0.,1.),em=clamp(1.-b.a*2.,0.,1.);
      vec3 alb=a.rgb*a.rgb;float ns=dot(n,sd),nm=dot(n,md);float near=dot(normalize(w.xy+1e-4),normalize(sd.xy+1e-4)),bl=1.-.72*smoothstep(-.1,.95,near)*smoothstep(.55,.05,sd.z);
      vec3 c=alb*(ca*(.72+.28*n.z)+cs*bl*(max(ns,0.)*.9+.1*max(ns+.4,0.))+cm*(max(nm,0.)*.9+.1));vec3 air=mix(hz,vec3(1.,.6,.36),clamp(wm.r*1.3*pow(max(near*.5+.5,0.),5.),0.,1.));c=sqrt(max(c,0.));
      if(wat>.01){float rp=(n2(vec2(az*900.,1./max(.002,-al)*9.+t*.6))-.5)*.05;vec3 r=normalize(vec3(w.xy,abs(w.z)+.02+rp));vec3 s=mix(air,mi,smoothstep(0.,.5,r.z))*.82;float gs=pow(max(dot(r,sd),0.),180.),gm=pow(max(dot(r,md),0.),260.);s+=sqrt(cs)*gs*.9+sqrt(cm)*gm*2.2;c=mix(c,s,wat);}
      c+=vec3(1.,.74,.42)*em*Q.y*(.55+.45*exp(-m/900.));float f=1.-exp(-Q.x*m);c=mix(c,air,f);c+=(n2(gl_FragCoord.xy)-.5)/255.;float o=a.a*smoothstep(R.x-.06,R.x+.12,al);gl_FragColor=vec4(clamp(c,0.,1.)*o,o);}`;
  const gl2 = () => { const l = gpu(); return !!l && typeof WebGL2RenderingContext !== 'undefined' && l.x instanceof WebGL2RenderingContext; };   // WebGL 1 chỉ nhận cỡ ảnh là luỹ thừa của 2
  function gpu() {
    if (L) return L.ok ? L : null; L = { ok: false }; const c = cvs(1, 1), opt = { alpha: true, antialias: false, premultipliedAlpha: true }, x = c.getContext('webgl2', opt) || c.getContext('webgl', opt); if (!x) return null; const p = x.createProgram(); [[x.VERTEX_SHADER, VS], [x.FRAGMENT_SHADER, FS]].forEach(([k, s]) => { const o = x.createShader(k); x.shaderSource(o, s); x.compileShader(o); if (!x.getShaderParameter(o, x.COMPILE_STATUS)) console.warn(x.getShaderInfoLog(o)); x.attachShader(p, o); }); x.linkProgram(p); if (!x.getProgramParameter(p, x.LINK_STATUS)) return null;
    const b = x.createBuffer(); x.bindBuffer(x.ARRAY_BUFFER, b); x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), x.STATIC_DRAW); const u = {}; ['A', 'B', 'A2', 'B2', 'P', 'X', 'V', 'T', 'R', 'sd', 'md', 'cs', 'cm', 'ca', 'hz', 'mi', 'wm', 'Q', 't'].forEach(k => u[k] = x.getUniformLocation(p, k)); c.addEventListener('webglcontextlost', () => { L = null; }); return L = { ok: true, c, x, p, u, b, max: x.getParameter(x.MAX_TEXTURE_SIZE) };
  }
  /* vùng đất đang thấy: đi dọc khung hình, tính ngược ra hướng và độ cao của từng điểm */
  function seen(F) {
    let lo = 9, hi = -9, half = 0; for (let j = 0; j <= 8; j++) for (let i = 0; i <= 8; i++) { const d = F.U(F.W * i / 8, F.H * j / 8), a = Math.abs((((d.az - F.look) % TAU) + TAU + Math.PI) % TAU - Math.PI); lo = Math.min(lo, d.alt); hi = Math.max(hi, d.alt); half = Math.max(half, a); } return { lo, hi, half };
  }
  /* phóng to quá độ nét của dải ảnh thì nhờ luồng phụ vẽ lại riêng vùng đang nhìn cho dày điểm hơn. Chỉ gọi khi khung hình đã đứng yên một nhịp */
  let ask = null, wake = 0;
  function sharpen(land, o, max, v) {
    if (land.sketch) return 0; const F = o.F, f = F.s / (land.N / TAU), lo = Math.max(land.bot, v.lo), hi = Math.min(land.top, v.hi + .02), half = v.half, dense = Math.min(f, Math.min(max, 2048) / (half * 2.6) / (land.N / TAU)); if (f < 1.35 || hi <= lo || half > 1.6) { ask = null; return 0; }
    const p = land.patch, off = p ? (((F.look - half - p.a0) % TAU) + TAU) % TAU : 0, inside = p && off + half * 2 <= p.aw && lo >= p.bot - .004 && hi <= p.top + .004; if (inside && p.f > dense / 1.4) { ask = null; return p.f < f * 2.4 ? 1 : 0; }
    const t = performance.now(); if (!ask || ask.land !== land || Math.abs(F.look - ask.look) > .012 || Math.abs(Math.log(F.s / ask.s)) > .02 || Math.abs(F.alt - ask.alt) > .012) ask = { land, look: F.look, s: F.s, alt: F.alt, t }; else if (t - ask.t > 170 && !busy && worker && alive.get(land.id) === land) {
      const aw = Math.min(TAU, half * 2.6), bot = Math.max(land.bot, lo - (hi - lo) * .22), top = Math.min(land.top, hi + (hi - lo) * .22), N = Math.min(max, 2048, Math.round(aw * F.s)), M = Math.max(2, Math.min(max, 1100, Math.round((top - bot) * F.s))); busy = true; ask = null; worker.postMessage({ id: land.id, N, M, patch: { a0: F.look - aw / 2, aw, bot, top, f: Math.max(1, N / aw / (land.N / TAU)) } }); }
    if (ask && o.calm) { clearTimeout(wake); wake = setTimeout(() => dispatchEvent(new Event('skyready')), 220); }
    return p && p.f < f * 2.4 ? 1 : 0;
  }
  /* núi minh hoạ quanh một vòng, chỉ dùng khi không tải được địa hình thật */
  let sketch = null;
  g.landSketch = () => {
    if (sketch) return sketch; const N = 1024, M = 256, bot = -.9, top = .34, A = new Uint8Array(N * M * 4), B = new Uint8Array(N * M * 4), H = [[9000, .1, .15, 5, 3], [4200, .05, .13, 7, 21], [1500, -.02, .1, 6, 47], [260, -.12, .06, 4, 71]];
    for (let c = 0; c < N; c++) { const a = c / N * TAU, h = H.map(([, b, w, f, s]) => { let v = 0, k = .55, q = 0; for (let i = 0; i < 6; i++) { v += k * (1 - Math.abs(2 * vn((Math.sin(a) + 1.2) * f * 2 ** i * .5 + s, (Math.cos(a) + 1.2) * f * 2 ** i * .5 + i * 7.7) - 1)); q += k; k *= .46; } return b + (Math.pow(v / q, 1.6) - .34) * w; });
      for (let r = 0; r < M; r++) { const al = bot + (r + .5) / M * (top - bot), i = h.findLastIndex ? h.findLastIndex(v => al < v) : [3, 2, 1, 0].find(j => al < h[j]) ?? -1, p = (r * N + c) * 4; if (i < 0) { A[p] = 60; A[p + 1] = 78; A[p + 2] = 62; B[p + 2] = 220; B[p] = B[p + 1] = B[p + 3] = 128; continue; }
        const d = al < -.03 && i === 3 ? Math.max(3, 260 * .12 / -al) : H[i][0]; A[p] = 58; A[p + 1] = 78; A[p + 2] = 58; A[p + 3] = 255; B[p] = B[p + 1] = 128; B[p + 2] = Math.log2(d / 2) / 14 * 255; B[p + 3] = 128; } }
    return sketch = { A, B, N, M, bot, top, sketch: true };
  };
  /* o: {F (ống kính từ skyFrame), W, H, sun, moon (vector đông, bắc, cao), light: {...}} */
  g.drawLand = (land, o) => {
    const l = gpu(); if (!l || !land || l.max < land.N) return null; const { c, x, p, u } = l, F = o.F, v = seen(F); if (v.lo > land.top + .01) { land.moving = false; return null; }   /* đang ngắm cao hơn mọi ngọn núi */ if (c.width !== o.W || c.height !== o.H) { c.width = o.W; c.height = o.H; } x.viewport(0, 0, o.W, o.H); x.clearColor(0, 0, 0, 0); x.clear(x.COLOR_BUFFER_BIT); x.useProgram(p);
    if (l.has !== land) { l.has = land; ['A', 'B'].forEach((k, i) => { x.activeTexture(x.TEXTURE0 + i); if (!l['t' + k]) l['t' + k] = x.createTexture(); x.bindTexture(x.TEXTURE_2D, l['t' + k]); x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, land.N, land.M, 0, x.RGBA, x.UNSIGNED_BYTE, land[k]); x.generateMipmap(x.TEXTURE_2D); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_S, x.REPEAT); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_T, x.CLAMP_TO_EDGE); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR_MIPMAP_LINEAR); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MAG_FILTER, x.LINEAR); }); land.at = land.first && land.first.at || performance.now(); land.first = null; }
    const q = land.patch, show = sharpen(land, o, l.max, v); if (q && l.pa !== q) { if (!q.A) land.patch = null; else { l.pa = q; ['A', 'B'].forEach((k, i) => { x.activeTexture(x.TEXTURE2 + i); if (!l['q' + k]) l['q' + k] = x.createTexture(); x.bindTexture(x.TEXTURE_2D, l['q' + k]); x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, q.N, q.M, 0, x.RGBA, x.UNSIGNED_BYTE, q[k]); [[x.TEXTURE_WRAP_S, x.CLAMP_TO_EDGE], [x.TEXTURE_WRAP_T, x.CLAMP_TO_EDGE], [x.TEXTURE_MIN_FILTER, x.LINEAR], [x.TEXTURE_MAG_FILTER, x.LINEAR]].forEach(([a, b]) => x.texParameteri(x.TEXTURE_2D, a, b)); q[k] = null; }); } }
    const now = performance.now(), want = land.patch ? show : 0, dx = Math.min(60, now - (land.pt || 0)) / 260; land.pt = now; land.px = o.calm ? want : clamp((land.px || 0) + (want > (land.px || 0) ? dx : -dx), 0, 1); const e = land.patch; x.uniform1f(u.X, e ? land.px : 0); x.uniform4f(u.P, e ? e.a0 : 0, e ? e.aw : 1, e ? e.bot : 0, e ? e.top : 1); x.uniform1i(u.A2, 2); x.uniform1i(u.B2, 3);
    x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, l.tA); x.activeTexture(x.TEXTURE1); x.bindTexture(x.TEXTURE_2D, l.tB); x.uniform1i(u.A, 0); x.uniform1i(u.B, 1); x.bindBuffer(x.ARRAY_BUFFER, l.b); const a = x.getAttribLocation(p, 'a'); x.enableVertexAttribArray(a); x.vertexAttribPointer(a, 2, x.FLOAT, false, 0, 0);
    const rise = o.calm ? 1 : clamp((performance.now() - land.at) / 900, 0, 1), k = o.light; x.uniform4f(u.V, F.cx, o.H - F.cy, F.s, F.look); x.uniform2f(u.T, F.sp, F.cp); x.uniform4f(u.R, land.bot, land.top, Math.max(.02, 1 - (1 - rise) ** 3), 0); x.uniform3fv(u.sd, o.sun); x.uniform3fv(u.md, o.moon); ['cs', 'cm', 'ca'].forEach(n => x.uniform3fv(u[n], k[n])); ['hz', 'mi', 'wm'].forEach(n => x.uniform3fv(u[n], k[n].map(v => v / 255))); x.uniform2f(u.Q, k.haze, k.lamps); x.uniform1f(u.t, o.t);
    const up = F.pc > .02 ? o.H : clamp(Math.ceil(o.H - F.cy + 2 * F.s * Math.sin(land.top) / (1 + Math.cos(land.top) * Math.cos(2 * Math.atan(o.W / 4 / F.s)))) + 2, 0, o.H);   /* chân trời còn thẳng thì chỉ tô phần dưới ngọn núi cao nhất; càng ra mép khung núi càng cao trên hình */ x.enable(x.SCISSOR_TEST); x.scissor(0, 0, o.W, up); x.disable(x.BLEND); x.drawArrays(x.TRIANGLES, 0, 3); x.disable(x.SCISSOR_TEST); land.moving = rise < 1 || want !== land.px; return c;
  };
})(typeof window !== 'undefined' ? window : self);
