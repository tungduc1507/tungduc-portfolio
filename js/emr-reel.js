/* ==========================================================================
   Phim ngắn của EMR Vinmec, dựng từ wireframe đã vẽ lại (không phải giao diện thật).
   Có ở thẻ dự án và menu Dự án trên Home, menu của các trang con, và đầu trang chi tiết. Lưới và Bộ thẻ cũng dùng phim này.
   Hình: assets/projects/emr-wf-patients và emr-wf-reel, vẽ bằng cong-cu/so-do-vinmec trong gói dự án.
   Mọi chuyển động nằm trên một dòng thời gian T giây, lặp lại. Chỉ tải khi gần tới, chỉ chạy khi đang thấy.
   ========================================================================== */
(function () {
  const T = 26.5, SRC = '/assets/projects/emr-wf-', V = '?v=1799290000', en = () => window.LANG === 'en';
  const TXT = { en: {
    e: ['Order services', 'on 1 screen.'], f: ['Every result,', 'tied to its order.'], z: ['4 core modules.', '1 system.'],
    n: 'Redrawn wireframes, mock data', aria: 'Short animation built from redrawn wireframes with mock data: finding a patient, ordering services, returning the result.',
  }, vi: {
    e: ['Chỉ định dịch vụ', 'trên 1 màn hình.'], f: ['Mỗi kết quả,', 'về đúng chỉ định.'], z: ['4 phân hệ.', '1 hệ thống.'],
    n: 'Wireframe vẽ lại, dữ liệu giả lập', aria: 'Phim ngắn dựng từ wireframe vẽ lại, dữ liệu giả lập: tìm người bệnh, chỉ định dịch vụ, trả kết quả.',
  } };
  const w = t => t.split(' ').map(x => `<span class="w">${x}</span>`).join(' '), say = ([a, b]) => `${w(a)}<br><i>${w(b)}</i>`;
  const MARK = '<svg viewBox="0 0 27 28" fill="currentColor"><path d="M19.65 3.98C21.04 2.04 23.13.67 26.88.03V0C3.65 2.51 13.59 19.41 13.69 19.63C13.6 19.49 8.69 13.73 0 14.56C7.9 16.42 17.39 24.77 7.11 23.91C11.25 26.18 17.63 28.22 20.27 27.17C27.53 24.09 14.27 11.49 19.65 3.98Z"/></svg>';
  const box = (l, t, wd, h) => `style="left:${l}px;top:${t}px;width:${wd}px${h ? `;height:${h}px` : ''}"`;
  const ring = (k, l, t) => `<span class="er-r" data-k="${k}" style="left:${l}%;top:${t}%"></span>`;

  const html = () => { const X = TXT[en() ? 'en' : 'vi']; return `<div class="er svg-slot" data-er role="img" aria-label="${X.aria}"><div class="er-st" aria-hidden="true">
    <div class="er-w" data-k="c" ${box(139, 37, 744, 570)}><div data-in="patients"></div>${ring('r1', 35, 30.65)}</div>
    <div class="er-c" data-k="d1" ${box(131, 165, 760)}><div data-in="find"></div>${ring('r2', 89.2, 50)}</div>
    <div class="er-c" data-k="d2" ${box(131, 275, 760)}><div data-in="patient"></div></div>
    <div class="er-t" data-k="e">${say(X.e)}</div>
    <div class="er-w" data-k="e1" ${box(139, 37, 744, 570)}><div data-in="orders" data-k="cam" style="transform-origin:0 0"></div>${ring('r3', 86.8, 91.7)}</div>
    <div class="er-t" data-k="f">${say(X.f)}</div>
    <div class="er-c" data-k="f1" ${box(36, 183, 448)}><div data-in="result"></div></div>
    <div class="er-c" data-k="f2" ${box(538, 183, 448)}><div data-in="history"></div></div>
    <svg class="er-l" data-k="l" viewBox="0 0 1022 644" ${box(0, -55, 1022)} fill="none"><path data-k="lp" d="M471 362C512 362 508 412 549 412" stroke="var(--w-gn)" stroke-width="2.5" pathLength="1" stroke-dasharray="1 1"/><circle data-k="l0" cx="471" cy="362" r="5" fill="var(--w-gn)"/><circle data-k="l1" cx="549" cy="412" r="5" fill="var(--w-gn)"/></svg>
    <div class="er-t er-z" data-k="z">${say(X.z)}<small>${MARK}EMR Vinmec</small></div>
    <div class="er-n er-z" data-k="n">${X.n}</div>
  </div></div>`; };

  const OUT = 'cubic-bezier(.22,1,.36,1)', IN = 'cubic-bezier(.6,0,.9,.35)', IO = 'cubic-bezier(.65,0,.35,1)';

  function timeline(el) {
    const A = [], $ = k => el.querySelector(`[data-k="${k}"]`), g = k => el.querySelectorAll(`[data-a="${k}"]`);
    /* mỗi mốc: [giây, thuộc tính, nhịp đi tới mốc sau]. Trước mốc đầu và sau mốc cuối thì giữ nguyên */
    const tl = (n, m) => {
      if (!n) return; const k = m.map(([t, p, e]) => ({ offset: t / T, easing: e || 'linear', ...p })), z = m[m.length - 1];
      if (m[0][0] > 0) k.unshift({ offset: 0, ...m[0][1] }); if (z[0] < T) k.push({ offset: 1, ...z[1] });
      const a = n.animate(k, { duration: T * 1000, iterations: Infinity }); a.pause(); A.push(a);
    };
    const off = { opacity: 0, visibility: 'hidden' }, on = { opacity: 1, visibility: 'visible' };
    const scene = (k, t0, t1, i = .4, o = .3) => tl($(k), [[t0, off], [t0 + i, on], [t1, on], [t1 + o, off]]);
    const move = (k, m) => tl($(k), m.map(([t, x, e]) => [t, { transform: x }, e]));
    const fade = (k, t0, t1, d = .3) => g(k).forEach(n => tl(n, t1 ? [[t0, { opacity: 0 }], [t0 + d, { opacity: 1 }], [t1, { opacity: 1 }], [t1 + d, { opacity: 0 }]] : [[t0, { opacity: 0 }], [t0 + d, { opacity: 1 }]]));
    const gone = (k, t, d = .3) => g(k).forEach(n => tl(n, [[t, { opacity: 1 }], [t + d, { opacity: 0 }]]));
    const H = { opacity: 0, filter: 'blur(14px)', transform: 'translateY(8px)' }, S = { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0px)' };
    const words = (k, t, step = .12) => $(k).querySelectorAll('.w').forEach((n, i) => tl(n, [[t + i * step, H, OUT], [t + i * step + .6, S]]));
    const press = (k, t) => tl($(k), [[t - .5, { opacity: 0, transform: 'scale(1.7)' }, OUT], [t - .15, { opacity: 1, transform: 'scale(1)' }, IO], [t, { opacity: 1, transform: 'scale(.72)' }, OUT], [t + .3, { opacity: 0, transform: 'scale(1.25)' }]]);

    /* Hình và chữ thay phiên nhau, mỗi nhịp 2 tới 5 giây, không bao giờ hiện cùng lúc.
       1. danh sách bệnh nhân: đang hiện sẵn lúc bắt đầu, hiện lại ở cuối để nối vòng. Bấm ô tìm kiếm, máy quay lao vào */
    tl($('c'), [[0, on], [2.3, on], [2.55, off], [24.65, off], [25.1, on]]); press('r1', 1.7);
    move('c', [[0, 'translate(0px,0px) scale(1)'], [1.8, 'translate(0px,0px) scale(1)', IN], [2.55, 'translate(112px,110px) scale(3.1)'], [2.6, 'translate(0px,16px) scale(.96)'], [24.65, 'translate(0px,16px) scale(.96)', OUT], [25.6, 'translate(0px,0px) scale(1)']]);
    $('c').style.transformOrigin = '35% 30.65%';
    /* 2. gõ mã, tìm, đúng người */
    scene('d1', 2.35, 7, .3);
    move('d1', [[2.35, 'translateY(119px) scale(1.12)', OUT], [2.95, 'translateY(119px) scale(1)'], [4.8, 'translateY(119px) scale(1)', IO], [5.4, 'translateY(0px) scale(1)']]);
    gone('hint', 3.05, .15); for (let i = 0; i < 8; i++) fade('c' + i, 3.15 + i * .11, 0, .04);
    press('r2', 4.65); scene('d2', 5.05, 7, .45); move('d2', [[5.05, 'translateY(26px)', OUT], [5.8, 'translateY(0px)']]); fade('tags', 5.55, 0, .4);
    /* 3. chữ */
    scene('e', 7.35, 9.4, .05); words('e', 7.4, .08);
    /* 4. chỉ định: máy quay tiến vào hai cột, từng dịch vụ được chọn */
    scene('e1', 9.75, 14.4, .45);
    move('e1', [[9.75, 'translateY(22px) scale(.97)', OUT], [10.6, 'translateY(0px) scale(1)']]);
    move('cam', [[10.5, 'translate(0px,0px) scale(1)', IO], [11.7, 'translate(-166px,-189px) scale(1.24)']]);
    gone('tip', 10.35, .25);
    ['XN-001', 'XN-014', 'HA-002', 'TD-001'].forEach((c, i) => { const t = 11.6 + i * .45; fade('on-' + c, t, 0, .18); fade('row' + (i + 2), t + .08, 0, .28); fade('tot' + (i + 2), t + .08, i < 3 ? t + .53 : 0, .01); });
    gone('tot1', 11.68, .01);
    press('r3', 14);
    /* 5. chữ */
    scene('f', 14.75, 16.8, .05); words('f', 14.8, .08);
    /* 6. trả kết quả: thẻ kết quả đứng một mình, rồi dạt sang trái nhường chỗ cho lịch sử chỉ định và nối lại */
    scene('f1', 17.15, 21.6); move('f1', [[17.15, 'translate(251px,20px)', OUT], [17.9, 'translate(251px,0px)'], [18.7, 'translate(251px,0px)', IO], [19.35, 'translate(0px,0px)']]);
    gone('ret0', 18.05, .2); fade('ret1', 18.05, 0, .25); fade('hit', 18.2, 0, .3);
    scene('f2', 19, 21.6, .45); move('f2', [[19, 'translateX(44px)', OUT], [19.7, 'translateX(0px)']]); scene('l', 19.65, 21.6, .05);
    tl($('l0'), [[19.65, { opacity: 0 }], [19.8, { opacity: 1 }]]); tl($('lp'), [[19.75, { strokeDashoffset: 1 }, IO], [20.3, { strokeDashoffset: 0 }]]); tl($('l1'), [[20.2, { opacity: 0 }], [20.35, { opacity: 1 }]]);
    fade('hit2', 20.3, 0, .3); gone('st0', 20.35, .2); fade('st1', 20.35, 0, .25);
    /* 7. chữ kết, tên dự án */
    scene('z', 21.95, 24.3, .05); words('z', 22, .1); tl($('z').querySelector('small'), [[22.5, H, OUT], [23.1, S]]);
    scene('n', 22.7, 24.3, .5);
    return A;
  }

  /* mỗi hình chỉ tải một lần. Mỗi lần chèn đổi id riêng, để hai bản trên cùng trang không lấy nhầm dải màu của nhau */
  const kho = {}; let so = 0;
  const get = async (k, l = en()) => {
    const u = SRC + k + (l ? '' : '-vi') + '.svg' + V;
    if (!kho[u]) kho[u] = fetch(u).then(r => { if (!r.ok) throw new Error(k); return r.text(); });
    try { const s = await kho[u], n = 'k' + (++so); return s.replace(/( id="|url\(#)/g, '$1' + n); } catch (e) { kho[u] = null; throw e; }
  };
  /* dựng phim là việc nặng: đợi người xem ngừng lướt rồi mới làm (chờ tối đa 6 giây), giữa các bước lại nghỉ một nhịp và hỏi lại xem trang có đang lướt không */
  let moved = -1e9; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  const pause = ms => new Promise(r => setTimeout(r, ms)), calm = async () => { const t = performance.now(); while (performance.now() - moved < 140 && performance.now() - t < 6000) await pause(60); }, next = async () => { await pause(20); await calm(); };
  function init(el) {
    let st = el.firstElementChild, ver = 0; const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let A = null, seen = false, dead = false, asked = false, hold = false;
    const fit = () => { st.style.setProperty('--k', Math.min(el.clientWidth / 1022, el.clientHeight / 644) || .5); el.classList.toggle('sm', el.clientWidth < 440); }, ro = new ResizeObserver(fit); fit(); ro.observe(el);
    const go = () => { if (!A || still) return; const t = A[0].currentTime; A.forEach(a => { a.currentTime = t; seen && !hold && !document.hidden ? a.play() : a.pause(); }); };
    const load = async () => {
      if (asked) return; asked = true; const v = ver, stop = () => dead || v !== ver;
      try {
        const [p, r] = await Promise.all([get('patients'), get('reel')]); if (stop()) return; await calm(); if (stop()) return;
        const box = A ? blank() : st, d = document.createElement('div'); d.innerHTML = r; await pause(0); if (stop()) return; box.querySelector('[data-in="patients"]').innerHTML = p; await next();
        for (const s of d.querySelectorAll('[data-p]')) { if (stop()) return; box.querySelector(`[data-in="${s.dataset.p}"]`).append(s); await next(); }
        if (stop()) return;
        const t = A ? A[0].currentTime : 0; if (A) { A.forEach(a => a.cancel()); st.replaceWith(box); st = box; fit(); }
        A = timeline(el); el.er = t => A.forEach(a => { a.pause(); a.currentTime = t * 1000; });   // xem một khung hình: el.er(13.5)
        if (still) el.er(0); else { A[0].currentTime = t; go(); }
      } catch (e) { if (v !== ver) return; asked = false; el.classList.add('er-off'); }      // không tải được hình thì hiện tên dự án
    };
    /* đổi ngôn ngữ: phim đang chạy thì dựng bản tiếng kia ở ngoài, xong mới thay vào đúng giây đang xem; chưa chạy thì thay chữ luôn */
    const blank = () => { const t = document.createElement('template'); t.innerHTML = html(); return document.importNode(t.content.firstChild.firstElementChild, true); };
    el._er = () => { const was = asked; ver++; asked = false; if (!A) { const n = blank(); st.replaceWith(n); st = n; fit(); } if (was) load(); };
    const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); load(); } }, { rootMargin: '600px 0px' }); near.observe(el);
    const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }, { threshold: .3 }); io.observe(el);
    document.addEventListener('visibilitychange', go);
    return { play(on) { hold = !on; go(); }, disconnect() { dead = true; near.disconnect(); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', go); A && A.forEach(a => a.cancel()); } };
  }
  const relang = el => { el.setAttribute('aria-label', TXT[en() ? 'en' : 'vi'].aria); if (el._er) el._er(); else { const t = document.createElement('template'); t.innerHTML = html(); el.replaceChildren(...document.importNode(t.content.firstChild, true).childNodes); } };
  /* chạm vào nút EN | VI là tải sẵn hình của tiếng kia, bấm xong có ngay */
  const warm = e => { if (Object.keys(kho).length && e.target.closest && e.target.closest('[data-lang]')) ['patients', 'reel'].forEach(k => get(k, !en()).catch(() => { })); };
  ['pointerover', 'pointerdown', 'focusin'].forEach(t => document.addEventListener(t, warm, { passive: true }));
  window.EMRReel = { html, init, relang };
})();
