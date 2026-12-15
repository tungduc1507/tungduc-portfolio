/* ==========================================================================
   Vòng kim loại của nút gửi (ô "Hỏi tôi bất cứ điều gì").
   Vẽ bằng canvas 2D từng điểm ảnh: đổ sáng theo góc (xanh nhạt phía trên, navy đậm phía dưới), vát cạnh,
   và hai vệt cầu vồng (thin-film) trôi chậm quanh vòng. Tự đổi bảng màu theo theme sáng/tối.
   ========================================================================== */
(function () {
  const btn = document.getElementById('askSend');
  if (!btn) return;
  const SIZE = 42, R_OUT = 21, R_IN = 17.8;               // px CSS: nút 36px, vòng dày ~3.2px nhô ra ngoài 3px
  const dpr = Math.min(window.devicePixelRatio || 1, 2), N = Math.round(SIZE * dpr);
  const cv = document.createElement('canvas'); cv.width = cv.height = N; cv.className = 'mring';
  btn.prepend(cv);
  const ctx = cv.getContext('2d'), img = ctx.createImageData(N, N), d = img.data;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hsv = (h, s, v) => { h = ((h % 1) + 1) % 1; const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s); return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6]; };
  const PAL = {
    light: { hi: [214, 224, 246], mid: [148, 166, 214], lo: [24, 33, 72], fw: .2, fs: .95, sat: .85 },
    dark: { hi: [188, 194, 212], mid: [108, 114, 136], lo: [44, 48, 64], fw: .42, fs: .62, sat: .5, soft: 1 }
  };
  let vis = true, t0 = performance.now();
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) loop(); }).observe(btn);

  function frame(t) {
    const P = PAL[document.documentElement.classList.contains('dark') ? 'dark' : 'light'];
    const cx = N / 2, cy = N / 2, k = N / SIZE, lightA = -1.75 + Math.sin(t * .2) * .18;
    const fl = [t * .42, t * .42 + 3.5];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = (x + .5 - cx) / k, dy = (y + .5 - cy) / k, r = Math.hypot(dx, dy), i = (y * N + x) * 4;
      const a = ss(R_OUT + .4, R_OUT - .5, r) * ss(R_IN - .5, R_IN + .3, r);
      if (a <= 0) { d[i + 3] = 0; continue; }
      const th = Math.atan2(dy, dx), u = clamp((r - R_IN) / (R_OUT - R_IN));
      const lit = .5 + .5 * Math.cos(th - lightA);                       // 1 = phía được chiếu sáng
      let L = ss(.12, .88, lit) * .8 + .2 * (.5 + .5 * Math.sin(th * 2 + t * .3));
      L = clamp(L + .22 * (u - .5) * Math.cos(th - lightA));            // vát cạnh: mép ngoài sáng hơn ở phía sáng
      let c = L > .5 ? [mix(P.mid[0], P.hi[0], (L - .5) * 2), mix(P.mid[1], P.hi[1], (L - .5) * 2), mix(P.mid[2], P.hi[2], (L - .5) * 2)] : [mix(P.lo[0], P.mid[0], L * 2), mix(P.lo[1], P.mid[1], L * 2), mix(P.lo[2], P.mid[2], L * 2)];
      if (P.soft) { const k2 = .86 + .14 * ss(0, .35, u); c = [c[0] * k2, c[1] * k2, c[2] * k2]; }
      for (let q = 0; q < 2; q++) {                                      // vệt cầu vồng
        let dd = Math.atan2(Math.sin(th - fl[q]), Math.cos(th - fl[q]));
        const w = Math.exp(-Math.pow(dd / P.fw, 2)) * (.35 + .65 * u) * P.fs;
        if (w > .01) { const rb = hsv(.1 + dd * 1.1 + t * .04 + q * .35, P.sat, 1); c = [mix(c[0], rb[0] * 255, w), mix(c[1], rb[1] * 255, w), mix(c[2], rb[2] * 255, w)]; }
      }
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a * 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  let raf = 0;
  function loop() { cancelAnimationFrame(raf); const run = () => { if (!vis) return; frame((performance.now() - t0) / 1000); if (!reduce) raf = requestAnimationFrame(run); }; run(); }
  loop();
  new MutationObserver(() => frame((performance.now() - t0) / 1000)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
})();
