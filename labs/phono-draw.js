/* Lưu Thanh Cơ — top-down drawing of a 1930s shellac record player.
   drawPhono(ctx, W, H, s)   s = { rot, engage (0..1), p (0..1 progress), lift (0..1), t, playing, title } */
(function (g) {
  const TAU = Math.PI * 2, GOLD = '#d9a94e', GOLD2 = '#f3d58a', OX = '#7d1d17', INK = '#120a07', CREAM = '#f0e2c2';
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fan(c, x, y, r, a0, rot) { // art-deco corner fan
    c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = GOLD; c.lineWidth = Math.max(1, r * .02); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, r * (.35 + i * .13), 0, Math.PI / 2); c.stroke(); } for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(a) * r * .35, Math.sin(a) * r * .35); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); } c.restore(); }
  function grooveR(S, p) { return S * (.238 - .125 * Math.min(1, Math.max(0, p))); }
  g.drawPhono = function (c, W, H, s) {
    const S = Math.min(W, H * 1.18), cx0 = W / 2, cy0 = H / 2;
    // room
    let bg = c.createRadialGradient(cx0, cy0 * .8, S * .1, cx0, cy0, Math.max(W, H) * .75); bg.addColorStop(0, '#2a1710'); bg.addColorStop(1, '#0a0504'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .06; c.translate(cx0, -S * .1); for (let i = 0; i < 18; i++) { c.rotate(TAU / 36); c.fillStyle = GOLD; c.beginPath(); c.moveTo(0, 0); c.lineTo(-S * .06, S * 1.5); c.lineTo(S * .06, S * 1.5); c.fill(); } c.restore();
    // plinth
    const pw = S * .96, ph = S * .72, px = cx0 - pw / 2, py = cy0 - ph / 2 + S * .02;
    c.save(); c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = S * .08; c.shadowOffsetY = S * .04; rr(c, px, py, pw, ph, S * .035); const wood = c.createLinearGradient(px, py, px + pw, py + ph); wood.addColorStop(0, '#6b1c15'); wood.addColorStop(.5, '#4a110d'); wood.addColorStop(1, '#2e0907'); c.fillStyle = wood; c.fill(); c.restore();
    rr(c, px + S * .015, py + S * .015, pw - S * .03, ph - S * .03, S * .025); c.strokeStyle = GOLD; c.lineWidth = Math.max(1.2, S * .004); c.stroke();
    rr(c, px + S * .026, py + S * .026, pw - S * .052, ph - S * .052, S * .018); c.strokeStyle = 'rgba(217,169,78,.45)'; c.lineWidth = 1; c.stroke();
    fan(c, px + S * .03, py + S * .03, S * .075, 0, 0); fan(c, px + pw - S * .03, py + S * .03, S * .075, 0, Math.PI / 2); fan(c, px + pw - S * .03, py + ph - S * .03, S * .075, 0, Math.PI); fan(c, px + S * .03, py + ph - S * .03, S * .075, 0, -Math.PI / 2);
    // platter
    const Cx = cx0 - S * .105, Cy = cy0 + S * .03, R = S * .272;
    c.save(); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = S * .04; c.shadowOffsetY = S * .015; c.beginPath(); c.arc(Cx, Cy, R, 0, TAU); const brass = c.createLinearGradient(Cx - R, Cy - R, Cx + R, Cy + R); brass.addColorStop(0, GOLD2); brass.addColorStop(.5, '#a6761f'); brass.addColorStop(1, '#e6c06b'); c.fillStyle = brass; c.fill(); c.restore();
    c.beginPath(); c.arc(Cx, Cy, R * .965, 0, TAU); c.fillStyle = '#1a0f0a'; c.fill();
    // record
    const RR = R * .93; c.save(); c.beginPath(); c.arc(Cx, Cy, RR, 0, TAU); c.fillStyle = '#0b0807'; c.fill(); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.045)'; c.lineWidth = 1; for (let r = RR * .36; r < RR * .98; r += Math.max(2.2, S * .0055)) { c.beginPath(); c.arc(Cx, Cy, r, 0, TAU); c.stroke(); }
    for (const [a, b] of [[.58, .62], [.78, .8]]) { c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 2; c.beginPath(); c.arc(Cx, Cy, RR * (a + b) / 2, 0, TAU); c.stroke(); }
    // rotating dust / scratches
    c.save(); c.translate(Cx, Cy); c.rotate(s.rot); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; [[.5, .3, .08], [.8, 1.9, .06], [.66, 3.6, .05], [.9, 5.1, .07], [.45, 4.4, .04]].forEach(([r, a, l]) => { c.beginPath(); c.arc(0, 0, RR * r, a, a + l * 3); c.stroke(); }); c.restore();
    const sh = c.createConicGradient(-.7, Cx, Cy); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.06, 'rgba(255,240,210,.20)'); sh.addColorStop(.12, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(.56, 'rgba(255,240,210,.16)'); sh.addColorStop(.62, 'rgba(255,255,255,0)'); c.fillStyle = sh; c.fillRect(Cx - RR, Cy - RR, RR * 2, RR * 2); c.restore();
    // label (rotates)
    const LR = RR * .36; c.save(); c.translate(Cx, Cy); c.rotate(s.rot); c.beginPath(); c.arc(0, 0, LR, 0, TAU); const lg = c.createRadialGradient(0, -LR * .3, LR * .1, 0, 0, LR); lg.addColorStop(0, '#b02b22'); lg.addColorStop(1, OX); c.fillStyle = lg; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = Math.max(1.2, LR * .035); c.beginPath(); c.arc(0, 0, LR * .93, 0, TAU); c.stroke(); c.lineWidth = 1; c.beginPath(); c.arc(0, 0, LR * .86, 0, TAU); c.stroke();
    c.fillStyle = GOLD2; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${LR * .46}px "Noto Serif SC","Songti SC","STSong",serif`; c.fillText('唱片', 0, -LR * .26);
    c.font = `600 ${LR * .13}px "Playfair Display",Georgia,serif`; c.fillText('LƯU THANH CƠ', 0, LR * .08); c.font = `italic 400 ${LR * .115}px "Playfair Display",Georgia,serif`; c.fillStyle = CREAM; c.fillText(s.title || '', 0, LR * .3); c.font = `500 ${LR * .1}px "Playfair Display",Georgia,serif`; c.fillStyle = GOLD; c.fillText('78 R.P.M.', 0, LR * .52);
    c.restore();
    c.beginPath(); c.arc(Cx, Cy, S * .011, 0, TAU); c.fillStyle = GOLD2; c.fill();
    // tonearm
    const Px = Cx + S * .335, Py = Cy - S * .245, L = S * .335, dx = Cx - Px, dy = Cy - Py, d = Math.hypot(dx, dy), base = Math.atan2(dy, dx);
    const e = Math.min(1, Math.max(0, s.engage)), rt = (1 - e) * S * .345 + e * grooveR(S, s.p);
    const cph = Math.max(-1, Math.min(1, (L * L + d * d - rt * rt) / (2 * L * d))), ang = base + Math.acos(cph) * 1;
    const tx = Px + Math.cos(ang) * L, ty = Py + Math.sin(ang) * L, lift = s.lift || 0;
    c.save(); c.shadowColor = 'rgba(0,0,0,' + (.5 - lift * .2) + ')'; c.shadowBlur = S * (.02 + lift * .03); c.shadowOffsetX = S * (.012 + lift * .018); c.shadowOffsetY = S * (.016 + lift * .02);
    c.lineCap = 'round'; c.strokeStyle = brass; c.lineWidth = S * .011; c.beginPath(); c.moveTo(Px - Math.cos(ang) * S * .07, Py - Math.sin(ang) * S * .07); c.lineTo(tx, ty); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = S * .003; c.beginPath(); c.moveTo(Px, Py); c.lineTo(tx, ty); c.stroke();
    c.save(); c.translate(tx, ty); c.rotate(ang + .5); c.fillStyle = '#1b120e'; rr(c, -S * .012, -S * .008, S * .045, S * .02, S * .006); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1; c.stroke(); c.restore();
    c.fillStyle = '#2a1a12'; c.beginPath(); c.arc(Px - Math.cos(ang) * S * .075, Py - Math.sin(ang) * S * .075, S * .022, 0, TAU); c.fill(); c.strokeStyle = GOLD; c.stroke(); c.restore();
    c.beginPath(); c.arc(Px, Py, S * .03, 0, TAU); c.fillStyle = brass; c.fill(); c.beginPath(); c.arc(Px, Py, S * .012, 0, TAU); c.fillStyle = '#2a1a12'; c.fill();
    // brass dial + side deco
    const bx = px + pw - S * .12, by = py + ph * .62; c.beginPath(); c.arc(bx, by, S * .042, 0, TAU); c.fillStyle = brass; c.fill(); c.strokeStyle = '#3b2509'; c.lineWidth = 2; c.stroke(); c.save(); c.translate(bx, by); c.rotate(-.8 + (s.playing ? .3 * Math.sin(s.t * .8) : 0)); c.fillStyle = '#2a1a12'; c.fillRect(-S * .003, -S * .035, S * .006, S * .03); c.restore();
    // notes
    if (s.playing) { c.fillStyle = GOLD2; c.font = `${S * .04}px "Noto Serif SC",serif`; for (let i = 0; i < 5; i++) { const k = ((s.t * .35 + i / 5) % 1), x = Cx - R * .5 + i * R * .28 + Math.sin(k * 6 + i) * S * .02, y = Cy - R * 1.02 - k * S * .22; c.globalAlpha = Math.sin(k * Math.PI) * .7; c.fillText(i % 2 ? '♪' : '♫', x, y); } c.globalAlpha = 1; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
