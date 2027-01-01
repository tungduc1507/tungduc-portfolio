/* Chat orb: a dark glass sphere with a ribbon of light flowing through it (canvas 2D, no filters, one shared loop).
   Every `.orb` element gets a canvas; `.orb.live` makes the ribbon faster and wider while the assistant is working. */
(function () {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAL = ['#4f9bff', '#9fd0ff', '#ffffff', '#ffc27a', '#ff7f86', '#8a7bff', '#4f9bff'];
  const orbs = new Set();
  let raf = 0, last = 0, acc = 0;

  function make(el) {
    if (el._orb) return;
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.append(cv);
    const o = el._orb = { el, cv, ctx: cv.getContext('2d'), S: 0, ph: Math.random() * 6, amp: .55, spd: 1, vis: true };
    const size = () => { const r = el.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); o.S = Math.max(8, Math.round(r.width * d)) || 0; cv.width = cv.height = o.S; };
    size(); new ResizeObserver(() => { size(); paint(o, 0); }).observe(el);
    new IntersectionObserver(es => { o.vis = es[0].isIntersecting; if (o.vis) kick(); }, { rootMargin: '40px' }).observe(el);
    const box = el.closest('.chat-panel'); if (box && !box._orb) { box._orb = true; new MutationObserver(kick).observe(box, { attributes: true, attributeFilter: ['class'] }); }   // khung chat mở ra thì chạy lại
    orbs.add(o); paint(o, 0); kick();
  }

  function paint(o, dt) {
    const { ctx, S, el } = o; if (!S) return;
    const live = el.classList.contains('live');
    o.amp += ((live ? 1 : .55) - o.amp) * .08; o.spd += ((live ? 2.4 : 1) - o.spd) * .06; o.ph += dt * o.spd * 1.3;
    const r = S / 2, ph = o.ph;
    ctx.clearRect(0, 0, S, S); ctx.save();
    ctx.beginPath(); ctx.arc(r, r, r - .5, 0, 6.2832); ctx.clip();
    // glass body
    let g = ctx.createRadialGradient(r, S * .28, 0, r, r, S * .64);
    g.addColorStop(0, '#5a6576'); g.addColorStop(.42, '#171b23'); g.addColorStop(1, '#040507');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    // ribbons of light
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const sh = (ph * .06) % 1;
    for (let b = 0; b < 3; b++) {
      const gr = ctx.createLinearGradient(-S * sh, 0, S * (2 - sh), 0);
      PAL.forEach((c, i) => { gr.addColorStop(i / (PAL.length - 1) * .5, c); gr.addColorStop(.5 + i / (PAL.length - 1) * .5, c); });
      ctx.strokeStyle = gr;
      const pts = [];
      for (let x = 0; x <= S; x += Math.max(2, S / 24)) {
        const n = x / S, env = Math.pow(Math.sin(Math.PI * n), .9);
        const y = S * (.5 + (b - 1) * .07) + env * S * o.amp * (.15 * Math.sin(n * 5.4 + ph + b * 2.1) + .07 * Math.sin(n * 9.2 - ph * 1.55 + b * 1.3));
        pts.push(x, y);
      }
      const k = b === 1 ? 1 : .55;
      [[.17, .10], [.09, .2], [.045, .38], [.016, .95]].forEach(([w, a]) => {
        ctx.lineWidth = S * w; ctx.globalAlpha = a * k; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke();
      });
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // fresnel rim + glossy highlight
    g = ctx.createRadialGradient(r, r, S * .3, r, r, r);
    g.addColorStop(0, 'rgba(180,210,255,0)'); g.addColorStop(.78, 'rgba(180,210,255,.07)'); g.addColorStop(.94, 'rgba(210,228,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,.62)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    g = ctx.createRadialGradient(S * .36, S * .2, 0, S * .36, S * .2, S * .42);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save(); ctx.translate(S * .36, S * .2); ctx.scale(1, .55); ctx.translate(-S * .36, -S * .2); ctx.fillStyle = g; ctx.fillRect(-S, -S, S * 3, S * 3); ctx.restore();
    g = ctx.createRadialGradient(r, S * 1.02, 0, r, S * 1.02, S * .5);
    g.addColorStop(0, 'rgba(110,165,255,.35)'); g.addColorStop(1, 'rgba(110,165,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    ctx.restore();
    ctx.beginPath(); ctx.arc(r, r, r - .75, 0, 6.2832); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = Math.max(1, S / 48); ctx.stroke();
  }

  function tick(t) {
    raf = 0; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; acc += dt;
    if (document.visibilityState !== 'visible') { last = 0; return; }
    let any = false;
    for (const o of orbs) {
      if (!o.el.isConnected) { orbs.delete(o); continue; }
      if (!o.vis || o.el.closest('.chat-panel:not(.open)')) continue;
      any = true;
    }
    if (any && acc >= 1 / 40) { for (const o of orbs) if (o.vis && !o.el.closest('.chat-panel:not(.open)')) paint(o, acc); acc = 0; }
    if (any && !reduce) raf = requestAnimationFrame(tick); else last = 0;      // không quả nào đang hiện thì nghỉ hẳn
  }
  function kick() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(tick); } }

  const scan = root => root.querySelectorAll && root.querySelectorAll('.orb').forEach(make);
  scan(document);
  new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.classList.contains('orb')) make(n); scan(n); } }); kick(); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('visibilitychange', kick);
})();
