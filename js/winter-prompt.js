/* ==========================================================================
   Antigravity-inspired Winter Snowfall & Frosted Glass Prompt (#askForm)
   - Gentle multi-depth snowfall above & around the input card
   - Organic snowdrift accumulating smoothly along the top edge
   - Procedural feathery frost crystals (rime/dendrites) in the card corners
   - Supports Dark / Light theme, ResizeObserver, IntersectionObserver & reduced-motion
   ========================================================================== */
(function () {
  'use strict';
  const init = form => {

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDark = () => document.documentElement.classList.contains('dark');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Ensure wrapper has relative positioning for the sky/snow canvas
  const host = form.parentElement;
  if (host) host.classList.add('winter-host');

  // 1. Inside-card frost canvas (clipped inside #askForm border-radius)
  const frostWrap = document.createElement('div');
  frostWrap.className = 'winter-frost-wrap';
  frostWrap.setAttribute('aria-hidden', 'true');
  const frostCv = document.createElement('canvas');
  frostCv.className = 'winter-frost';
  frostWrap.appendChild(frostCv);
  form.prepend(frostWrap);

  // 2. Sky + falling snow + top-rim snowdrift canvas overlaid around #askForm
  const skyCv = document.createElement('canvas');
  skyCv.className = 'winter-sky';
  skyCv.setAttribute('aria-hidden', 'true');
  form.prepend(skyCv);

  const frostCtx = frostCv.getContext('2d');
  const skyCtx = skyCv.getContext('2d');

  // Sky canvas margins extending beyond #askForm (px)
  const SKY_TOP = 92;
  const SKY_SIDE = 44;
  const SKY_BOTTOM = 16;

  let fw = 0, fh = 0, sw = 0, sh = 0, dpr = 1;

  // Deterministic PRNG for repeatable, art-directed frost crystals
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------------
     Procedural Corner Frost Crystals (feathery dendrites + ice haze)
     ------------------------------------------------------------------ */
  function drawFrost() {
    if (!fw || !fh) return;
    const dark = isDark();
    frostCv.width = Math.round(fw * dpr);
    frostCv.height = Math.round(fh * dpr);
    frostCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frostCtx.clearRect(0, 0, fw, fh);

    const rnd = mulberry32(20261221);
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
      const g = frostCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(${rgb}, ${a})`);
      g.addColorStop(0.38, `rgba(${rgb}, ${a * 0.48})`);
      g.addColorStop(0.72, `rgba(${rgb}, ${a * 0.14})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      frostCtx.fillStyle = g;
      frostCtx.fillRect(0, 0, fw, fh);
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
        const g = frostCtx.createRadialGradient(px, py, 0, px, py, pr);
        g.addColorStop(0, `rgba(${hiRgb}, ${pa.toFixed(3)})`);
        g.addColorStop(0.6, `rgba(${rgb}, ${(pa * 0.4).toFixed(3)})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        frostCtx.fillStyle = g;
        frostCtx.beginPath();
        frostCtx.arc(px, py, pr, 0, Math.PI * 2);
        frostCtx.fill();
      }
    }

    // Delicate curved hoarfrost fern fronds (soft, short, organic instead of harsh straight cracks)
    function fern(x, y, ang, len, depth, alpha, lw) {
      if (depth <= 0 || len < 2.5 || alpha < 0.012) return;
      const steps = 4;
      let cx = x, cy = y, curA = ang;
      const curve = (rnd() - 0.5) * 0.24;
      frostCtx.beginPath();
      frostCtx.moveTo(cx, cy);
      for (let s = 0; s < steps; s++) {
        curA += curve + (rnd() - 0.5) * 0.14;
        const seg = len / steps;
        cx += Math.cos(curA) * seg;
        cy += Math.sin(curA) * seg;
        frostCtx.lineTo(cx, cy);
        if (depth >= 2 && rnd() < 0.9) {
          const sp = 0.55 + rnd() * 0.35;
          fern(cx, cy, curA + sp, len * (0.28 + rnd() * 0.16), depth - 1, alpha * 0.65, lw * 0.7);
          fern(cx, cy, curA - sp, len * (0.26 + rnd() * 0.16), depth - 1, alpha * 0.65, lw * 0.7);
        }
      }
      frostCtx.strokeStyle = `rgba(${hiRgb}, ${alpha.toFixed(3)})`;
      frostCtx.lineWidth = lw;
      frostCtx.lineCap = 'round';
      frostCtx.stroke();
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
      frostCtx.fillStyle = `rgba(${hiRgb}, ${(fade * (dark ? 0.34 : 0.36) * (0.35 + rnd() * 0.65)).toFixed(3)})`;
      frostCtx.beginPath();
      frostCtx.arc(px, py, r, 0, Math.PI * 2);
      frostCtx.fill();
    }

    // Subtle frosty inner rim sheen along top edge under the snow
    const rim = frostCtx.createLinearGradient(0, 0, 0, 14);
    rim.addColorStop(0, `rgba(${rgb}, ${dark ? 0.14 : 0.16})`);
    rim.addColorStop(1, `rgba(${rgb}, 0)`);
    frostCtx.fillStyle = rim;
    frostCtx.fillRect(0, 0, fw, 14);
  }

  /* ------------------------------------------------------------------
     Snowdrift Heightfield + Falling Snowflakes
     ------------------------------------------------------------------ */
  const BINS = 140;
  const drift = new Float32Array(BINS + 1);
  const driftTarget = new Float32Array(BINS + 1);
  const MAX_DRIFT = 8.5;
  const RADIUS = 22;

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
      x: Math.random() * Math.max(320, sw),
      y: randomY ? Math.random() * (SKY_TOP + 24) : -6 - Math.random() * 28,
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

  // Subtle pointer air current
  let ptrX = -999, ptrY = -999, ptrVx = 0, lastPtrX = -999;
  const onPointer = e => {
    const rect = skyCv.getBoundingClientRect();
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    if (nx >= 0 && nx <= sw && ny >= 0 && ny <= sh) {
      ptrVx = lastPtrX > -900 ? clamp((nx - lastPtrX) * 0.65, -26, 26) : 0;
      ptrX = nx; ptrY = ny; lastPtrX = nx;
    } else {
      ptrX = -999; ptrY = -999; ptrVx = 0; lastPtrX = -999;
    }
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  function resize() {
    const r = { width: form.offsetWidth, height: form.offsetHeight };   // layout size: unaffected by the chat panel's open/close scale transform
    if (!r.width || !r.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    fw = Math.round(r.width);
    fh = Math.round(r.height);
    const tu = clamp(34 / Math.max(60, fw - 2 * RADIUS + 4), 0.055, 0.16);   // ~34px soft ends whatever the width
    if (Math.abs(tu - taperU) > 0.003) { taperU = tu; initDrift(); }
    sw = fw + SKY_SIDE * 2;
    sh = fh + SKY_TOP + SKY_BOTTOM;

    skyCv.style.width = sw + 'px';
    skyCv.style.height = sh + 'px';
    skyCv.style.left = -SKY_SIDE + 'px';
    skyCv.style.top = -SKY_TOP + 'px';
    skyCv.width = Math.round(sw * dpr);
    skyCv.height = Math.round(sh * dpr);

    if (!flakes.length) {
      for (let i = 0; i < FLAKE_COUNT; i++) flakes.push(makeFlake(true));
    }
    drawFrost();
    renderFrame(0);
  }

  function renderFrame(dt) {
    if (!sw || !sh) return;
    const dark = isDark();
    const ctx = skyCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, sw, sh);

    const boxLeft = SKY_SIDE;
    const boxRight = SKY_SIDE + fw;
    const boxTop = SKY_TOP;
    const now = performance.now() * 0.001;

    // Ease drift heights smoothly toward accumulated targets
    if (dt > 0) {
      const k = 1 - Math.exp(-3.5 * dt);
      const melt = 1 - Math.exp(-0.08 * dt);   // the pile slowly settles back toward its natural drift shape
      for (let i = 0; i <= BINS; i++) {
        driftTarget[i] += (base[i] - driftTarget[i]) * melt;
        drift[i] += (driftTarget[i] - drift[i]) * k;
      }
      ptrVx *= Math.exp(-8 * dt);
    }

    // 1. Update & draw falling snowflakes
    const snowRGB = dark ? '245, 250, 255' : '115, 155, 210';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (dt > 0) {
        let sway = Math.sin(now * f.freq + f.phase) * f.amp;
        if (ptrX > -900) {
          const dx = f.x - ptrX, dy = f.y - ptrY;
          const d2 = dx * dx + dy * dy;
          if (d2 < 6400) {
            const w = 1 - Math.sqrt(d2) / 80;
            sway += ptrVx * w * 2.2;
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

  let raf = 0, last = 0, vis = false;
  function tick(now) {
    raf = 0;
    const dt = last ? Math.min((now - last) * 0.001, 0.05) : 0.016;
    last = now;
    renderFrame(dt);
    if (vis && !reduce && !idle() && document.visibilityState === 'visible') {
      raf = requestAnimationFrame(tick);
    } else {
      last = 0;
    }
  }
  const idle = () => !!form.closest('.chat-panel:not(.open)');   // the chat panel keeps its snow asleep while it is closed
  function wake() {
    if (!raf && vis && !reduce && !idle() && document.visibilityState === 'visible') {
      last = 0;
      raf = requestAnimationFrame(tick);
    } else {
      renderFrame(0);
    }
  }

  new ResizeObserver(resize).observe(form);
  new IntersectionObserver(es => {
    vis = es[0].isIntersecting;
    if (vis) wake();
  }, { rootMargin: '120px 0px' }).observe(form);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); });
  new MutationObserver(() => { drawFrost(); renderFrame(0); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const pnl = form.closest('.chat-panel'); if (pnl) new MutationObserver(() => { if (!idle()) { resize(); wake(); } }).observe(pnl, { attributes: true, attributeFilter: ['class'] });

  resize();
  };
  document.querySelectorAll('form.winter-fx').forEach(init);
})();
