/* Tung Duc's Lab — bàn xoay 3D vẽ bằng canvas 2D với phép chiếu phối cảnh tự viết.
   Deck3D.draw(ctx,W,H,s)      s = { pos:[x,y,z], rot:[rx,ry,rz], spin, p (0..1 tiến độ, null = cần ở vị trí nghỉ), engage 0..1, lift 0..1, playing, pitch (-8..8), press 0..1, title, side, cover }
   Deck3D.plane(W,H,s,sx,sy,z) -> {x,y} toạ độ trên mặt phẳng z của bàn xoay
   Deck3D.hit(W,H,s,sx,sy)     -> 'start' | 'arm' | 'pitch' | 'deck' | null  */
(function (g) {
  const TAU = Math.PI * 2, T = 34, DW = 640, DH = 452, PL = [-100, 10], PR = 176, REC = 154, PIV = [232, -140], ARM = 332, GROOVE = [148, 62], STB = [-262, 160], FAD = { x: 262, y0: -10, y1: 190 };
  const D = 1900;
  function cam(W, H, s) {
    const k = W / 1180, cx = W / 2, cy = H * .52, [rx, ry, rz] = s.rot, [tx, ty, tz] = s.pos, cz = Math.cos(rz), sz = Math.sin(rz), cxx = Math.cos(rx), sxx = Math.sin(rx), cyy = Math.cos(ry), syy = Math.sin(ry);
    const view = (x, y, z) => { const X = x * cz - y * sz, Y = x * sz + y * cz, Z = -z, Y2 = Y * cxx - Z * sxx, Z2 = Y * sxx + Z * cxx, X3 = X * cyy + Z2 * syy, Z3 = -X * syy + Z2 * cyy; return [X3 + tx, Y2 + ty, Z3 + tz]; };
    const proj = (x, y, z) => { const v = view(x, y, z), f = D / (D + v[2] * k); return [cx + v[0] * k * f, cy + v[1] * k * f, v[2], f]; };
    return { k, view, proj };
  }
  function planeAt(c, sx, sy, z) { let x = 0, y = 0; for (let i = 0; i < 9; i++) { const p = c.proj(x, y, z), a = c.proj(x + 1, y, z), b = c.proj(x, y + 1, z), j11 = a[0] - p[0], j21 = a[1] - p[1], j12 = b[0] - p[0], j22 = b[1] - p[1], det = j11 * j22 - j12 * j21 || 1e-6, ex = sx - p[0], ey = sy - p[1]; x += (ex * j22 - ey * j12) / det; y += (j11 * ey - j21 * ex) / det; } return { x, y }; }
  function rrPts(w, h, r, n) { const p = [], cs = [[w / 2 - r, -h / 2 + r, -Math.PI / 2], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, Math.PI / 2], [-w / 2 + r, -h / 2 + r, Math.PI]]; cs.forEach(([cx, cy, a0]) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); return p; }
  const DECK = rrPts(DW, DH, 40, 8);
  const LIGHT = [-.45, -.55, .7];
  function armGeom(s) {
    const C = PL, dx = C[0] - PIV[0], dy = C[1] - PIV[1], d = Math.hypot(dx, dy), base = Math.atan2(dy, dx), e = Math.max(0, Math.min(1, s.engage)), p = s.p == null ? 0 : Math.max(0, Math.min(1, s.p));
    const rr = (1 - e) * 214 + e * (GROOVE[0] + (GROOVE[1] - GROOVE[0]) * p), c = Math.max(-1, Math.min(1, (ARM * ARM + d * d - rr * rr) / (2 * ARM * d))), ph = Math.acos(c);
    const tips = [base - ph, base + ph].map(a => ({ a, x: PIV[0] + Math.cos(a) * ARM, y: PIV[1] + Math.sin(a) * ARM })); const t = tips[0].y > tips[1].y ? tips[0] : tips[1]; return { a: t.a, x: t.x, y: t.y };
  }
  g.Deck3D = {
    cam, armGeom, consts: { PL, PR, REC, PIV, GROOVE, STB, FAD, T },
    plane(W, H, s, sx, sy, z) { return planeAt(cam(W, H, s), sx, sy, z); },
    hit(W, H, s, sx, sy) {
      const c = cam(W, H, s), q = planeAt(c, sx, sy, T);
      if (Math.hypot(q.x - STB[0], q.y - STB[1]) < 40) return 'start';
      if (Math.abs(q.x - FAD.x) < 30 && q.y > FAD.y0 - 20 && q.y < FAD.y1 + 20) return 'pitch';
      const ag = armGeom(s), za = T + 40 + 18 * (s.lift || 0), qa = planeAt(c, sx, sy, za), vx = ag.x - PIV[0], vy = ag.y - PIV[1], L2 = vx * vx + vy * vy, u = Math.max(0, Math.min(1, ((qa.x - PIV[0]) * vx + (qa.y - PIV[1]) * vy) / L2)), dd = Math.hypot(qa.x - (PIV[0] + vx * u), qa.y - (PIV[1] + vy * u));
      if (dd < 26 && u > .35) return 'arm';
      const inside = DECK.length && Math.abs(q.x) < DW / 2 && Math.abs(q.y) < DH / 2; return inside ? 'deck' : null;
    },
    draw(ctx, W, H, s) {
      const c = cam(W, H, s), P = c.proj, k = c.k, E = s.engage, lift = s.lift || 0;
      const poly = (pts, fill, stroke, lw) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 1; ctx.strokeStyle = stroke; ctx.stroke(); } };
      const circ = (cx, cy, r, z, n = 64, a0 = 0, a1 = TAU) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z)); } return o; };
      const col = (b, a) => `rgb(${b},${b},${Math.min(255, b + 4)})`;
      const cyl = (cx, cy, r, z0, z1, n, shade) => { const q = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2, nx = Math.cos(m), ny = Math.sin(m), nv = c.view(0, 0, 0), vv = c.view(nx, ny, 0); const dz = (vv[2] - nv[2]); if (dz > 0.0) continue; const pts = [P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z1), P(cx + Math.cos(b) * r, cy + Math.sin(b) * r, z1), P(cx + Math.cos(b) * r, cy + Math.sin(b) * r, z0), P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z0)]; q.push([pts, Math.max(0, nx * LIGHT[0] + ny * LIGHT[1]) , m]); } q.forEach(([pts, l]) => poly(pts, shade(l), shade(l), .6)); };
      // bóng đổ
      const sh = P(0, 0, 0); ctx.save(); ctx.filter = `blur(${30 * k}px)`; ctx.globalAlpha = .55; poly(DECK.map(([x, y]) => P(x * 1.04 + 22, y * 1.04 + 40, 0)), '#000'); ctx.restore();
      // thân
      const faces = []; for (let i = 0; i < DECK.length; i++) { const a = DECK[i], b = DECK[(i + 1) % DECK.length], nx = b[1] - a[1], ny = -(b[0] - a[0]), nl = Math.hypot(nx, ny) || 1, n = [nx / nl, ny / nl], vv = c.view(n[0], n[1], 0), v0 = c.view(0, 0, 0); if (vv[2] - v0[2] >= 0) continue; faces.push({ pts: [P(a[0], a[1], T), P(b[0], b[1], T), P(b[0], b[1], 0), P(a[0], a[1], 0)], l: Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1]), z: (P(a[0], a[1], 0)[2] + P(b[0], b[1], 0)[2]) / 2 }); }
      faces.sort((u, v) => v.z - u.z).forEach(f => { const g0 = Math.round(18 + f.l * 46); poly(f.pts, `rgb(${g0},${g0},${g0 + 3})`, `rgb(${g0},${g0},${g0 + 3})`, .8); });
      const top = DECK.map(([x, y]) => P(x, y, T)); poly(top, '#1c1c1f'); const tg = ctx.createLinearGradient(top[0][0], top[0][1], top[Math.floor(top.length / 2)][0], top[Math.floor(top.length / 2)][1]); tg.addColorStop(0, 'rgba(255,255,255,.07)'); tg.addColorStop(1, 'rgba(255,255,255,0)'); poly(top, tg); poly(top, null, 'rgba(255,255,255,.1)', 1.2);
      // vành bệ đĩa
      cyl(PL[0], PL[1], PR + 8, T, T + 6, 72, l => `rgb(${20 + l * 30 | 0},${20 + l * 30 | 0},${22 + l * 30 | 0})`); poly(circ(PL[0], PL[1], PR + 8, T + 6), '#101012');
      // đĩa kim loại (thành trụ)
      const zp = T + 22; cyl(PL[0], PL[1], PR, T + 6, zp, 96, l => { const v = 90 + l * 120 | 0; return `rgb(${v},${v + 2},${v + 8})`; });
      poly(circ(PL[0], PL[1], PR, zp, 96), '#8d9097'); poly(circ(PL[0], PL[1], PR - 14, zp, 96), '#9a9da5');
      // vạch strobe (quay)
      for (let i = 0; i < 150; i++) { const a = s.spin + i / 150 * TAU, r = PR - 7; const p = P(PL[0] + Math.cos(a) * r, PL[1] + Math.sin(a) * r, zp + .2); ctx.fillStyle = i % 2 ? '#26282c' : '#c9ccd2'; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(1, 2.3 * k * p[3]), 0, TAU); ctx.fill(); }
      // thảm + đĩa than
      poly(circ(PL[0], PL[1], PR - 16, zp + .6, 96), '#0d0d0f'); const zr = zp + 3; poly(circ(PL[0], PL[1], REC, zr, 96), '#070708', 'rgba(255,255,255,.12)', 1);
      ctx.save(); ctx.lineWidth = 1; for (let r = 66; r < REC - 3; r += 5.2) { ctx.beginPath(); circ(PL[0], PL[1], r, zr + .2, 56).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = r % 26 < 5 ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.045)'; ctx.stroke(); }
      for (const [a0, a1, al] of [[-1.0, -.62, .13], [2.14, 2.52, .1], [-.35, -.2, .05]]) { const o = [P(PL[0], PL[1], zr + .3)]; for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; o.push(P(PL[0] + Math.cos(a) * (REC - 2), PL[1] + Math.sin(a) * (REC - 2), zr + .3)); } poly(o, `rgba(255,255,255,${al})`); }
      ctx.restore();
      // nhãn (quay)
      const LR = 52; poly(circ(PL[0], PL[1], LR, zr + 1, 64), s.cover ? '#222' : '#efe9d6'); if (s.cover) { ctx.save(); ctx.beginPath(); circ(PL[0], PL[1], LR, zr + 1, 64).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.clip(); const p0 = P(PL[0], PL[1], zr + 1), px = P(PL[0] + Math.cos(s.spin) * 10, PL[1] + Math.sin(s.spin) * 10, zr + 1), py = P(PL[0] - Math.sin(s.spin) * 10, PL[1] + Math.cos(s.spin) * 10, zr + 1); ctx.setTransform((px[0] - p0[0]) / 10, (px[1] - p0[1]) / 10, (py[0] - p0[0]) / 10, (py[1] - p0[1]) / 10, p0[0], p0[1]); ctx.drawImage(s.cover, -LR, -LR, LR * 2, LR * 2); ctx.restore(); }
      else { poly(circ(PL[0], PL[1], LR * .46, zr + 1.2, 48), '#d9dfa0'); const txt = (str, ox, oy, size, w, colr) => { const a = s.spin, p0 = P(PL[0] + Math.cos(a) * ox - Math.sin(a) * oy, PL[1] + Math.sin(a) * ox + Math.cos(a) * oy, zr + 1.4), px = P(PL[0] + Math.cos(a) * ox - Math.sin(a) * oy + Math.cos(a) * 10, PL[1] + Math.sin(a) * ox + Math.cos(a) * oy + Math.sin(a) * 10, zr + 1.4), py = P(PL[0] + Math.cos(a) * ox - Math.sin(a) * oy - Math.sin(a) * 10, PL[1] + Math.sin(a) * ox + Math.cos(a) * oy + Math.cos(a) * 10, zr + 1.4); ctx.save(); ctx.setTransform((px[0] - p0[0]) / 10, (px[1] - p0[1]) / 10, (py[0] - p0[0]) / 10, (py[1] - p0[1]) / 10, p0[0], p0[1]); ctx.fillStyle = colr; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${w} ${size}px "TikTok Sans",Inter,sans-serif`; ctx.fillText(str, 0, 0); ctx.restore(); };
        txt(s.side || 'SIDE A', 0, -30, 11, 800, '#111'); txt("TUNG DUC'S LAB", 0, 30, 7.5, 700, '#222'); txt((s.title || '').slice(0, 20), 0, 40, 6.5, 500, '#444'); }
      poly(circ(PL[0], PL[1], 4.2, zr + 2, 20), '#d9b45c', '#8c6b22', .6);
      // nút start
      const pr = s.press || 0, zb = T + 3 - pr * 2; cyl(STB[0], STB[1], 33, T, zb, 40, l => `rgb(${20 + l * 40 | 0},${20 + l * 40 | 0},${24 + l * 40 | 0})`); poly(circ(STB[0], STB[1], 33, zb, 40), '#2a2a2e', 'rgba(255,255,255,.12)', 1); poly(circ(STB[0], STB[1], 25, zb + .2, 40), s.playing ? '#35353a' : '#2f2f34');
      if (s.playing) { [[-8, -9], [3, -9]].forEach(([ox, oy]) => poly([P(STB[0] + ox, STB[1] + oy, zb + .4), P(STB[0] + ox + 5, STB[1] + oy, zb + .4), P(STB[0] + ox + 5, STB[1] + oy + 18, zb + .4), P(STB[0] + ox, STB[1] + oy + 18, zb + .4)], '#f4f4f4')); }
      else poly([P(STB[0] - 6, STB[1] - 10, zb + .4), P(STB[0] + 11, STB[1], zb + .4), P(STB[0] - 6, STB[1] + 10, zb + .4)], '#f4f4f4');
      // fader pitch
      poly([P(FAD.x - 7, FAD.y0 - 6, T), P(FAD.x + 7, FAD.y0 - 6, T), P(FAD.x + 7, FAD.y1 + 6, T), P(FAD.x - 7, FAD.y1 + 6, T)], '#08080a', 'rgba(255,255,255,.1)', 1);
      for (let i = 0; i <= 8; i++) { const y = FAD.y0 + (FAD.y1 - FAD.y0) * i / 8, a = P(FAD.x - 26, y, T), b = P(FAD.x - 14, y, T); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = i === 4 ? '#e8e8ea' : 'rgba(255,255,255,.4)'; ctx.lineWidth = i === 4 ? 2 : 1; ctx.stroke(); }
      { const p0 = P(FAD.x + 30, FAD.y1 + 40, T), px = P(FAD.x + 40, FAD.y1 + 40, T), py = P(FAD.x + 30, FAD.y1 + 50, T); ctx.save(); ctx.setTransform((px[0] - p0[0]) / 10, (px[1] - p0[1]) / 10, (py[0] - p0[0]) / 10, (py[1] - p0[1]) / 10, p0[0], p0[1]); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = '600 8px "IBM Plex Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText('PITCH', -30, 0); ctx.restore(); }
      const fy = FAD.y0 + (FAD.y1 - FAD.y0) * (.5 - (s.pitch || 0) / 16); cyl(FAD.x, fy, 0, T, T, 4, () => '#000'); poly([P(FAD.x - 17, fy - 9, T + 5), P(FAD.x + 17, fy - 9, T + 5), P(FAD.x + 17, fy + 9, T + 5), P(FAD.x - 17, fy + 9, T + 5)], '#f2f0ea'); poly([P(FAD.x - 17, fy + 9, T + 5), P(FAD.x + 17, fy + 9, T + 5), P(FAD.x + 17, fy + 9, T), P(FAD.x - 17, fy + 9, T)], '#a8a69e'); poly([P(FAD.x - 13, fy - .8, T + 5.2), P(FAD.x + 13, fy - .8, T + 5.2), P(FAD.x + 13, fy + .8, T + 5.2), P(FAD.x - 13, fy + .8, T + 5.2)], '#1a1a1a');
      // đế cần kim
      cyl(PIV[0], PIV[1], 46, T, T + 4, 48, l => `rgb(${22 + l * 40 | 0},${22 + l * 40 | 0},${26 + l * 40 | 0})`); poly(circ(PIV[0], PIV[1], 46, T + 4, 48), '#232326', 'rgba(255,255,255,.14)', 1); poly(circ(PIV[0], PIV[1], 34, T + 4.4, 48), '#111');
      const gold = l => { const v = .45 + l * .55; return `rgb(${200 * v + 40 | 0},${150 * v + 30 | 0},${40 * v + 10 | 0})`; };
      cyl(PIV[0], PIV[1], 17, T + 4, T + 34, 32, gold); poly(circ(PIV[0], PIV[1], 17, T + 34, 32), '#e8c36a', '#8a6420', .8);
      // cần kim
      const ag = armGeom(s), za = T + 38 + 20 * lift, ca = Math.cos(ag.a), sa = Math.sin(ag.a), nx = -sa, ny = ca;
      const bend = (t) => ({ x: PIV[0] + ca * ARM * t + nx * Math.sin(t * Math.PI) * 16, y: PIV[1] + sa * ARM * t + ny * Math.sin(t * Math.PI) * 16 });
      const seg = [], N = 14; for (let i = 0; i <= N; i++) seg.push(bend(i / N));
      const strip = (z, w) => { const L = [], R = []; seg.forEach((p, i) => { const q = seg[Math.min(N, i + 1)], pp = seg[Math.max(0, i - 1)], dx = q.x - pp.x, dy = q.y - pp.y, dl = Math.hypot(dx, dy) || 1, ox = -dy / dl * w, oy = dx / dl * w; L.push(P(p.x + ox, p.y + oy, z)); R.push(P(p.x - ox, p.y - oy, z)); }); return L.concat(R.reverse()); };
      ctx.save(); ctx.globalAlpha = .38; ctx.filter = `blur(${5 * k}px)`; poly(strip(zr + .5, 4), '#000'); ctx.restore();
      poly(strip(za, 4.2), '#c9ccd3', '#8d9097', .8); poly(strip(za + 1.2, 1.4), '#f3f4f7');
      const tip = bend(1), tdx = ca, tdy = sa; const hs = (z, e) => [[-4, -11], [30, -9], [30, 9], [-4, 11]].map(([u, v]) => P(tip.x + tdx * u - tdy * v, tip.y + tdy * u + tdx * v, z + e)); poly(hs(za, 0), '#1c1c1f', '#555', .8); poly(hs(za, 1.4).map(p => [p[0], p[1]]), '#26262a'); const sty = P(tip.x + tdx * 30, tip.y + tdy * 30, za); ctx.fillStyle = '#e0b84e'; ctx.beginPath(); ctx.arc(sty[0], sty[1], Math.max(1.5, 3.2 * k), 0, TAU); ctx.fill();
      const cwx = PIV[0] - ca * 70, cwy = PIV[1] - sa * 70; cyl(cwx, cwy, 17, za - 4, za + 22, 28, gold); poly(circ(cwx, cwy, 17, za + 22, 28), '#f0cf7a', '#8a6420', .8);
      const bp0 = P(PIV[0] - ca * 52, PIV[1] - sa * 52, za), bp1 = P(PIV[0], PIV[1], za); ctx.beginPath(); ctx.moveTo(bp0[0], bp0[1]); ctx.lineTo(bp1[0], bp1[1]); ctx.strokeStyle = '#c9ccd3'; ctx.lineWidth = 6 * k; ctx.lineCap = 'round'; ctx.stroke();
      poly(circ(PIV[0], PIV[1], 9, za + 2, 20), '#d6d9df', '#777', .8);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
