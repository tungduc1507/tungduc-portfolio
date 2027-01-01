/* Skypiea: vị trí thật của Mặt Trời, Mặt Trăng, hành tinh, sao và Ngân Hà theo nơi và giờ, rồi vẽ bầu trời. Đã đối chiếu với NASA JPL Horizons. */
(function (g) {
  const KHO = new URL('../assets/sky/', document.currentScript.src).href;   // dữ liệu nằm cạnh thư mục mã, trang ở địa chỉ nào cũng tìm thấy
  const PI = Math.PI, rad = PI / 180, TAU = PI * 2, S_ = a => Math.sin(a * rad), C_ = a => Math.cos(a * rad);
  const cen = date => (date.valueOf() / 864e5 + 2440587.5 - 2451545) / 36525, tt = date => cen(date) + 69 / 864e2 / 36525;   // thế kỷ tính từ năm 2000; tt đã cộng độ lệch giờ Trái Đất quay
  const node = T => 125.04 - 1934.136 * T, eps = T => 23.439291 - .0130042 * T + .00256 * C_(node(T)), nut = T => -.00478 * S_(node(T));
  const vec = (lon, lat) => [C_(lat) * C_(lon), C_(lat) * S_(lon), S_(lat)], mul = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), mm = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), flip = M => [0, 1, 2].map(i => M.map(r => r[i]));
  const ecl = (v, e) => [v[0], v[1] * C_(e) - v[2] * S_(e), v[1] * S_(e) + v[2] * C_(e)];   // hoàng đạo sang xích đạo
  /* Mặt Trời và Mặt Trăng theo Meeus, Astronomical Algorithms (chương 25 và 47, giữ các số hạng lớn) */
  function sunE(T) { const M = 357.52911 + 35999.05029 * T, c = (1.914602 - .004817 * T) * S_(M) + (.019993 - .000101 * T) * S_(2 * M) + .000289 * S_(3 * M); return { lon: 280.46646 + 36000.76983 * T + c - .00569 + nut(T), r: 1.000001018 * (1 - .016708634 ** 2) / (1 + .016708634 * C_(M + c)) }; }
  const ML = [[0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149], [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733], [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743], [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831], [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403]],
    MB = [[0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200]];
  function moonE(T) {
    const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, N = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T, a = k => k[0] * D + k[1] * M + k[2] * N + k[3] * F; let l = 0, b = 0, r = 0;
    ML.forEach(k => { l += k[4] * S_(a(k)); r += k[5] * C_(a(k)); }); MB.forEach(k => { b += k[4] * S_(a(k)); });
    return { lon: 218.3164477 + 481267.88123421 * T + l / 1e6 + nut(T), lat: b / 1e6, km: 385000.56 + r / 1e3 };
  }
  /* giờ sao tại chỗ và phép quay từ xích đạo của ngày sang (đông, bắc, đỉnh trời) */
  const sid = (date, lng) => { const T = cen(date); return 280.46061837 + 360.98564736629 * T * 36525 + .000387933 * T * T + nut(T) * .9175 + lng; };
  const horiz = (date, lat, lng) => { const h = sid(date, lng), s = S_(h), c = C_(h), p = S_(lat), q = C_(lat); return [[-s, c, 0], [-p * c, -p * s, q], [q * c, q * s, p]]; };
  const pos = v => ({ az: Math.atan2(v[0], v[1]), alt: Math.asin(Math.max(-1, Math.min(1, v[2] / Math.hypot(...v)))), v });   // az: tính từ hướng Bắc, theo chiều kim đồng hồ
  g.sunPos = (date, lat, lng) => { const T = tt(date); return pos(mul(horiz(date, lat, lng), ecl(vec(sunE(T).lon, 0), eps(T)))); };
  g.moonPos = (date, lat, lng) => { const T = tt(date), m = moonE(T), v = mul(horiz(date, lat, lng), ecl(vec(m.lon, m.lat), eps(T))).map(x => x * m.km / 6378.14); v[2] -= 1; const p = pos(v), n = Math.hypot(...v); p.v = v.map(x => x / n); return p; };   // nhìn từ mặt đất nên trừ bán kính Trái Đất
  g.moonLit = date => { const T = tt(date), s = sunE(T), m = moonE(T), d = s.r * 149597870.7, e = Math.acos(C_(m.lat) * C_(m.lon - s.lon)), i = Math.atan2(d * Math.sin(e), m.km - d * Math.cos(e)); return { frac: (1 + Math.cos(i)) / 2, phase: (((m.lon - s.lon) % 360 + 360) % 360) / 360 }; };
  /* sao và Ngân Hà ghi theo xích đạo năm 2000 nên phải quay theo tuế sai trước */
  const prec = T => { const z = (.6406161 + 8.39e-5 * T) * T, w = (.6406161 + 3.041e-4 * T) * T, h = (.556753 - 1.185e-4 * T) * T, a = S_(z), b = C_(z), c = S_(w), d = C_(w), e = S_(h), f = C_(h); return [[b * f * d - a * c, -a * f * d - b * c, -e * d], [b * f * c + a * d, -a * f * c + b * d, -e * c], [b * e, -a * e, f]]; };
  const GAL = [[-.0548755604, -.8734370902, -.4838350155], [.4941094279, -.44482963, .7469822445], [-.867666149, -.1980763734, .4559837762]];
  const GALPIC = mm([[.997983, .0563269, -.0292771], [-.0557881, .9982636, .0189044], [.0302911, -.0172329, .9993926]], GAL);   // ảnh toàn dải của ESO bị xoay 3,78 độ so với toạ độ thật, đo bằng 319 sao sáng
  const sky = (date, lat, lng) => mm(horiz(date, lat, lng), prec(tt(date)));
  g.galPos = (date, lat, lng, l, b) => pos(mul(sky(date, lat, lng), mul(flip(GAL), vec(l, b || 0))));
  g.starPos = (date, lat, lng, ra, dec) => pos(mul(sky(date, lat, lng), vec(ra, dec)));
  /* hành tinh sáng: quỹ đạo gần đúng của JPL (Standish), sai số dưới vài phần mười độ */
  const ORB = { e: [1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0, 5.62e-6, -4.392e-5, -.01294668, 35999.37244981, .32327364, 0], venus: [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 3.9e-6, -4.107e-5, -.0007889, 58517.81538729, .00268329, -.27769418], mars: [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 1.847e-5, 7.882e-5, -.00813131, 19140.30268499, .44441088, -.29257343], jupiter: [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -1.1607e-4, -1.3253e-4, -.00183714, 3034.74612775, .21252668, .20469106], saturn: [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -5.0991e-4, .00193609, 1222.49362201, -.41897216, -.28867794] };
  const helio = (k, T) => { const o = [0, 1, 2, 3, 4, 5].map(i => ORB[k][i] + ORB[k][i + 6] * T), e = o[1], M = ((o[3] - o[4]) % 360) * rad; let E = M; for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); const x = o[0] * (Math.cos(E) - e), y = o[0] * Math.sqrt(1 - e * e) * Math.sin(E), w = o[4] - o[5], n = o[5], i = o[2]; return [(C_(w) * C_(n) - S_(w) * S_(n) * C_(i)) * x + (-S_(w) * C_(n) - C_(w) * S_(n) * C_(i)) * y, (C_(w) * S_(n) + S_(w) * C_(n) * C_(i)) * x + (-S_(w) * S_(n) + C_(w) * C_(n) * C_(i)) * y, S_(w) * S_(i) * x + C_(w) * S_(i) * y]; };
  g.planets = date => { const T = tt(date), E = helio('e', T); return [['venus', -4.4, .013, 1], ['jupiter', -9.4, .005, 1], ['mars', -1.52, .016, 3], ['saturn', -8.6, .044, 2]].map(([k, h, q, c]) => { const p = helio(k, T), v = p.map((x, i) => x - E[i]), r = Math.hypot(...p), d = Math.hypot(...v), R = Math.hypot(...E), a = Math.acos((r * r + d * d - R * R) / (2 * r * d)) / rad; return { k, c, mag: h + 5 * Math.log10(r * d) + q * a, v: ecl(v.map(x => x / d), 23.43928) }; }); };
  g.planetPos = (date, lat, lng, p) => pos(mul(sky(date, lat, lng), p.v));
  g.phaseName = p => p < .03 || p > .97 ? 'Trăng non' : p < .22 ? 'Trăng lưỡi liềm đầu tháng' : p < .28 ? 'Trăng bán nguyệt đầu tháng' : p < .47 ? 'Trăng khuyết đầu tháng' : p < .53 ? 'Trăng tròn' : p < .72 ? 'Trăng khuyết cuối tháng' : p < .78 ? 'Trăng bán nguyệt cuối tháng' : 'Trăng lưỡi liềm cuối tháng';
  g.hm = m => m == null ? '—' : String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');

  /* ---- sự kiện trong ngày địa phương (tz giờ) ---- */
  g.dayEvents = function (y, m, d, lat, lng, tz) {
    const t0 = Date.UTC(y, m, d) - tz * 3600e3, step = 4 * 60e3, N = 24 * 15 + 1, S = [], M = [], A = [];
    for (let i = 0; i < N; i++) { const t = new Date(t0 + i * step), s = sunPos(t, lat, lng); S.push(s.alt / rad); A.push(s.az / rad); M.push(moonPos(t, lat, lng).alt / rad); }
    const cross = (A, lvl, dir) => { const r = []; for (let i = 1; i < N; i++) { const a = A[i - 1] - lvl, b = A[i] - lvl; if ((dir > 0 && a < 0 && b >= 0) || (dir < 0 && a >= 0 && b < 0)) r.push((i - 1 + (-a) / (b - a)) * 4); } return r; };  // phút từ 0h
    const first = a => a.length ? a[0] : null;
    const ev = { S, M, sunrise: first(cross(S, -.833, 1)), sunset: first(cross(S, -.833, -1)), moonrise: first(cross(M, -.833, 1)), moonset: first(cross(M, -.833, -1)),
      goldAM: [first(cross(S, -4, 1)), first(cross(S, 6, 1))], goldPM: [first(cross(S, 6, -1)), first(cross(S, -4, -1))],
      blueAM: [first(cross(S, -8, 1)), first(cross(S, -4, 1))], bluePM: [first(cross(S, -4, -1)), first(cross(S, -8, -1))],
      astroEnd: first(cross(S, -18, 1)), astroStart: first(cross(S, -18, -1)) };
    ev.riseAz = A[Math.round(ev.sunrise / 4)]; ev.setAz = A[Math.round(ev.sunset / 4)];
    const L = moonLit(new Date(t0 + 21 * 3600e3)); ev.illum = L.frac; ev.phase = L.phase;
    // phút không trăng trong đêm thiên văn (trước bình minh thiên văn + sau hoàng hôn thiên văn)
    let free = 0, total = 0; for (let i = 0; i < N; i++) if (S[i] < -18) { total++; if (M[i] < -.833) free++; }
    ev.nightMin = total * 4; ev.moonFreeMin = free * 4; return ev;
  };

  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const mix = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], t))), rgb = (c, a) => a == null ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  /* ---- Ngân Hà đêm nay: từng phần của dải lên lúc nào, cao nhất ở hướng nào ---- */
  /* [tên, kinh độ và vĩ độ Ngân Hà của tâm phần đó, độ sáng so với lõi, độ cao tối thiểu để chụp] */
  g.PARTS = [['core', 0, -2, 1, 10], ['cygnus', 75, 0, .42, 15], ['cassiopeia', 122, 0, .24, 15], ['orion', 192, -4, .3, 15], ['carina', 292, 0, .6, 8]];
  g.nightSky = (y, m, d, lat, lng, tz) => {   // từ trưa ngày đã chọn tới trưa hôm sau, chỉ tính lúc trời tối hẳn
    const t0 = Date.UTC(y, m, d) - tz * 3600e3, out = {}, dark = [];
    for (let i = 720; i <= 2160; i += 4) {
      const t = new Date(t0 + i * 60e3); if (sunPos(t, lat, lng).alt > -18 * rad) continue; const mn = moonPos(t, lat, lng).alt / rad > -.833, H = sky(t, lat, lng), G = mm(H, flip(GAL)); dark.push([i, mn]);
      g.PARTS.forEach(([k, l, b, , lo]) => { const p = pos(mul(G, vec(l, b))), h = p.alt / rad; if (h < lo) return; const o = out[k] || (out[k] = { k, a: i, b: i, h: -9, free: [] }); o.b = i; if (h > o.h) { o.h = h; o.at = i; o.az = p.az; } if (!mn) o.free.push(i); });
    }
    return { parts: g.PARTS.map(p => out[p[0]]).filter(o => o && o.b - o.a >= 20), dark };
  };
  g.coreUp = (y, m, d, lat, lng, tz) => { const t0 = Date.UTC(y, m, d) - tz * 3600e3; const ok = i => { const t = new Date(t0 + i * 60e3); return sunPos(t, lat, lng).alt < -18 * rad && galPos(t, lat, lng, 0, -2).alt > 10 * rad; }; let n = 0, p = ok(720); for (let i = 728; i <= 2160; i += 8) { const q = ok(i); if (p && q) n += 8; else if (p !== q) { let lo = i - 8, hi = i; while (hi - lo > 1) { const c = (lo + hi) >> 1; if (ok(c) === p) lo = c; else hi = c; } n += p ? lo - i + 8 : i - hi; } p = q; } return n >= 20; };
  /* hướng nên nhìn: phần Ngân Hà sáng và cao nhất lúc đó. keep: phần đang nhìn, chỉ đổi khi phần khác rõ hơn hẳn */
  g.bestPart = (date, lat, lng, keep) => { const G = mm(sky(date, lat, lng), flip(GAL)); let r = null; [['core', 0, 1], ['core', 20, .7], ['cygnus', 45, .42], ['cygnus', 75, .42], ['cassiopeia', 105, .28], ['cassiopeia', 130, .26], ['orion', 165, .28], ['orion', 190, .3], ['orion', 212, .34], ['carina', 245, .45], ['carina', 290, .6], ['core', 330, .75]].forEach(([k, l, w]) => { const p = pos(mul(G, vec(l, 0))), s = w * soft(2, 40, p.alt / rad) * (k === keep ? 1.35 : 1); if (s > .02 && (!r || s > r.s)) r = { s, k, az: p.az, alt: p.alt }; }); return r; };

  /* trời tối đến mức nào. sqm: độ tối bầu trời của nơi đó (mag/arcsec²), aod: độ đục do bụi trong không khí.
     Cộng ánh đèn với ánh trăng (Krisciunas & Schaefer 1991), rồi suy ra sao mờ nhất mắt thường thấy được (Schaefer 1990) và độ nổi của lõi Ngân Hà so với nền trời */
  const airmass = h => 1 / (Math.sin(Math.max(h, 0) * rad) + .15 * Math.pow(Math.max(h, 0) + 3.885, -1.253));
  g.skyDark = (sqm, aod, mh, frac) => {
    const a = Math.acos(clamp(2 * frac - 1, -1, 1)) / rad, dust = 1.086 * Math.max(0, aod - .1), moon = mh < -1 ? 0 : 40 * Math.pow(10, -.4 * (.026 * a + 4e-9 * a ** 4) - .08 * (Math.min(airmass(mh), 12) - 1)) * soft(-1, 4, mh);
    const sum = Math.pow(10, .4 * (22 - sqm)) + moon, now = 22 - 2.5 * Math.log10(sum); return { now, dust, eye: 7.93 - 5 * Math.log10(Math.pow(10, 4.316 - now / 5) + 1) - Math.min(3, dust), rise: 3.6 * Math.pow(10, -.4 * dust) / sum };
  };

  /* ---- vẽ bầu trời ---- */
  /* bảng màu theo độ cao Mặt Trời: đỉnh trời, giữa, chân trời, mây (thân), mây (chỗ hứng sáng) */
  const PAL = [[-19, [9, 12, 21], [16, 23, 37], [50, 59, 76], [22, 27, 40], [48, 56, 76]], [-13, [9, 14, 32], [20, 31, 62], [62, 70, 102], [28, 34, 54], [62, 70, 100]], [-8, [14, 24, 60], [36, 56, 112], [104, 94, 128], [52, 56, 88], [140, 116, 138]],
    [-4, [30, 48, 102], [86, 94, 146], [222, 146, 118], [92, 84, 118], [226, 152, 136]], [0, [58, 86, 146], [142, 140, 172], [248, 176, 124], [134, 112, 130], [255, 192, 148]], [6, [72, 118, 178], [144, 176, 206], [246, 216, 174], [168, 168, 180], [255, 232, 204]],
    [15, [58, 112, 182], [118, 166, 214], [206, 222, 230], [186, 198, 212], [255, 255, 255]], [90, [42, 96, 172], [96, 150, 208], [188, 214, 234], [192, 204, 218], [255, 255, 255]]];
  const pal = h => { for (let i = 1; i < PAL.length; i++) if (h <= PAL[i][0]) { const a = PAL[i - 1], b = PAL[i], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3, 4, 5].map(k => mix(a[k], b[k], t)); } return PAL[PAL.length - 1].slice(1); };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  /* mây: một tấm nhiễu dùng chung, lặp lại kín cả hai chiều. Đổi lượng mây thì tính lại độ đặc, card đồ hoạ trải nó thành một lớp mây phẳng trên đầu nên nhìn hướng nào cũng liền.
     Mỗi lần tính là cả triệu điểm nên làm trong luồng phụ: hàm dưới phải tự đủ, không dùng gì bên ngoài */
  const TN = 1024, cloudMaker = () => {
    const TN = 1024, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    const GR = (() => { const r = rng(11), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();   // nhiễu mềm, lặp lại theo chiều ngang để mây trôi không lộ mép
    const tile = (x, y, k) => { const p = 8 << k, q = 12 << k, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (i, j) => GR[(((((j % q) + q) % q) + k * 53) & 255) << 8 | (((((i % p) + p) % p) + k * 91) & 255)]; return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); };
    const field = new Float32Array(TN * TN); for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) { const u = x / 128 + .5 * tile(x / 128, y / TN * 12, 0), w = y / TN * 12; let v = 0, a = .5, s = 0; for (let k = 0; k < 5; k++) { v += a * tile(u * (1 << k), w * (1 << k), k); s += a; a *= .5; } field[y * TN + x] = v / s; }
    return pct => { const puff = new Uint8Array(TN * TN * 2), cov = pct / 100, th = lerp(.64, .2, Math.pow(cov, .8)), top = lerp(.62, .97, cov);
      for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) { const i = y * TN + x, n = field[i], a = soft(th, th + .26, n) * top; puff[i * 2] = a * 255; puff[i * 2 + 1] = a > 0 ? a * .92 * soft(-.02, .09, n - field[((y + 9) & (TN - 1)) * TN + ((x + 7) & (TN - 1))]) * 255 : 0; } return puff; };
  };
  let puff = null, cloudAt = -1, asking = -1, fresh = false, cloudIn = 0, side = null, here = null;   // cloudAt: lượng mây của tấm đang có; asking: lượng mây đang nhờ tính; cloudIn: lúc mây hiện ra lần đầu
  const take = (pct, p) => { puff = p; cloudAt = pct; fresh = true; if (!cloudIn) cloudIn = performance.now(); };
  function density(pct) {
    if (cloudAt !== pct && asking < 0) {
      if (side === null) try {
        side = new Worker(URL.createObjectURL(new Blob([`const f=(${cloudMaker})();onmessage=e=>{const p=f(e.data);postMessage([e.data,p],[p.buffer])}`], { type: 'text/javascript' })));
        side.onmessage = e => { asking = -1; take(...e.data); tell(); }; side.onerror = () => { side = false; asking = -1; tell(); };
      } catch (e) { side = false; }
      if (side) { asking = pct; side.postMessage(pct); } else take(pct, (here = here || cloudMaker())(pct));   // không mở được luồng phụ thì tính ngay tại đây
    }
    const f = fresh; fresh = false; return f;
  }
  /* dữ liệu thật, chỉ tải khi trời tối hoặc khi trang đã rảnh: ảnh dải Ngân Hà (ESO/S. Brunier, theo toạ độ Ngân Hà, ±32 độ) và 8.404 sao sáng (Yale Bright Star Catalogue, 6 byte một sao) */
  let mw = null, cat = null, asked = false; const tell = () => g.dispatchEvent(new Event('skyready')), pic = src => new Promise(ok => { const i = new Image(); i.onload = () => Promise.race([i.decode().catch(() => { }), new Promise(r => setTimeout(r, 400))]).then(() => typeof createImageBitmap === 'function' ? createImageBitmap(i, { premultiplyAlpha: 'none' }).then(b => { i.raw = b; }, () => { }) : 0).then(() => ok(i)); i.onerror = () => ok(null); i.src = KHO + src; });   // tab chạy nền không giải mã được ngay nên chỉ chờ tối đa 0,4 giây
  const stars = src => fetch(KHO + src).then(r => r.ok ? r.arrayBuffer() : null).then(b => {
    if (!b) return null; const d = new DataView(b), n = b.byteLength / 6 | 0, a = new Float32Array(n * 5);
    for (let k = 0; k < n; k++) { const v = vec(d.getUint16(k * 6, true) / 65536 * 360, d.getInt16(k * 6 + 2, true) / 32767 * 90); a.set([v[0], v[1], v[2], d.getUint8(k * 6 + 4) / 28 - 2, d.getUint8(k * 6 + 5) / 100 - .4], k * 5); } return a;
  }).catch(() => null);
  function load() { if (asked || typeof Image === 'undefined') return; asked = true; pic('ngan-ha.jpg?v=2').then(i => { mw = i; tell(); }); stars('sao.bin').then(a => { cat = a; tell(); }); }
  if (typeof addEventListener === 'function') addEventListener('load', () => setTimeout(load, 800));
  /* phóng to mới tải: 61.728 sao tới cấp 8,5 (Hipparcos, 8 byte một sao), ảnh lõi Ngân Hà và ảnh kính thiên văn từng thiên thể. Ảnh đã đặt đúng toạ độ, Bắc lên trên, xem cong-cu/sky/lam_anh_troi.py */
  let cat2 = null, deep = false; const shots = {}, small = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
  const shot = (k, src) => { const s = shots[k] || (shots[k] = { img: null }); if (!s.asked) { s.asked = true; pic('sau/' + src + '.jpg').then(i => { s.img = i; tell(); }); } return s; };
  function dive() { if (deep) return; deep = true; shot('core', small ? 'loi-m' : 'loi'); fetch(KHO + 'sao-mo.bin').then(r => r.ok ? r.arrayBuffer() : null).then(b => {
    if (!b) return; const d = new Uint8Array(b), n = d.length / 8 | 0, a = new Float32Array(n * 5), u = i => d[i] | d[i + 1] << 8 | d[i + 2] << 16; for (let k = 0, i = 0; k < n; k++, i += 8) { const v = vec(u(i) / 16777216 * 360, u(i + 3) / 16777215 * 180 - 90); a[k * 5] = v[0]; a[k * 5 + 1] = v[1]; a[k * 5 + 2] = v[2]; a[k * 5 + 3] = d[i + 6] / 24 - 2; a[k * 5 + 4] = d[i + 7] / 100 - .4; } cat2 = a; tell(); }).catch(() => { }); }
  /* thiên thể phóng vào xem được: mã, xích kinh, xích vĩ (năm 2000), bề rộng, bề cao của ảnh (độ), tên tệp. mw: nằm trên dải Ngân Hà nên nền ảnh giữ nguyên, còn lại thì trừ nền đen của ảnh */
  const CORE = { ra: 257.607, dec: -28.7438, w: 32.2, h: 18.2 };
  g.DEEP = [['lagoon', 270.9041, -24.3869, 1.54, 1.03, 'lagoon', 1], ['trifid', 270.6748, -22.9712, .229, .377, 'trifid', 1], ['eagle', 274.7, -13.82, .53, .53, 'dai-bang', 1], ['omega', 275.2445, -16.1478, .88, .88, 'omega', 1], ['orionneb', 83.7844, -5.4787, .99, .765, 'lap-ho'], ['carinaneb', 161.2738, -59.8632, 1.02, 1.095, 'carina', 1],
    ['pleiades', 56.713, 24.152, 1.33, .94, 'tua-rua'], ['omegacen', 201.6972, -47.4797, .526, .495, 'omega-cen'], ['andromeda', 10.6847, 41.2688, 3.7, 3, 'tien-nu']].map(([k, ra, dec, w, h, src, mw]) => ({ k, ra, dec, w, h, src, mw: !!mw, v: vec(ra, dec), e: [-S_(ra), C_(ra), 0], n: [-S_(dec) * C_(ra), -S_(dec) * S_(ra), C_(dec)] }));
  /* mọi tệp ảnh, sao mà phần vẽ có thể cần, cho nút lưu dùng khi mất sóng */
  g.skyFiles = () => ['ngan-ha.jpg?v=2', 'sao.bin', 'sao-mo.bin', 'dia-diem.json', 'sau/moon.jpg', `sau/${small ? 'loi-m' : 'loi'}.jpg`, ...g.DEEP.map(d => `sau/${d.src}.jpg`)].map(f => KHO + f);
  /* sao sáng có tên, chỉ ghi khi đã phóng vào */
  g.STARS = [['sirius', 101.287, -16.716], ['canopus', 95.988, -52.696], ['arcturus', 213.915, 19.182], ['rigil', 219.902, -60.834], ['vega', 279.234, 38.784], ['capella', 79.172, 45.998], ['rigel', 78.634, -8.202], ['procyon', 114.825, 5.225], ['betelgeuse', 88.793, 7.407], ['achernar', 24.429, -57.237], ['hadar', 210.956, -60.373], ['altair', 297.696, 8.868], ['acrux', 186.65, -63.099], ['aldebaran', 68.98, 16.509], ['antares', 247.352, -26.432], ['spica', 201.298, -11.161], ['pollux', 116.329, 28.026], ['fomalhaut', 344.413, -29.622], ['deneb', 310.358, 45.28], ['regulus', 152.093, 11.967], ['castor', 113.65, 31.888], ['shaula', 263.402, -37.104], ['polaris', 37.955, 89.264]].map(([k, a, d]) => ({ k, v: vec(a, d) }));
  /* trục Mặt Trăng theo Cassini: bắc Mặt Trăng, hướng kinh độ 0 (quay về Trái Đất), hướng kinh độ 90 đông, và hướng tới Mặt Trời, tính theo (đông, bắc, đỉnh trời) nơi đang đứng */
  function moonAxes(date, lat, lng) {
    const T = tt(date), M = horiz(date, lat, lng), m = moonE(T), s = sunE(T), O = node(T), I = 1.54242, F = 93.272095 + 483202.0175233 * T, H = v => mul(M, ecl(v, eps(T))), N = vec(O, 0), y = vec(O + 90, 0), p = [y[0] * S_(I), y[1] * S_(I), C_(I)], q = [y[0] * C_(I), y[1] * C_(I), -S_(I)], X = N.map((v, i) => -(v * C_(F) + q[i] * S_(F))), E = [p[1] * X[2] - p[2] * X[1], p[2] * X[0] - p[0] * X[2], p[0] * X[1] - p[1] * X[0]];
    const a = vec(s.lon, 0), b = vec(m.lon, m.lat), S = a.map((v, i) => v * s.r * 149597870.7 - b[i] * m.km), n = Math.hypot(...S); return [X, E, p, S.map(v => v / n)].map(H);
  }

  /* ---- ống kính ----
     Phép chiếu nổi (stereographic) như Stellarium: hình chòm sao giữ nguyên dáng ở mọi hướng. look: hướng nhìn, alt: giữa khung nhìn cao bao nhiêu (radian, null là khung quen với chân trời nằm ngang),
     zoom: số lần phóng; dưới 1 thì ống kính vừa lùi ra vừa ngước lên, tới mức nhỏ nhất là cả vòm trời trong một vòng tròn, đỉnh đầu ở giữa, bốn phía ở mép.
     pc: tâm phép chiếu. Khung quen để tâm ở chân trời cho chân trời thẳng, càng ngước lên tâm càng theo mắt nhìn */
  const angle = v => 2 * Math.atan(v / 2), slope = a => 2 * Math.tan(a / 2);
  function frame(W, H, up) {   // vật cần ngắm ở thấp thì đứng gần, đất chiếm hơn một phần ba ảnh; vật lên cao thì lùi ra, hạ chân trời để vẫn thấy nó. up: độ cao (độ) phải lọt vào khung
    const tall = W / H < 1.15, a = clamp(up, 46, 90), t = soft(46, 90, a), hz = Math.round(H * (tall ? lerp(.62, .7, t) : lerp(.6, .76, t)) / 2) * 2; return { hz, s: hz / (2 * Math.tan(a / 2 * rad)), u: Math.min(W, H * 1.5) / 944, tall, th: Math.tan(a / 2 * rad) };
  }
  g.skyFrame = (W, H, o) => {   // o: {up, zoom, alt, look}
    const B = frame(W, H, o.up == null ? 90 : o.up), side = Math.min(W, H), zmin = Math.min(.8, (B.tall ? .43 : .42) * side / 2 / B.s), zmax = Math.max(20, side / (.6 * rad) / B.s), z = clamp(o.zoom || 1, zmin, zmax), s = B.s * z, look = o.look || 0;
    const alt0 = angle((B.hz - H / 2) / B.s), wide = z < 1 ? soft(0, 1, Math.log(z) / Math.log(zmin)) : 0, end = Math.min(85 * rad, alt0 + 45 * rad), lean = a => a * soft(alt0, end, a), lo = Math.min(alt0, angle((B.hz - H / 2) / B.s - H / 2 / B.s + H / 2 / s)), hi = PI / 2, own = clamp(o.alt == null ? alt0 : o.alt, lo, hi);
    const alt = lerp(own, hi, wide), pc = Math.max(0, lean(alt)), cx = W / 2, cy = z === 1 && o.alt == null ? B.hz : H / 2 + s * slope(alt - pc), sL = Math.sin(look), cL = Math.cos(look), sp = Math.sin(pc), cp = Math.cos(pc), V = [[cL, -sL, 0], [-sp * sL, -sp * cL, cp], [cp * sL, cp * cL, sp]];
    return { W, H, s, z, zmin, zmax, pc, cx, cy, alt, own, alt0, lo, hi, wide, look, V, sp, cp, u: B.u, tall: B.tall, hz0: B.hz, s0: B.s, th: B.th,
      P: v => { const [r, h, f] = mul(V, v), k = 2 * s / Math.max(.05, 1 + f); return [cx + k * r, cy - k * h, f]; },   // hướng trên trời sang điểm trên khung
      U: (x, y) => { const a = (x - cx) / 2 / s, b = (cy - y) / 2 / s, q = a * a + b * b, d = [2 * a / (1 + q), 2 * b / (1 + q), (1 - q) / (1 + q)], w = [0, 1, 2].map(j => V[0][j] * d[0] + V[1][j] * d[1] + V[2][j] * d[2]); return { az: Math.atan2(w[0], w[1]), alt: Math.asin(clamp(w[2], -1, 1)) }; } };   // và ngược lại
  };
  /* nền trời, Ngân Hà, sao, mây vẽ bằng card đồ hoạ: mỗi điểm ảnh tính ngược ra đúng chỗ nó nhìn tới trên bầu trời, nên máy yếu vẫn mượt */
  /* ba khung riêng: trời, mây, Mặt Trăng. Safari chép cùng một khung hai lần trong một hình thì lần sau mất gần 20 ms, nên mỗi khung chỉ vẽ và chép đúng một lần */
  const GLS = {};
  function gpu(k = 'sky') {
    if (GLS[k]) return GLS[k].ok ? GLS[k] : null; const c = cvs(4, 4), x = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }), GLX = GLS[k] = { c, x, ok: !!x }; if (!x) return null;
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); GLX.ok = false; }); c.addEventListener('webglcontextrestored', () => { delete GLS[k]; if (k === 'cloud') cloudAt = -1; else Object.entries(shots).forEach(([n, s]) => { if ((n === 'moon') === (k === 'moon')) s.t = null; }); tell(); });
    const prog = (v, f) => { const p = x.createProgram(); [[x.VERTEX_SHADER, v], [x.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = x.createShader(t); x.shaderSource(o, s); x.compileShader(o); if (!x.getShaderParameter(o, x.COMPILE_STATUS)) console.warn(x.getShaderInfoLog(o)); x.attachShader(p, o); }); x.linkProgram(p); if (!x.getProgramParameter(p, x.LINK_STATUS)) { GLX.ok = false; return null; } const u = {}; for (let i = 0; i < x.getProgramParameter(p, x.ACTIVE_UNIFORMS); i++) { const n = x.getActiveUniform(p, i).name; u[n] = x.getUniformLocation(p, n); } return { p, u }; };
    const FULL = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', AIR = 'float air(float s){return 1./(s+.15*pow(degrees(asin(clamp(s,0.,1.)))+3.885,-1.253));}', LOW = 'uniform vec3 Q;float low(float s){return 1.-abs(s)/(1.+sqrt(max(0.,1.-s*s)))/Q.x;}float veil(float p){return Q.y*.66*pow(clamp((p-.55)/.45,0.,1.),2.6);}';   // low: 1 ở chân trời, 0 ở mép trên của khung quen; veil: sát chân trời không khí dày nên sao mờ đi
    const RAY = `precision highp float;uniform vec3 C;uniform vec2 T;vec3 ray(){vec2 p=(gl_FragCoord.xy-C.xy)*C.z;float q=dot(p,p);return vec3(2.*p,1.-q)/(1.+q);}float up(vec3 d){return d.y*T.y+d.z*T.x;}float ahead(vec3 d){return d.z*T.y-d.y*T.x;}`;   // up: sin của độ cao; ahead: phần nằm ngang về phía trước mặt
    if (k === 'sky') GLX.sky = prog(FULL, `${RAY}${AIR}${LOW}uniform sampler2D B,Z;uniform mat3 M,N;uniform vec3 J,c0,c1,c2,c3,c4,g0,g1,g2,A;uniform vec4 S;
      void main(){vec3 d=ray();float s=up(d),p=low(s);vec3 c,j=N*d;vec2 jw=j.xy/max(.05,j.z)/J.xy;vec3 zoomed=texture2D(Z,.5-.5*jw).rgb;jw=abs(jw);float jf=J.z*step(.3,j.z)*(1.-smoothstep(.76,.97,max(jw.x,jw.y)));
      if(s<0.){float v=(1.-p)*Q.z;c=v<.14?mix(g0,g1,max(v,0.)/.14):mix(g1,g2,min(1.,(v-.14)/.86));}
      else{p=p<.3?.3*exp((p-.3)/.3):p;c=p<.5?mix(c0,c1,p*2.):p<.72?mix(c1,c2,(p-.5)/.22):p<.88?mix(c2,c3,(p-.72)/.16):mix(c3,c4,(p-.88)/.12);
      if(S.z>0.){float h=ahead(d),f=h*S.y+d.x*S.x,r=d.x*S.y-h*S.x;vec2 w=2.*vec2(r,s)/max(.02,1.+f);float q=length(vec2(w.x/1.5,(w.y+.02*S.w)/.8))/(.72*S.w);if(q<1.)c=mix(c,q<.4?mix(vec3(1.,.588,.329),vec3(.973,.518,.408),q/.4):mix(vec3(.973,.518,.408),vec3(.902,.431,.471),(q-.4)/.6),S.z*(q<.4?mix(.62,.26,q/.4):.26*(1.-(q-.4)/.6)));}
      float e=veil(p);c=mix(c,c4,e);
      if(A.z>.02){vec3 g=M*d;float b=degrees(asin(clamp(g.z,-1.,1.)));if(abs(b)<31.5&&s>0.){vec3 t=texture2D(B,vec2(.5-atan(g.y,g.x)/6.2831853,.5-b/64.)).rgb;t=mix(t,zoomed,jf);float L=dot(t,vec3(.3,.55,.15)),k=A.x*pow(10.,-.4*A.y*(air(s)-1.));
      t*=mix(.52,.94,smoothstep(.1,.5,L))*mix(vec3(.92,.97,1.1),vec3(1.1,.945,.72),smoothstep(.16,.62,L));c+=t*A.z*pow(clamp((k-.18)/2.4,0.,1.),.7)*smoothstep(.05,.42,k*(L+.04))*(1.-e);}}}
      c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`);
    if (k === 'sky') GLX.star = prog(`attribute vec3 a;attribute vec2 m;uniform mat3 M;uniform vec3 C;uniform vec2 T,D;uniform vec4 E;uniform float t,G;varying vec4 K;varying float B;${AIR}${LOW}
      void main(){vec3 v=M*a;gl_PointSize=1.;gl_Position=vec4(9.,9.,0.,1.);K=vec4(0.);B=0.;float s=v.y*T.y+v.z*T.x;if(s<.002||v.z<-.75)return;float k=1./(C.z*(1.+v.z));
      float w=clamp(E.x-m.x-E.y*(air(s)-1.)+.5,0.,1.)*E.z*(1.-veil(max(0.,low(s))));if(w<=0.)return;float n=m.x-G,r=clamp(2.05-.42*n,.62,2.5)*E.w,h=step(n,3.6);
      gl_Position=vec4((C.xy+k*v.xy)*D-1.,0.,1.);gl_PointSize=mix(r*2.6,r*12.,h);B=h;
      float z=m.y;vec3 c=z<0.?vec3(.72,.81,1.):z<.45?mix(vec3(.8,.87,1.),vec3(1.,.99,.97),z/.45):z<1.?mix(vec3(1.,.99,.97),vec3(1.,.86,.7),(z-.45)/.55):mix(vec3(1.,.86,.7),vec3(1.,.68,.48),clamp((z-1.)/.7,0.,1.));
      K=vec4(c,w*mix(.3+.5*clamp((6.5-n)/3.,0.,1.),1.,h)*(1.-h*.18*(1.+sin(t*1.7+a.x*90.))*.5));}`, `precision mediump float;varying vec4 K;varying float B;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float f=B>.5?smoothstep(.2,.11,d)+.42*pow(1.-d,3.2):smoothstep(1.,.35,d);gl_FragColor=vec4(K.rgb*K.a*f,0.);}`);
    if (k === 'cloud') GLX.cloud = prog(FULL, `${RAY}${LOW}uniform sampler2D F;uniform vec4 N;uniform vec3 c0,c1;
      void main(){vec3 d=ray();float s=up(d);if(s<=0.)discard;float h=ahead(d),q=1./(.35+s/(1.+sqrt(max(0.,1.-s*s))))-.7407;vec2 w=vec2(d.x*N.y+h*N.x,h*N.y-d.x*N.x);w=w/max(1e-5,length(w))*q*168.+vec2(N.z,0.)-.5;vec2 f=fract(w);w=(floor(w)+f*f*(3.-2.*f)+.5)/1024.;
      vec4 t=texture2D(F,w)*(1.-.55*smoothstep(.72,1.,low(s)));float a=t.r,l=min(t.a,1.);float b=a*(1.-l);gl_FragColor=vec4(c1*l+c0*b,l+b);}`);
    /* ảnh kính thiên văn: một tấm phẳng tiếp xúc bầu trời đúng toạ độ, mép mờ dần vào nền trời */
    if (k === 'sky') GLX.deep = prog(`attribute vec2 a;uniform mat3 M;uniform vec3 C;uniform vec2 D,H;varying vec2 U;void main(){vec3 v=normalize(M*vec3(a*H,1.));float k=1./(C.z*(1.+v.z));gl_Position=vec4((C.xy+k*v.xy)*D-1.,0.,1.);U=.5-.5*a;}`,
      `precision mediump float;varying vec2 U;uniform sampler2D I;uniform vec4 K;uniform vec3 B;void main(){vec2 q=U*2.-1.;q*=q;q*=q;float f=(1.-smoothstep(.7,.98,sqrt(sqrt(q.x+q.y))))*K.x;vec3 t=max(texture2D(I,U).rgb-K.y,0.)/(1.-K.y);float l=smoothstep(-.12,.38,dot(t,vec3(.3,.5,.2)));gl_FragColor=vec4((t*K.z+B*l*K.w)*f,f*l);}`);
    /* Mặt Trăng: quả cầu dán ảnh thật của NASA, quay đúng trục và sáng theo hướng Mặt Trời */
    if (k === 'moon') GLX.moon = prog(FULL, `precision highp float;uniform sampler2D I;uniform vec3 C,B,X,E,N,S,K;void main(){vec2 p=(gl_FragCoord.xy-C.xy)/C.z;float r=dot(p,p);vec3 n=vec3(p,-sqrt(max(0.,1.-r)));float y=dot(n,N),l=atan(dot(n,E),dot(n,X)),m=dot(n,S);vec3 t=texture2D(I,vec2(.5+l/6.2831853,.5-asin(clamp(y,-1.,1.))/3.1415927)).rgb;
      m=m>0.?min(1.,2.*m/(m-n.z+.02)):0.;float a=clamp((1.-sqrt(r))*C.z+.5,0.,1.);gl_FragColor=vec4((B*K.z+(t*t*1.35+.08)*m*K.x+t*K.y)*a,a*K.z);}`);   // K.z: ban đêm Mặt Trăng che sao phía sau, ban ngày chỉ cộng thêm ánh sáng vào nền trời
    if (!GLX.ok) return null; const q = x.createBuffer(); x.bindBuffer(x.ARRAY_BUFFER, q); x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), x.STATIC_DRAW); GLX.q = q; return GLX;
  }
  const fitTo = (c, w, h) => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } };
  const m3 = M => new Float32Array([0, 1, 2].flatMap(j => [M[0][j], M[1][j], M[2][j]])), v3 = c => c.map(v => v / 255);
  const texture = (x, src, wrap, w, h, mip) => { const t = x.createTexture(); x.bindTexture(x.TEXTURE_2D, t); x.pixelStorei(x.UNPACK_ALIGNMENT, 1); if (w) x.texImage2D(x.TEXTURE_2D, 0, x.LUMINANCE_ALPHA, w, h, 0, x.LUMINANCE_ALPHA, x.UNSIGNED_BYTE, src); else { x.texImage2D(x.TEXTURE_2D, 0, x.RGB, x.RGB, x.UNSIGNED_BYTE, src.raw || src); if (src.raw) { src.raw.close(); src.raw = null; } }   /* raw: bản đã giải mã sẵn, đưa lên là xong, không bắt trang dừng lại giải mã */ x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_S, wrap); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_WRAP_T, w ? wrap : x.CLAMP_TO_EDGE); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR); if (mip) { x.generateMipmap(x.TEXTURE_2D); x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR_MIPMAP_LINEAR); } return t; };
  const power2 = (img, w, h) => { if (img.naturalWidth === w && img.naturalHeight === h) return img; if (img.raw) { img.raw.close(); img.raw = null; } const c = cvs(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h); return c; };
  /* một lượt tô kín khung với chương trình p, set: gửi các số riêng của nó */
  function cover(G, F, { p, u }, o, set) {
    const { x } = G; x.useProgram(p); x.uniform3f(u.C, F.cx, F.H - F.cy, 1 / (2 * F.s)); x.uniform2f(u.T, F.sp, F.cp); x.uniform3f(u.Q, F.th, o.veil || 0, o.deep || 1); set(x, u); x.bindBuffer(x.ARRAY_BUFFER, G.q); const a = x.getAttribLocation(p, 'a'); x.enableVertexAttribArray(a); x.vertexAttribPointer(a, 2, x.FLOAT, false, 0, 0); x.drawArrays(x.TRIANGLES, 0, 3); x.disableVertexAttribArray(a);
  }
  function heavens(F, V, o) {   // V: ma trận từ xích đạo năm 2000 sang (phải, lên, trước mặt) của khung
    const G = gpu(); if (!G) return null; const { c, x } = G; fitTo(c, F.W, F.H); x.viewport(0, 0, F.W, F.H); x.disable(x.BLEND); x.activeTexture(x.TEXTURE0);
    if (mw && !G.tex) G.tex = texture(x, power2(mw, Math.min(4096, x.getParameter(x.MAX_TEXTURE_SIZE)), 1024), x.REPEAT);
    const z = shots.core, zi = z && z.img; if (zi && !z.t) { const k = Math.min(zi.naturalWidth, x.getParameter(x.MAX_TEXTURE_SIZE)); z.t = texture(x, power2(zi, k, k / 2), x.CLAMP_TO_EDGE, 0, 0, true); z.at = o.now; }
    const zw = z && z.t && G.tex ? soft(1.5, 2.4, F.z) * soft(0, 500, o.now - z.at) : 0; if (z && z.t && o.now - z.at < 500 && F.z > 1.5) o.busy = true; x.activeTexture(x.TEXTURE1); x.bindTexture(x.TEXTURE_2D, zw ? z.t : G.tex || null); x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, G.tex || null);
    cover(G, F, G.sky, o, (x, u) => { ['c0', 'c1', 'c2', 'c3', 'c4'].forEach((k, i) => x.uniform3fv(u[k], v3(o.sky[i]))); ['g0', 'g1', 'g2'].forEach((k, i) => x.uniform3fv(u[k], v3(o.ground[i]))); x.uniform4f(u.S, Math.sin(o.sun - F.look), Math.cos(o.sun - F.look), o.warm, F.H / F.s0); x.uniform3f(u.A, o.rise, .18 + o.dust, G.tex ? o.band : 0); x.uniformMatrix3fv(u.M, false, m3(mm(GALPIC, flip(V)))); x.uniform1i(u.B, 0); x.uniform1i(u.Z, 1); const a = CORE.ra, d = CORE.dec; x.uniform3f(u.J, CORE.w / 2 * rad, CORE.h / 2 * rad, zw); x.uniformMatrix3fv(u.N, false, m3(mm([[-S_(a), C_(a), 0], [-S_(d) * C_(a), -S_(d) * S_(a), C_(d)], vec(a, d)], flip(V)))); });
    x.enable(x.BLEND); x.blendFuncSeparate(x.ONE, x.ONE, x.ZERO, x.ONE);
    if (cat && o.eye > 0) {
      const { p, u } = G.star, S = F.z > 2 && cat2 || cat, key = S === cat ? 'sb' : 'sb2'; x.useProgram(p); if (!G[key]) { G[key] = x.createBuffer(); x.bindBuffer(x.ARRAY_BUFFER, G[key]); x.bufferData(x.ARRAY_BUFFER, S, x.STATIC_DRAW); } else x.bindBuffer(x.ARRAY_BUFFER, G[key]);
      const a = x.getAttribLocation(p, 'a'), m = x.getAttribLocation(p, 'm'); x.enableVertexAttribArray(a); x.enableVertexAttribArray(m); x.vertexAttribPointer(a, 3, x.FLOAT, false, 20, 0); x.vertexAttribPointer(m, 2, x.FLOAT, false, 20, 12);
      x.uniformMatrix3fv(u.M, false, m3(V)); x.uniform3f(u.C, F.cx, F.H - F.cy, 1 / (2 * F.s)); x.uniform2f(u.T, F.sp, F.cp); x.uniform3f(u.Q, F.th, o.veil, 1); x.uniform2f(u.D, 2 / F.W, 2 / F.H); x.uniform4f(u.E, o.eye + o.gain, .18 + o.dust, o.clear, o.size); x.uniform1f(u.t, o.t); x.uniform1f(u.G, o.gain * .5); x.drawArrays(x.POINTS, 0, S.length / 5); x.disableVertexAttribArray(a); x.disableVertexAttribArray(m);
    }
    if (o.shots && o.shots.length) {
      const { p, u } = G.deep; x.useProgram(p); x.blendFuncSeparate(x.ONE, x.ONE_MINUS_SRC_ALPHA, x.ZERO, x.ONE); if (!G.sq) { G.sq = x.createBuffer(); x.bindBuffer(x.ARRAY_BUFFER, G.sq); x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), x.STATIC_DRAW); } else x.bindBuffer(x.ARRAY_BUFFER, G.sq);
      const a = x.getAttribLocation(p, 'a'); x.enableVertexAttribArray(a); x.vertexAttribPointer(a, 2, x.FLOAT, false, 0, 0); x.uniform3f(u.C, F.cx, F.H - F.cy, 1 / (2 * F.s)); x.uniform2f(u.D, 2 / F.W, 2 / F.H);
      o.shots.forEach(({ d, a, s, base }) => { if (!s.t) { const i = s.img; s.t = texture(x, power2(i, i.naturalWidth, i.naturalHeight), x.CLAMP_TO_EDGE, 0, 0, true); } x.bindTexture(x.TEXTURE_2D, s.t); x.uniformMatrix3fv(u.M, false, m3(flip([d.e, d.n, d.v].map(v => mul(V, v))))); x.uniform2f(u.H, d.w / 2 * rad, d.h / 2 * rad); x.uniform4f(u.K, a, d.mw ? .01 : .05, d.k === 'pleiades' ? .7 : .92, d.mw ? .5 : 1); x.uniform3fv(u.B, v3(base)); x.drawArrays(x.TRIANGLE_STRIP, 0, 4); }); x.disableVertexAttribArray(a);
    }
    return c;
  }
  function moonGL(F, X, Y, r, axes, base, lit, dim, solid) {   // axes: các trục đã quay sang (phải, lên, trước mặt) ngay tại chỗ Mặt Trăng trên khung
    const G = gpu('moon'), s = shot('moon', 'moon'); if (!G || !s.img) return null; fitTo(G.c, F.W, F.H); const { x } = G, { p, u } = G.moon; if (!s.t) s.t = texture(x, power2(s.img, 1024, 512), x.CLAMP_TO_EDGE, 0, 0, true); const x0 = Math.max(0, Math.floor(X - r - 2)), y0 = Math.max(0, Math.floor(Y - r - 2)), w = Math.min(F.W, Math.ceil(X + r + 2)) - x0, h = Math.min(F.H, Math.ceil(Y + r + 2)) - y0; if (w < 1 || h < 1) return null;
    x.viewport(0, 0, F.W, F.H); x.enable(x.SCISSOR_TEST); x.scissor(x0, F.H - y0 - h, w, h); x.clearColor(0, 0, 0, 0); x.clear(x.COLOR_BUFFER_BIT); x.disable(x.BLEND); x.activeTexture(x.TEXTURE0); x.bindTexture(x.TEXTURE_2D, s.t); x.useProgram(p); x.uniform3f(u.C, X, F.H - Y, r); ['X', 'E', 'N', 'S'].forEach((k, i) => x.uniform3fv(u[k], axes[i])); x.uniform3fv(u.B, v3(base)); x.uniform3f(u.K, lit, dim, solid);
    x.bindBuffer(x.ARRAY_BUFFER, G.q); const a = x.getAttribLocation(p, 'a'); x.enableVertexAttribArray(a); x.vertexAttribPointer(a, 2, x.FLOAT, false, 0, 0); x.drawArrays(x.TRIANGLES, 0, 3); x.disableVertexAttribArray(a); x.disable(x.SCISSOR_TEST); return [G.c, x0, y0, w, h, x0, y0, w, h];
  }
  function clouds(F, pct, t, body, lit) {
    const G = gpu('cloud'); if (!G) return null; const { c, x } = G; fitTo(c, F.W, F.H); x.activeTexture(x.TEXTURE0); const moi = density(pct); if (!puff) return null; if (moi || !G.puff) { if (G.puff) x.deleteTexture(G.puff); G.puff = texture(x, puff, x.REPEAT, TN, TN); } else x.bindTexture(x.TEXTURE_2D, G.puff);
    x.viewport(0, 0, F.W, F.H); x.clearColor(0, 0, 0, 0); x.clear(x.COLOR_BUFFER_BIT); x.disable(x.BLEND); cover(G, F, G.cloud, {}, (x, u) => { x.uniform4f(u.N, Math.sin(F.look), Math.cos(F.look), (t * 1.6) % TN, 0); x.uniform3fv(u.c0, v3(body)); x.uniform3fv(u.c1, v3(lit)); }); return c;
  }
  const INK = [[190, 208, 255], [255, 252, 246], [255, 226, 178], [255, 190, 150]];
  const glow = []; const halo = k => glow[k] || (glow[k] = (() => { const s = cvs(64, 64), x = s.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, rgb(INK[k], .9)); q.addColorStop(.12, rgb(INK[k], .42)); q.addColorStop(.38, rgb(INK[k], .09)); q.addColorStop(1, rgb(INK[k], 0)); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return s; })());

  g.drawSky = function (c, W, H, o) { // o: {lat,lng,date,cloud (0..100), sqm, aod, look (hướng nhìn, radian từ Bắc), alt, zoom, up (xem skyFrame), t (giây), dirs (8 tên hướng), names (tên phần Ngân Hà, hành tinh), px (điểm ảnh mỗi px chữ), land (khung cảnh từ sky-land.js; 'wait' là đang tải, null là không có), calm}
    const sun = sunPos(o.date, o.lat, o.lng), moon = moonPos(o.date, o.lat, o.lng), L = moonLit(o.date), sh = sun.alt / rad, mh = moon.alt / rad, look = o.look == null ? PI : o.look, F = g.skyFrame(W, H, { up: o.up, zoom: o.zoom, alt: o.alt, look }), { P, s, z, u } = F, t = o.t || 0, cov = o.cloud / 100, px = o.px || 1;
    const night = 1 - soft(-12, 3, sh), grey = k => { const l = k[0] * .3 + k[1] * .55 + k[2] * .15; return mix(k, [l * .98, l, l * 1.04], cov * .5); }; let [top, mid, bot, cb, cl] = pal(sh);
    const D = skyDark(o.sqm || 21.8, o.aod || .1, mh, L.frac), city = clamp((21.6 - (o.sqm || 21.8)) / 3.9, 0, 1) * soft(-5, -15, sh), ml = Math.pow(L.frac, 2) * soft(-2, 30, mh) * night;
    if (ml > .01) { top = mix(top, [20, 30, 58], .7 * ml); mid = mix(mid, [36, 50, 84], .7 * ml); bot = mix(bot, [78, 92, 122], .5 * ml); cb = mix(cb, [66, 74, 98], .5 * ml); cl = mix(cl, [150, 160, 184], .6 * ml); }   // trăng sáng làm cả bầu trời xanh lên
    if (city > 0) { top = mix(top, [31, 31, 39], .8 * city); mid = mix(mid, [58, 52, 55], .85 * city); bot = mix(bot, [128, 103, 84], .8 * city); cb = mix(cb, [82, 72, 68], .8 * city); cl = mix(cl, [122, 104, 92], .7 * city); }   // đèn thành phố hắt lên nền trời và mây
    top = grey(top); mid = grey(mid); bot = grey(bot);
    const eye = Math.min(D.eye, .3 + (-4 - sh) * .46), clear = 1 - o.cloud / 120, full = Math.pow(clamp((-sh - 6) / 12, 0, 1), 2.6), size = u * (F.tall ? 1.8 : 1) * Math.pow(z, z < 1 ? .5 : .16), dim = eye > -3 ? clamp(eye / 2, 0, 1) : 0, tags = [];   // sao vốn vẽ to hơn thật cho dễ thấy, nên khi phóng thì lớn chậm hơn cảnh
    const low = h => { const a = Math.abs(Math.sin(h)); return 1 - a / (1 + Math.sqrt(1 - a * a)) / F.th; }, veil = h => dim * .66 * Math.pow(clamp((low(h) - .55) / .45, 0, 1), 2.6), inside = (x, y, m) => x > -m && x < W + m && y > -m && y < H + m;
    const haze = mix(bot, mid, .35), near = mix([20, 27, 34], [2, 3, 6], night), warm = soft(-13, -3, sh) * (1 - soft(6, 16, sh)) * (1 - cov * .55), Q = eye > -3 ? sky(o.date, o.lat, o.lng) : null; if (Q) load();
    const tone = h => { const p = clamp(low(h), 0, 1); return mix(p < .5 ? mix(top, mid, p * 2) : mix(mid, bot, Math.pow(p * 2 - 1, 1.4)), bot, veil(h)); }, now = performance.now(), gain = z > 1 ? Math.min(4.5, 4 * Math.log10(z)) : 0;   // phóng to như nhìn qua ống nhòm, kính thiên văn: thấy thêm sao mờ
    const seen = full * clear * lerp(.4, 1, soft(18, 21.3, D.now)), list = []; let lens = null; if (Q && z > 1.4 && full > .05) { dive(); g.DEEP.forEach(d => { const v = mul(Q, d.v), h = Math.asin(v[2]); if (h < .5 * rad) return; const [x, y, f] = P(v), k = 2 * s / (1 + f) * rad, w = d.w * k, t = d.h * k; if (f < 0 || !inside(x, y, Math.max(w, t) / 2)) return; const m = Math.min(1, Math.pow(10, -.4 * (.18 + D.dust) * (airmass(h / rad) - 1)) * 1.6), a = seen * m * soft(.05, .15, t / Math.min(W, H)), o = { d, a: 0, base: tone(h), x, y, w, t, h, m }; list.push(o); if (a > .02) { const q = shot(d.k, d.src); if (q.img) { q.at = q.at || now; o.a = a * soft(0, 500, now - q.at); if (now - q.at < 500) o.busy = true; o.s = q; if (o.a > .5 * seen && Math.abs(x - W / 2) < w / 2 && Math.abs(y - H / 2) < t / 2) lens = d.k; } } }); }
    const sent = { now };
    const back = heavens(F, Q ? mm(F.V, Q) : F.V, Object.assign(sent, { gain, shots: list.filter(o => o.a > 0), sky: [top, mid, mix(mid, bot, .28), mix(mid, bot, .66), bot], ground: [o.land && o.land !== 'wait' ? bot : haze, mix(haze, near, .1), mix(haze, near, .8)], sun: sun.az, warm: warm > .01 ? warm : 0, veil: dim, deep: 2 * F.th * F.s0 / (H - F.hz0), eye: Q ? eye : -1, clear, dust: D.dust, rise: D.rise, band: Q ? 1.05 * full * clear : 0, size, t }));
    c.globalAlpha = 1; if (back) c.drawImage(back, 0, 0); else { const f = c.createLinearGradient(0, F.cy - F.hz0 * z, 0, F.cy); f.addColorStop(0, rgb(top)); f.addColorStop(.5, rgb(mid)); f.addColorStop(1, rgb(bot)); c.fillStyle = f; c.fillRect(0, 0, W, H); c.fillStyle = rgb(near); c.fillRect(0, F.cy, W, H); }
    if (Q) {
      c.save(); c.globalCompositeOperation = 'lighter'; planets(o.date).forEach(p => { const v = mul(Q, p.v), h = Math.asin(v[2]); if (v[2] < .01) return; const a = clamp(eye - p.mag - (.18 + D.dust) * (airmass(h / rad) - 1) + .5, 0, 1) * clear * (1 - veil(h)), [x, y, f] = P(v); if (a <= 0 || f < -.7 || !inside(x, y, 0)) return; const R = clamp(2.5 - .42 * p.mag, 1.6, 4.2) * size; c.globalAlpha = a; c.drawImage(halo(p.c), x - R * 5, y - R * 5, R * 10, R * 10); c.fillStyle = rgb(INK[p.c]); c.beginPath(); c.arc(x, y, R * .72, 0, TAU); c.fill(); tags.push([p.k, x, y, a, R, h]); }); c.restore();
      if (o.names) g.PARTS.forEach(([k, l, b, w]) => { const v = mul(mm(Q, flip(GAL)), vec(l, b - 13 / Math.max(1, z))), h = Math.asin(v[2]), a = clamp((D.rise * Math.pow(10, -.4 * (.18 + D.dust) * (airmass(h / rad) - 1)) * w - .16) / .3, 0, 1) * full * clear * (1 - soft(3, 5, z)), [x, y, f] = P(v); if (h > 6 * rad && a > .12 && f > -.3 && inside(x, y, 0)) tags.push([k, x, y, a, 0, h]); });
    }
    /* Mặt Trời, Mặt Trăng vẽ to hơn thật cho dễ thấy, phóng sâu thì về đúng cỡ thật */
    const disc = (f, real) => Math.max(H * f * Math.pow(z, z < 1 ? .5 : .25), 2 * s / 2 * real);
    const sp = P(sun.v); if (sh > -4 && sp[2] > -.8) { const [x, y] = sp, r = disc(.021, .00465), k = soft(-4, 1, sh) * (1 - cov * .6), hi = soft(0, 16, sh), core = mix([255, 206, 140], [255, 252, 242], hi), gl = mix([255, 170, 96], [255, 244, 220], hi); if (inside(x, y, r * 13)) { [[13, .34], [4.6, .5]].forEach(([m, a]) => { const q = c.createRadialGradient(x, y, 0, x, y, r * m); q.addColorStop(0, rgb(gl, a * k)); q.addColorStop(.35, rgb(gl, a * k * .38)); q.addColorStop(1, rgb(gl, 0)); c.fillStyle = q; c.fillRect(x - r * m, y - r * m, r * m * 2, r * m * 2); }); c.globalAlpha = k; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = rgb(core); c.fill(); c.globalAlpha = 1; } }
    // Mặt Trăng: phần sáng theo pha, quay về phía Mặt Trời
    const mp = P(moon.v), mr = disc(.027, .00452); if (mh > -4 && mp[2] > -.8 && inside(mp[0], mp[1], mr * 7)) { const [x, y] = mp, r = mr, dz = sun.az - moon.az, q = Math.atan2(Math.cos(sun.alt) * Math.sin(dz), Math.sin(sun.alt) * Math.cos(moon.alt) - Math.cos(sun.alt) * Math.sin(moon.alt) * Math.cos(dz)), k = 1 - 2 * L.frac, vis = lerp(.62, 1, night) * (1 - cov * .62);
      const e = [Math.cos(moon.az), -Math.sin(moon.az), 0], n = [-Math.sin(moon.alt) * Math.sin(moon.az), -Math.sin(moon.alt) * Math.cos(moon.az), Math.cos(moon.alt)], toward = P(moon.v.map((z, i) => z + .02 * (Math.sin(q) * e[i] + Math.cos(q) * n[i])).map((z, i, A) => z / Math.hypot(...A)));   // hướng phần sáng, đã qua phép chiếu
      const u3 = mul(F.V, moon.v), turn = v => { const [a, b, f] = u3, q = (v[0] * a + v[1] * b) / (1 + f) ; return [v[0] - a * (q + v[2]), v[1] - b * (q + v[2]), v[0] * a + v[1] * b + v[2] * f]; }, ball = moonGL(F, x, y, r, moonAxes(o.date, o.lat, o.lng).map(v => turn(mul(F.V, v))), mix(tone(Math.max(0, moon.alt)), [206, 218, 255], .29 * L.frac * night * vis), vis, .012 * night * (1 - L.frac), clamp((-8 - sh) / 6, 0, 1));   // phần khuất cùng màu với quầng sáng quanh trăng. turn: quay hướng Mặt Trăng về giữa khung theo đường ngắn nhất, đúng như phép chiếu nổi làm với một mảnh trời nhỏ
      c.save(); c.translate(x, y); if (night > 0) { const R = r * 7, gl = c.createRadialGradient(0, 0, r * .8, 0, 0, R); gl.addColorStop(0, `rgba(206,218,255,${.3 * L.frac * night * vis})`); gl.addColorStop(1, 'rgba(206,218,255,0)'); c.fillStyle = gl; c.fillRect(-R, -R, R * 2, R * 2); if (!ball) { c.globalAlpha = night * vis * clamp((-8 - sh) / 6, 0, 1); c.beginPath(); c.arc(0, 0, r, 0, TAU); const p = clamp(low(moon.alt), 0, 1); c.fillStyle = rgb(mix(p < .5 ? mix(top, mid, p * 2) : mix(mid, bot, Math.pow(p * 2 - 1, 1.4)), [150, 165, 205], .06 * night * (1 - city))); c.fill(); } }   // phần khuất cùng màu trời, chỉ nhỉnh hơn chút
      if (ball) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(...ball); c.restore(); } else { c.globalAlpha = vis; c.beginPath(); c.rotate(Math.atan2(toward[1] - y, toward[0] - x)); c.arc(0, 0, r, -PI / 2, PI / 2, false); c.ellipse(0, 0, Math.max(.01, Math.abs(k)) * r, r, 0, PI / 2, -PI / 2, k > 0); c.closePath(); c.fillStyle = '#f1f0ea'; c.fill(); c.clip(); [[.28, -.34, .3], [.02, -.1, .22], [.46, .1, .24], [.12, .34, .2], [-.36, -.3, .26], [-.42, .2, .2]].forEach(([a, b, d]) => { const m = c.createRadialGradient(a * r, b * r, 0, a * r, b * r, d * r * 1.25); m.addColorStop(0, 'rgba(120,126,146,.42)'); m.addColorStop(1, 'rgba(120,126,146,0)'); c.fillStyle = m; c.fillRect(-r, -r, r * 2, r * 2); }); c.restore(); } }
    if (o.cloud > 0) { const m = clouds(F, Math.round(o.cloud), t, cb, cl); if (m) { const hien = o.calm ? 1 : soft(0, 500, performance.now() - cloudIn); if (hien < 1) sent.busy = true; c.globalAlpha = hien * lerp(1, .12, soft(2.5, 8, z)); c.drawImage(m, 0, 0); c.globalAlpha = 1; } }   // phóng sâu thì mây nhạt đi, không thì một mảng mây che kín khung
    // mặt đất: cảnh thật thì tô theo nắng, trăng, đèn và độ đục của không khí lúc đó. Không tải được địa hình thì dùng dáng núi minh hoạ
    const lit2 = (k, a) => k.map(v => (v / 255) ** 2 * a), dayl = soft(-9, 8, sh), sink = soft(14, 1, sh), beam = soft(-2.5, 9, sh) * (1 - .82 * cov), lamp = clamp((21.6 - (o.sqm || 21.8)) / 3.9, 0, 1) * night, land = o.land === null && g.landSketch ? g.landSketch() : o.land;
    const img = land && land !== 'wait' && g.drawLand && g.drawLand(land, { F, W, H, t, calm: o.calm, sun: sun.v, moon: moon.v, light: {
      cs: lit2(mix([255, 238, 214], [255, 158, 84], sink), 1.75 * beam), cm: lit2([150, 176, 232], .36 * ml * (1 - .7 * cov)), ca: lit2(mix(mix(mid, [212, 220, 232], .35 * dayl), bot, .3), lerp(.5, .8, dayl) * (1 - .15 * cov)).map((v, i) => v + night * ([.042, .05, .064][i] + lamp * [.05, .038, .026][i])),
      hz: mix(haze, bot, .55), mi: mid, wm: [150, 84, 40].map(v => v * warm * .8), haze: (.012 + Math.max(.02, (o.aod || .1)) / 1.7) / 1000 * (F.tall ? .9 : 1), lamps: soft(-1, -9, sh) } });
    if (img) c.drawImage(img, 0, 0);
    // chữ: tên phần Ngân Hà, hành tinh, và hướng ở chân trời
    c.textAlign = 'center'; c.textBaseline = 'middle'; const say = (w, x, y, a, z, q = 12) => { c.font = `${z || 400} ${q * px}px "TikTok Sans",sans-serif`; c.fillStyle = `rgba(255,255,255,${a})`; c.shadowColor = `rgba(4,6,12,${.7 * a})`; c.shadowBlur = 5 * px; const m = c.measureText(w).width / 2 + 8 * px; c.fillText(w, clamp(x, m, W - m), y); c.shadowBlur = 0; };
    const taken = [], label = (w, x, y, a, q) => { c.font = `400 ${(q || 12) * px}px "TikTok Sans",sans-serif`; const m = c.measureText(w).width / 2 + 6 * px, b = [x - m, y - 10 * px, x + m, y + 10 * px]; if (y > H - 8 * px || y < 8 * px || taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])) return; taken.push(b); say(w, x, y, a, 400, q); };   // tên nào đè lên tên đã ghi thì bỏ
    if (o.names && Q && z > 1.6) { const a = soft(1.6, 2.4, z) * seen;
      list.forEach(({ d, x, y, w, t, h, m, a: q }) => { if (!o.names[d.k] || a * m < .15 || h < 4 * rad) return; const R = Math.max(6 * px, Math.min(w, t) / 2), open = q > .4 * seen; if (!open) { c.strokeStyle = `rgba(255,255,255,${.5 * a * m})`; c.lineWidth = px; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); } label(o.names[d.k], x, open ? Math.min(y + t * .46, H - 72 * px) + 14 * px : d.k === 'trifid' || d.k === 'eagle' ? y - R - 11 * px : y + R + 13 * px, .86 * a * m); });   // Trifid, Đại Bàng nằm ngay trên Lagoon, Omega nên ghi tên phía trên
      g.STARS.forEach(d => { const v = mul(Q, d.v), [x, y, f] = P(v), h = Math.asin(v[2]); if (!o.names[d.k] || f < 0 || h < 4 * rad || !inside(x, y, 0)) return; label(o.names[d.k], x, y + 15 * px, .62 * a * clamp(eye / 2, 0, 1), 11); }); }
    if (o.names) tags.forEach(([k, x, y, a, R, h]) => { if (o.names[k] && h > .07 * F.hz0 / F.s0 / Math.max(1, z)) say(o.names[k], x, Math.max(12 * px, R ? y + R * 2 + 9 * px : y), (R ? .72 : .82) * a); });
    if (o.dirs) { const d = -20 * px / s, q = Math.cos(d); o.dirs.forEach((w, i) => { const a = i * PI / 4, [x, y, f] = P([Math.sin(a) * q, Math.cos(a) * q, Math.sin(d)]); if (f > -.3 && inside(x, y, 20)) say(w, x, y, i % 2 ? lerp(.7, .82, F.wide) : lerp(.92, 1, F.wide), i % 2 ? 400 : F.wide > .5 ? 600 : 500, i % 2 ? 12 : 12 + Math.round(2 * F.wide)); }); }
    return { sun, moon, L, D, F, lens, core: D.rise * full * clear * Math.pow(10, -.4 * (.18 + D.dust) * (airmass(galPos(o.date, o.lat, o.lng, 0, -2).alt / rad) - 1)), moving: !!(img && land.moving) || !!sent.busy || list.some(o => o.busy) };
  };
})(typeof window !== 'undefined' ? window : globalThis);
