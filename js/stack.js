/* ==========================================================================
   "Tools" section: logo grid (black & white -> colour on hover) and the skills network under it
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // điện thoại đang lướt: lưới kỹ năng (xoay rất chậm) đứng yên, nhường sức máy cho việc cuộn
  const touch = matchMedia('(max-width: 959px)'); let moved = -1e9; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  const swiping = () => touch.matches && performance.now() - moved < 150;

  /* ---------------------------------------------------------------- logos
     Vector files from the Figma frame (assets/logos/*.svg). Every one sits in a 32px-high cell, but the box is
     sized by hand so they weigh the same: [name, file, height, width, flags]
     flags  i = black-only mark (turns white on the dark theme) · d = dark tile (grey version turns light on dark) */
  const LOGOS = [
    ['Figma', 'figma', 32, 21, ''],
    ['Framer', 'framer', 32, 21, 'i'],
    ['Pen', 'pen', 32, 25, ''],
    ['Spline', 'spline', 29.5, 30, ''],
    ['Photoshop', 'photoshop', 28, 29, 'd'],
    ['Illustrator', 'illustrator', 28.5, 28, 'd'],
    ['Claude', 'claude', 32, 32, ''],
    ['Cursor', 'cursor', 32, 28, 'i'],
    ['ChatGPT', 'chatgpt', 32, 32, 'i'],
    ['Perplexity', 'perplexity', 32, 28, 'i'],
    ['NotebookLM', 'notebooklm', 28, 39, ''],
    ['Antigravity', 'antigravity', 32, 35, ''],
    ['Webflow', 'webflow', 25, 40, ''],
    ['Miro', 'miro', 28.5, 29, ''],
    ['Notion', 'notion', 29.5, 28, 'd'],
    ['After Effects', 'aftereffects', 28, 29, 'd'],
    ['Blender', 'blender', 29, 36, ''],
    ['Lightroom', 'lightroom', 28, 29, 'd'],
    ['Premiere Pro', 'premiere', 28, 29, 'd'],
    ['Capture One', 'captureone', 32, 31, 'i'],
    ['Slack', 'slack', 32, 32, ''],
    ['Lark', 'lark', 28.5, 36, ''],
    ['GitHub', 'github', 32, 33, 'i'],
    ['Cloudflare', 'cloudflare', 23, 50, '']
  ];
  function stackList(ul) {
    ul.classList.add('tiles');
    ul.innerHTML = LOGOS.map(([n, f, h, w, fl]) => `<li class="group" title="${n}" aria-label="${n}"><span class="lg" style="width:${w}px;height:${h}px"${fl ? ` data-f="${fl}"` : ''}><img loading="lazy" decoding="async" class="mono" src="assets/logos/${f}.svg" alt="${n}" draggable="false"><img loading="lazy" decoding="async" class="col" src="assets/logos/${f}.svg" alt="" aria-hidden="true" draggable="false"></span><span class="sr-only">${n}</span></li>`).join('');
    // phones can't hover: light one logo at a time
    const items = [...ul.children], mq = matchMedia('(max-width: 767px)'); let i = -1, vis = false;
    new IntersectionObserver(e => vis = e[0].isIntersecting).observe(ul);
    if (!reduce) setInterval(() => { if (!mq.matches || !vis || document.visibilityState !== 'visible') { if (i >= 0) { items[i].removeAttribute('data-lit'); i = -1; } return; } if (i >= 0) items[i].removeAttribute('data-lit'); i = (i + 1) % items.length; items[i].setAttribute('data-lit', ''); }, 900);
  }

  /* ---------------------------------------------------------------- skills network
     Hubs sit on a sphere; skills hang around their hub (a skill that belongs to several hubs sits between them);
     a short force relaxation spreads everything out; the sphere turns slowly, can be dragged, and hovering a dot
     lights it and its neighbours. */
  function skillsNetwork(canvas, groups) {
    const ctx = canvas.getContext('2d');
    const norm = v => { const l = Math.hypot(v.x, v.y, v.z) || 1; return { x: v.x / l, y: v.y / l, z: v.z / l }; };
    const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
    let seed = 7; const rnd = () => (seed = (1664525 * seed + 1013904223) % 4294967296) / 4294967296;
    const nodes = [], edges = [], hubIdx = [];
    groups.forEach(([name], gi) => { const y = 1 - 2 * (gi + .5) / groups.length, r = Math.sqrt(1 - y * y), a = gi * Math.PI * (3 - Math.sqrt(5)); hubIdx.push(nodes.length); nodes.push({ label: name, hub: true, p: { x: Math.cos(a) * r, y, z: Math.sin(a) * r } }); });
    for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) edges.push([hubIdx[i], hubIdx[j]]);
    const owners = new Map(); groups.forEach(([, items], gi) => items.forEach(s => owners.set(s, [...(owners.get(s) || []), gi])));
    for (const [skill, gs] of owners) {
      let p;
      if (gs.length > 1) p = norm(gs.map(g => nodes[hubIdx[g]].p).reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }), { x: 0, y: 0, z: 0 }));
      else {
        const h = nodes[hubIdx[gs[0]]].p, count = groups[gs[0]][1].length, ang = groups[gs[0]][1].indexOf(skill) / count * Math.PI * 2 + .4 * rnd(), off = .42 + .38 * rnd();
        const up = Math.abs(h.y) < .9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 }, u = norm(cross(h, up)), v = cross(h, u), s = Math.sin(off), c = Math.cos(off);
        p = norm({ x: h.x * c + (u.x * Math.cos(ang) + v.x * Math.sin(ang)) * s, y: h.y * c + (u.y * Math.cos(ang) + v.y * Math.sin(ang)) * s, z: h.z * c + (u.z * Math.cos(ang) + v.z * Math.sin(ang)) * s });
      }
      const id = nodes.length; nodes.push({ label: skill, hub: false, p }); gs.forEach(g => edges.push([hubIdx[g], id]));
    }
    const nb = nodes.map(() => new Set()); edges.forEach(([a, b]) => { nb[a].add(b); nb[b].add(a); });
    (function relax() {
      const q = nodes.map(n => ({ x: n.p.x + (rnd() - .5) * .02, y: n.p.y + (rnd() - .5) * .02, z: n.p.z + (rnd() - .5) * .02 }));
      for (let it = 0; it < 360; it++) {
        const cool = 1 - it / 360, f = q.map(() => ({ x: 0, y: 0, z: 0 }));
        for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) { const dx = q[i].x - q[j].x, dy = q[i].y - q[j].y, dz = q[i].z - q[j].z, k = .0016 / Math.max(dx * dx + dy * dy + dz * dz, 4e-4); f[i].x += dx * k; f[i].y += dy * k; f[i].z += dz * k; f[j].x -= dx * k; f[j].y -= dy * k; f[j].z -= dz * k; }
        for (const [a, b] of edges) { const rest = nodes[a].hub && nodes[b].hub ? 1.25 : .5, dx = q[b].x - q[a].x, dy = q[b].y - q[a].y, dz = q[b].z - q[a].z, len = Math.hypot(dx, dy, dz) || .001, k = (len - rest) / len * .06; f[a].x += dx * k; f[a].y += dy * k; f[a].z += dz * k; f[b].x -= dx * k; f[b].y -= dy * k; f[b].z -= dz * k; }
        q.forEach((p, i) => { p.x += f[i].x * cool; p.y += f[i].y * cool; p.z += f[i].z * cool; const l = Math.hypot(p.x, p.y, p.z) || 1; p.x /= l; p.y /= l; p.z /= l; });
      }
      nodes.forEach((n, i) => n.p = q[i]);
    })();

    let W = 0, H = 0, yaw = .6, pitch = -.25, hover = -1, drag = null, inside = false, dirty = true, raf = 0, last = 0, vis = false, shown = true;
    const proj = nodes.map(() => ({ x: 0, y: 0, d: 0 }));
    let theme = readTheme(); function readTheme() { const s = getComputedStyle(canvas); const g = (k, d) => s.getPropertyValue(k).trim() || d; return { page: g('--background', '#fff'), ink: g('--foreground', '#171717'), muted: g('--muted-foreground', '#737373'), font: s.fontFamily || 'sans-serif' }; }
    const resize = () => { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(2.2e6 / Math.max(1, r.width * r.height)))); W = r.width; H = r.height; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); dirty = true; };
    const front = d => (1 - d) / 2, lit = i => hover < 0 || i === hover || nb[hover].has(i);
    function paint() {
      ctx.clearRect(0, 0, W, H);
      const narrow = W < 560, R = Math.min(W * (narrow ? .4 : .38), .42 * H), cy = Math.cos(pitch), sy = Math.sin(pitch), cx = Math.cos(yaw), sx = Math.sin(yaw);
      nodes.forEach((n, i) => { const p = n.p, a = p.x * cx + p.z * sx, c = -p.x * sx + p.z * cx, y = p.y * cy - c * sy, d = p.y * sy + c * cy, k = 3.2 / (3.2 + d); proj[i] = { x: W / 2 + a * R * k, y: H / 2 + y * R * k, d }; });
      ctx.lineWidth = 1; ctx.strokeStyle = theme.ink;
      for (const [a, b] of edges) {
        const A = proj[a], B = proj[b], fb = front((A.d + B.d) / 2);
        ctx.globalAlpha = hover >= 0 && (a === hover || b === hover) ? .85 : hover >= 0 ? .05 : narrow ? .05 + .13 * fb : .08 + .22 * fb;
        const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx + (mx - W / 2) * .12, my + (my - H / 2) * .12, B.x, B.y); ctx.stroke();
      }
      const order = nodes.map((_, i) => i).sort((a, b) => proj[b].d - proj[a].d), tags = [];
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (const i of order) {
        const n = nodes[i], P = proj[i], fr = front(P.d), on = lit(i), al = on ? .25 + .75 * fr : .08, r = (n.hub ? 6 : 3.5) * (.75 + .5 * fr);
        ctx.globalAlpha = al; ctx.fillStyle = theme.ink; ctx.beginPath(); ctx.arc(P.x, P.y, i === hover ? r + 2 : r, 0, 6.2832); ctx.fill();
        if (!(n.hub || (hover >= 0 ? on : P.d < (narrow ? -.15 : .05)))) continue;
        let a = on ? (n.hub ? (narrow ? .55 + .45 * fr : .4 + .6 * fr) : (narrow ? .35 + .65 * fr : .15 + .85 * fr)) : .06;
        if (hover >= 0 && on) a = 1;
        tags.push({ i, x: P.x, y: P.y + r + 4, a });
      }
      // collision-free label placement across all viewports (mobile, tablet, desktop)
      const boxes = [], rank = i => (i === hover ? -4 : 0) + (nodes[i].hub ? -2 : 0) + proj[i].d;
      tags.sort((a, b) => rank(a.i) - rank(b.i));
      const padX = narrow ? 6 : 5, padY = narrow ? 4 : 3;
      for (const t of tags) {
        const n = nodes[t.i], fs = n.hub ? (narrow ? 12 : 13) : (narrow ? 10.5 : 11);
        ctx.font = `${n.hub ? 500 : 400} ${fs}px ${theme.font}`;
        const hw = ctx.measureText(n.label).width / 2, x = Math.max(hw + 4, Math.min(W - hw - 4, t.x));
        const b = { l: x - hw - padX, t: t.y - padY, r: x + hw + padX, b: t.y + fs + padY };
        if (boxes.some(o => b.l < o.r && b.r > o.l && b.t < o.b && b.b > o.t)) continue;
        boxes.push(b);
        if (narrow) { ctx.globalAlpha = Math.min(1, t.a + .3); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = theme.page; ctx.strokeText(n.label, x, t.y); }
        ctx.fillStyle = n.hub ? theme.ink : theme.muted; ctx.globalAlpha = t.a; ctx.fillText(n.label, x, t.y);
      }
      ctx.globalAlpha = 1;
    }
    const frame = now => {
      raf = 0; const dt = last ? Math.min(now - last, 64) : 0; last = now;
      const spin = !reduce && !inside && !drag; if (spin && !swiping()) { yaw += 1e-4 * dt; dirty = true; }
      if (dirty) { paint(); dirty = false; }
      if (vis && (spin || drag)) raf = requestAnimationFrame(frame); else last = 0;
    };
    const wake = () => { dirty = true; if (!raf && vis) raf = requestAnimationFrame(frame); };
    const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const pick = (x, y) => { let b = -1, best = 14; proj.forEach((p, i) => { if (p.d > .35) return; const d = Math.hypot(p.x - x, p.y - y); if (d < best) { b = i; best = d; } }); return b; };
    canvas.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') inside = true; });
    canvas.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { inside = false; hover = -1; wake(); } });
    canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, sx: e.clientX, sy: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; wake(); });
    canvas.addEventListener('pointermove', e => {
      if (drag && e.pointerId === drag.id) { yaw += (e.clientX - drag.x) * .006; if (e.pointerType !== 'touch') pitch = clamp(pitch + (e.clientY - drag.y) * .006, -1.1, 1.1); drag.x = e.clientX; drag.y = e.clientY; dirty = true; return; }
      if (e.pointerType === 'touch') return; const p = pos(e), h = pick(p.x, p.y); if (h !== hover) { hover = h; wake(); }
    });
    const up = e => { if (drag && e.pointerId === drag.id) { if (e.pointerType === 'touch' && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) { const p = pos(e); hover = pick(p.x, p.y); inside = hover >= 0; } drag = null; canvas.style.cursor = ''; wake(); } };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    new ResizeObserver(() => { resize(); wake(); }).observe(canvas);
    new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); });
    new MutationObserver(() => { theme = readTheme(); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.Lang && Lang.on(() => { groups.forEach(([name], i) => { nodes[hubIdx[i]].label = name; }); wake(); });
    resize(); wake();
  }

  /* ---------------------------------------------------------------- dust behind the network: 100 dots that drift and lean toward the cursor */
  function dust(host) {
    const cv = host.querySelector('canvas'), ctx = cv.getContext('2d'); let w = 0, h = 0, ps = [], dpr = Math.min(devicePixelRatio || 1, 2), mx = 0, my = 0, tx = 0, ty = 0, raf = 0, vis = false, dark = document.documentElement.classList.contains('dark');
    const mk = () => ({ x: Math.random() * w, y: Math.random() * h, tx: 0, ty: 0, r: Math.random() < .12 ? 1.5 + Math.random() * .6 : Math.random() < .5 ? 1 : .55, a: 0, ta: +(Math.random() * .65 + .15).toFixed(2), tw: Math.random() * 6.28, ts: .0006 + Math.random() * .0016, dx: (Math.random() - .5) * .1, dy: (Math.random() - .5) * .1, mag: .1 + Math.random() * 4 });
    const size = () => { w = host.offsetWidth; h = host.offsetHeight; dpr = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(2.2e6 / Math.max(1, w * h)))); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; ps = Array.from({ length: Math.round(Math.min(520, Math.max(120, w * h / 2200))) }, mk); };
    const tick = () => {
      raf = 0; const now = performance.now(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); const col = dark ? '255,255,255' : '0,0,0';
      for (const p of ps) {
        const edge = Math.min(p.x + p.tx - p.r, w - p.x - p.tx - p.r, p.y + p.ty - p.r, h - p.y - p.ty - p.r), k = edge > 0 ? edge / 20 : 0;
        if (k > 1) p.a = Math.min(p.ta, p.a + .02); else p.a = p.ta * k;
        p.x += p.dx; p.y += p.dy; p.tx += (mx / (50 / p.mag) - p.tx) / 80; p.ty += (my / (50 / p.mag) - p.ty) / 80;
        ctx.beginPath(); ctx.arc(p.x + p.tx, p.y + p.ty, p.r, 0, 6.2832); ctx.fillStyle = `rgba(${col},${(p.a * (.72 + .28 * Math.sin(now * p.ts + p.tw))).toFixed(3)})`; ctx.fill();
        if (p.x < -p.r || p.x > w + p.r || p.y < -p.r || p.y > h + p.r) Object.assign(p, mk(), { x: Math.random() * w, y: Math.random() < .5 ? -2 : h + 2 });
      }
      if (vis && !reduce) raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf && vis) raf = requestAnimationFrame(tick); };
    addEventListener('mousemove', e => { const r = host.getBoundingClientRect(); const a = e.clientX - r.left - w / 2, b = e.clientY - r.top - h / 2; if (Math.abs(a) < w / 2 && Math.abs(b) < h / 2) { mx = a; my = b; } }, { passive: true });
    new ResizeObserver(() => { size(); go(); }).observe(host); new IntersectionObserver(e => { vis = e[0].isIntersecting; go(); }).observe(host);
    new MutationObserver(() => { dark = document.documentElement.classList.contains('dark'); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    size();
  }

  window.initStack = function (groups) { stackList($('#stackGrid')); skillsNetwork($('#constellation'), groups); dust($('#dust')); };
})();
