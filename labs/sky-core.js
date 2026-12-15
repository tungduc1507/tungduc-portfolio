/* Trời săn ảnh — thiên văn cơ bản (công thức công khai, độ chính xác cỡ vài phút) + vẽ bầu trời */
(function (g) {
  const PI = Math.PI, rad = PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, E = rad * 23.4397, TAU = PI * 2;
  const toDays = d => d.valueOf() / dayMs - .5 + J1970 - J2000;
  const ra = (l, b) => Math.atan2(Math.sin(l) * Math.cos(E) - Math.tan(b) * Math.sin(E), Math.cos(l));
  const dec = (l, b) => Math.asin(Math.sin(b) * Math.cos(E) + Math.cos(b) * Math.sin(E) * Math.sin(l));
  const az = (H, phi, d) => Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(d) * Math.cos(phi));
  const alt = (H, phi, d) => Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H));
  const sid = (d, lw) => rad * (280.16 + 360.9856235 * d) - lw;
  const refr = h => { if (h < 0) h = 0; return .0002967 / Math.tan(h + .00312536 / (h + .08901179)); };
  function sunC(d) { const M = rad * (357.5291 + .98560028 * d), C = rad * (1.9148 * Math.sin(M) + .02 * Math.sin(2 * M) + .0003 * Math.sin(3 * M)), L = M + C + rad * 102.9372 + PI; return { dec: dec(L, 0), ra: ra(L, 0) }; }
  function moonC(d) { const L = rad * (218.316 + 13.176396 * d), M = rad * (134.963 + 13.064993 * d), F = rad * (93.272 + 13.22935 * d), l = L + rad * 6.289 * Math.sin(M), b = rad * 5.128 * Math.sin(F); return { ra: ra(l, b), dec: dec(l, b), dist: 385001 - 20905 * Math.cos(M) }; }
  g.sunPos = (date, lat, lng) => { const lw = rad * -lng, phi = rad * lat, d = toDays(date), c = sunC(d), H = sid(d, lw) - c.ra; return { az: az(H, phi, c.dec), alt: alt(H, phi, c.dec) }; };
  g.moonPos = (date, lat, lng) => { const lw = rad * -lng, phi = rad * lat, d = toDays(date), c = moonC(d), H = sid(d, lw) - c.ra; let h = alt(H, phi, c.dec); h += refr(h); return { az: az(H, phi, c.dec), alt: h }; };
  g.moonLit = date => { const d = toDays(date), s = sunC(d), m = moonC(d), sd = 149598000, phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra)), inc = Math.atan2(sd * Math.sin(phi), m.dist - sd * Math.cos(phi)), ang = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra), Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra)); return { frac: (1 + Math.cos(inc)) / 2, phase: .5 + .5 * inc * (ang < 0 ? -1 : 1) / PI, angle: ang }; };
  g.phaseName = p => p < .03 || p > .97 ? 'Trăng non' : p < .22 ? 'Trăng lưỡi liềm đầu tháng' : p < .28 ? 'Trăng bán nguyệt đầu tháng' : p < .47 ? 'Trăng khuyết đầu tháng' : p < .53 ? 'Trăng tròn' : p < .72 ? 'Trăng khuyết cuối tháng' : p < .78 ? 'Trăng bán nguyệt cuối tháng' : 'Trăng lưỡi liềm cuối tháng';

  /* ---- sự kiện trong ngày địa phương (tz giờ) ---- */
  g.dayEvents = function (y, m, d, lat, lng, tz) {
    const t0 = Date.UTC(y, m, d) - tz * 3600e3, step = 4 * 60e3, N = 24 * 15 + 1, S = [], M = [];
    for (let i = 0; i < N; i++) { const t = new Date(t0 + i * step); S.push(sunPos(t, lat, lng).alt / rad); M.push(moonPos(t, lat, lng).alt / rad); }
    const cross = (A, lvl, dir) => { const r = []; for (let i = 1; i < N; i++) { const a = A[i - 1] - lvl, b = A[i] - lvl; if ((dir > 0 && a < 0 && b >= 0) || (dir < 0 && a >= 0 && b < 0)) r.push((i - 1 + (-a) / (b - a)) * 4); } return r; };  // phút từ 0h
    const first = a => a.length ? a[0] : null;
    const ev = { S, M, sunrise: first(cross(S, -.833, 1)), sunset: first(cross(S, -.833, -1)), moonrise: first(cross(M, .133, 1)), moonset: first(cross(M, .133, -1)),
      goldAM: [first(cross(S, -4, 1)), first(cross(S, 6, 1))], goldPM: [first(cross(S, 6, -1)), first(cross(S, -4, -1))],
      blueAM: [first(cross(S, -8, 1)), first(cross(S, -4, 1))], bluePM: [first(cross(S, -4, -1)), first(cross(S, -8, -1))],
      astroEnd: first(cross(S, -18, 1)), astroStart: first(cross(S, -18, -1)) };
    const noon = new Date(t0 + 12 * 3600e3), L = moonLit(new Date(t0 + 21 * 3600e3)); ev.illum = L.frac; ev.phase = L.phase;
    // phút không trăng trong đêm thiên văn (trước bình minh thiên văn + sau hoàng hôn thiên văn)
    let free = 0, total = 0; for (let i = 0; i < N; i++) if (S[i] < -18) { total++; if (M[i] < 0) free++; }
    ev.nightMin = total * 4; ev.moonFreeMin = free * 4; return ev;
  };
  g.hm = m => m == null ? '—' : String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');

  /* ---- vẽ bầu trời (hướng nhìn: Đông → Nam → Tây) ---- */
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], t)));
  const SKY = [[-20, [3, 5, 14], [6, 10, 28]], [-12, [6, 12, 36], [20, 34, 84]], [-6, [24, 42, 104], [112, 98, 150]], [-1, [74, 90, 160], [255, 142, 92]], [4, [96, 150, 220], [255, 196, 130]], [14, [70, 140, 232], [170, 214, 255]], [90, [52, 122, 226], [150, 204, 252]]];
  function skyCols(h) { for (let i = 1; i < SKY.length; i++) if (h <= SKY[i][0]) { const a = SKY[i - 1], b = SKY[i], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; } const l = SKY[SKY.length - 1]; return [l[1], l[2]]; }
  const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const STARS = (() => { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; return Array.from({ length: 220 }, () => ({ x: r(), y: r() ** 1.3 * .78, z: r(), tw: r() * 6 })); })();
  g.drawSky = function (c, W, H, o) { // o: {lat,lng,date,cloud (0..100), t (anim time), fovMid}
    const sun = sunPos(o.date, o.lat, o.lng), moon = moonPos(o.date, o.lat, o.lng), L = moonLit(o.date), sh = sun.alt / rad, hz = H * .78;
    const [top, bot] = skyCols(sh); const gr = c.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const X = a => { let d = a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return W * (.5 + d / (PI * 1.34)); }, Y = a => hz - clamp(a, -.2, PI / 2) * (hz * .96 / (PI / 2));
    // sao + dải Ngân Hà
    const dark = clamp((-sh - 6) / 12, 0, 1) * (1 - o.cloud / 120) * (1 - .6 * L.frac * clamp(moon.alt / rad / 30, 0, 1));
    if (dark > 0) { c.save(); c.globalAlpha = dark; c.translate(W * .56, hz * .44); c.rotate(-.55); const mw = c.createLinearGradient(0, -H * .1, 0, H * .1); mw.addColorStop(0, 'rgba(180,190,255,0)'); mw.addColorStop(.5, 'rgba(210,215,255,.30)'); mw.addColorStop(1, 'rgba(180,190,255,0)'); c.fillStyle = mw; c.fillRect(-W, -H * .1, W * 2, H * .2); c.restore();
      STARS.forEach(s => { const tw = .6 + .4 * Math.sin((o.t || 0) * 2 + s.tw); c.globalAlpha = dark * (.3 + .7 * s.z) * tw; c.fillStyle = '#fff'; c.fillRect(s.x * W, s.y * hz, s.z > .85 ? 2 : 1.2, s.z > .85 ? 2 : 1.2); }); c.globalAlpha = 1; }
    // mặt trời
    if (sun.alt > -.25) { const x = X(sun.az), y = Y(sun.alt), r = Math.max(10, H * .035), glow = c.createRadialGradient(x, y, 0, x, y, r * 9); glow.addColorStop(0, `rgba(255,${sh < 8 ? 190 : 235},${sh < 8 ? 120 : 190},.75)`); glow.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = glow; c.fillRect(x - r * 9, y - r * 9, r * 18, r * 18); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#fff6dc'; c.fill(); }
    // mặt trăng (phần sáng theo pha)
    if (moon.alt > -.2) { const x = X(moon.az), y = Y(moon.alt), r = Math.max(9, H * .034); c.save(); c.translate(x, y); c.globalAlpha = clamp(1 - (sh + 4) / 30, .25, 1) * (1 - o.cloud / 150); const gl = c.createRadialGradient(0, 0, r * .6, 0, 0, r * 4); gl.addColorStop(0, `rgba(220,230,255,${.25 * L.frac})`); gl.addColorStop(1, 'rgba(220,230,255,0)'); c.fillStyle = gl; c.fillRect(-r * 4, -r * 4, r * 8, r * 8);
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#1a1f2e'; c.fill(); const k = 1 - 2 * L.frac, waxing = L.phase < .5; c.scale(waxing ? 1 : -1, 1); c.fillStyle = '#eef0ff'; c.beginPath(); c.arc(0, 0, r, -PI / 2, PI / 2, false); c.ellipse(0, 0, Math.max(.01, Math.abs(k)) * r, r, 0, PI / 2, -PI / 2, k > 0); c.fill(); c.restore(); }
    // mây
    if (o.cloud > 0) { c.save(); c.globalAlpha = o.cloud / 100 * .55; const cl = sh > 0 ? 'rgba(255,255,255,.9)' : sh > -8 ? 'rgba(180,150,160,.9)' : 'rgba(40,46,70,.9)'; c.fillStyle = cl; for (let i = 0; i < 9; i++) { const x = ((i * 0.13 + (o.t || 0) * .004) % 1.3 - .15) * W, y = hz * (.15 + (i * 37 % 10) / 14); c.beginPath(); c.ellipse(x, y, W * .12, H * .035, 0, 0, TAU); c.ellipse(x + W * .06, y - H * .01, W * .08, H * .03, 0, 0, TAU); c.fill(); } c.restore(); }
    // núi + người chụp ảnh
    const night = clamp((-sh + 2) / 14, 0, 1), mt = mix([66, 78, 96], [5, 7, 12], night), mt2 = mix([36, 44, 60], [3, 4, 8], night);
    [[.62, 3, mt, .15], [.8, 5, mt2, .27]].forEach(([base, f, col, amp], k) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) { const u = x / W, y = hz * (base + .3) - (Math.sin(u * f * 3 + k * 2) * .5 + Math.sin(u * f * 7.3 + k) * .25 + .8) * H * amp * .55; c.lineTo(x, Math.min(H, y)); } c.lineTo(W, H); c.closePath(); c.fillStyle = rgb(col); c.fill(); });
    c.fillStyle = rgb(mt2); c.fillRect(0, hz + H * .12, W, H); // chân núi gần
    const px = W * .16, py = hz + H * .13; c.fillStyle = '#04060b'; c.strokeStyle = '#04060b'; c.lineWidth = Math.max(2, H * .006); c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py - H * .09); c.lineTo(px - H * .045, py + H * .02); c.moveTo(px, py - H * .09); c.lineTo(px + H * .045, py + H * .02); c.moveTo(px, py - H * .09); c.lineTo(px, py + H * .025); c.stroke(); c.fillRect(px - H * .028, py - H * .13, H * .056, H * .04); c.fillRect(px + H * .028, py - H * .122, H * .02, H * .022);
    return { sun, moon, L };
  };
})(typeof window !== 'undefined' ? window : globalThis);
