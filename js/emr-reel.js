/* ==========================================================================
   Phim ngắn của EMR Vinmec, dựng từ wireframe đã vẽ lại (không phải giao diện thật).
   Có ở thẻ dự án và menu Dự án trên Home, menu của các trang con, và đầu trang chi tiết. still() là ảnh tĩnh cho Lưới, Bộ thẻ.
   Hình: assets/projects/emr-wf-patients và emr-wf-reel, vẽ bằng cong-cu/so-do-vinmec trong gói dự án.
   Mọi chuyển động nằm trên một dòng thời gian T giây, lặp lại. Chỉ tải khi gần tới, chỉ chạy khi đang thấy.
   ========================================================================== */
(function () {
  const T = 24, SRC = '/assets/projects/emr-wf-', V = '?v=1799135000', en = () => window.LANG === 'en';
  const TXT = { en: {
    a: ['Find the patient.', 'Return the result.'], b: ['4 core modules.', '1 system.'], d: 'Find the right patient.', e: 'Order on 1 screen.', f: 'Every result, tied to its order.',
    n: 'Redrawn wireframes, mock data', aria: 'Short animation built from redrawn wireframes with mock data: finding a patient, ordering services, returning the result.', still: 'EMR Vinmec: redrawn patient list wireframe, mock data',
  }, vi: {
    a: ['Tìm người bệnh.', 'Trả kết quả.'], b: ['4 phân hệ.', '1 hệ thống.'], d: 'Tìm đúng người bệnh.', e: 'Chỉ định trên 1 màn hình.', f: 'Mỗi kết quả, về đúng chỉ định.',
    n: 'Wireframe vẽ lại, dữ liệu giả lập', aria: 'Phim ngắn dựng từ wireframe vẽ lại, dữ liệu giả lập: tìm người bệnh, chỉ định dịch vụ, trả kết quả.', still: 'EMR Vinmec: wireframe danh sách bệnh nhân vẽ lại, dữ liệu giả lập',
  } };
  const w = t => t.split(' ').map(x => `<span class="w">${x}</span>`).join(' ');
  const MARK = '<svg viewBox="0 0 27 28" fill="currentColor"><path d="M19.65 3.98C21.04 2.04 23.13.67 26.88.03V0C3.65 2.51 13.59 19.41 13.69 19.63C13.6 19.49 8.69 13.73 0 14.56C7.9 16.42 17.39 24.77 7.11 23.91C11.25 26.18 17.63 28.22 20.27 27.17C27.53 24.09 14.27 11.49 19.65 3.98Z"/></svg>';
  const box = (l, t, wd, h) => `style="left:${l}px;top:${t}px;width:${wd}px${h ? `;height:${h}px` : ''}"`;
  const ring = (k, l, t) => `<span class="er-r" data-k="${k}" style="left:${l}%;top:${t}%"></span>`;

  const html = () => { const EN = en(), X = TXT[EN ? 'en' : 'vi']; return `<div class="er svg-slot" data-er role="img" aria-label="${X.aria}"><div class="er-st" aria-hidden="true">
    <div class="er-t er-a" data-k="a"${EN ? ' style="--er-big:54px"' : ''}>${w(X.a[0])} <i>${w(X.a[1])}</i><small>${MARK}EMR Vinmec</small></div>
    <div class="er-n er-a" data-k="n" style="top:auto">${X.n}</div>
    <div class="er-t er-b" data-k="b">${w(X.b[0])}<br><i>${w(X.b[1])}</i></div>
    <div class="er-w" data-k="c" ${box(139, 37, 744, 570)}><div data-in="patients"></div>${ring('r1', 35, 30.65)}</div>
    <div class="er-t" data-k="d" style="top:92px">${w(X.d)}</div>
    <div class="er-c" data-k="d1" ${box(131, 236, 760)}><div data-in="find"></div>${ring('r2', 89.2, 50)}</div>
    <div class="er-c" data-k="d2" ${box(131, 346, 760)}><div data-in="patient"></div></div>
    <div class="er-t" data-k="e" style="top:36px">${w(X.e)}</div>
    <div class="er-w" data-k="e1" ${box(166, 116, 690, 502)}><div data-in="orders" data-k="cam" style="transform-origin:0 0"></div>${ring('r3', 86.8, 92.3)}</div>
    <div class="er-t" data-k="f" style="top:104px">${w(X.f)}</div>
    <div class="er-c" data-k="f1" ${box(36, 238, 448)}><div data-in="result"></div></div>
    <div class="er-c" data-k="f2" ${box(538, 238, 448)}><div data-in="history"></div></div>
    <svg class="er-l" data-k="l" viewBox="0 0 1022 644" ${box(0, 0, 1022)} fill="none"><path data-k="lp" d="M471 362C512 362 508 412 549 412" stroke="var(--w-gn)" stroke-width="2.5" pathLength="1" stroke-dasharray="1 1"/><circle data-k="l0" cx="471" cy="362" r="5" fill="var(--w-gn)"/><circle data-k="l1" cx="549" cy="412" r="5" fill="var(--w-gn)"/></svg>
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

    /* 1. tên: đang hiện sẵn lúc bắt đầu, và hiện lại ở cuối để nối vòng */
    const back = 21.6;
    tl($('a'), [[0, on], [2.2, on], [2.45, off], [back - .1, off], [back, on]]);
    $('a').querySelectorAll('.w').forEach((n, i) => tl(n, [[2.5, S], [2.6, H], [back + i * .12, H, OUT], [back + i * .12 + .6, S]]));
    tl($('a').querySelector('small'), [[2.5, S], [2.6, H], [back + 1, H, OUT], [back + 1.6, S]]);
    tl($('n'), [[2.2, S], [2.45, { ...S, opacity: 0 }], [2.6, H], [back + 1.3, H, OUT], [back + 1.9, S]]);
    /* 2. phạm vi */
    scene('b', 2.5, 4.4, .05); words('b', 2.55, .2);
    /* 3. danh sách bệnh nhân, bấm ô tìm kiếm, máy quay lao vào */
    scene('c', 4.55, 7.15, .5, .25); press('r1', 6.6);
    move('c', [[4.55, 'translate(0px,16px) scale(.96)', OUT], [5.5, 'translate(0px,0px) scale(1)'], [6.7, 'translate(0px,0px) scale(1)', IN], [7.4, 'translate(112px,86px) scale(3.1)']]);
    $('c').style.transformOrigin = '35% 30.65%';
    /* 4. gõ mã, tìm, đúng người */
    scene('d', 7.25, 11.7, .05); words('d', 7.35); scene('d1', 7.2, 11.7, .3);
    move('d1', [[7.2, 'translateY(66px) scale(1.12)', OUT], [7.8, 'translateY(66px) scale(1)'], [9.7, 'translateY(66px) scale(1)', IO], [10.3, 'translateY(0px) scale(1)']]);
    gone('hint', 7.95, .15); for (let i = 0; i < 8; i++) fade('c' + i, 8.05 + i * .11, 0, .04);
    press('r2', 9.55); scene('d2', 9.95, 11.7, .45); move('d2', [[9.95, 'translateY(26px)', OUT], [10.7, 'translateY(0px)']]); fade('tags', 10.45, 0, .4);
    /* 5. chỉ định: máy quay tiến vào hai cột, từng dịch vụ được chọn */
    scene('e', 11.95, 16.5, .05); words('e', 12); scene('e1', 12.05, 16.5, .45);
    move('e1', [[12.05, 'translateY(22px) scale(.97)', OUT], [12.9, 'translateY(0px) scale(1)']]);
    move('cam', [[12.7, 'translate(0px,0px) scale(1)', IO], [13.9, 'translate(-154px,-197px) scale(1.24)']]);
    ['XN-001', 'XN-014', 'HA-002', 'TD-001'].forEach((c, i) => { const t = 13.7 + i * .45; fade('on-' + c, t, 0, .18); fade('row' + (i + 2), t + .08, 0, .28); fade('tot' + (i + 2), t + .08, i < 3 ? t + .53 : 0, .01); });
    gone('tot1', 13.78, .01);
    press('r3', 16.1);
    /* 6. kết quả nối về đúng chỉ định */
    scene('f', 16.75, 21.2, .05); words('f', 16.8); scene('f1', 16.95, 21.2); scene('f2', 17.15, 21.2);
    move('f1', [[16.95, 'translateY(20px)', OUT], [17.7, 'translateY(0px)']]); move('f2', [[17.15, 'translateY(20px)', OUT], [17.9, 'translateY(0px)']]);
    gone('ret0', 18.2, .2); fade('ret1', 18.2, 0, .25); fade('hit', 18.35, 0, .3); scene('l', 18.5, 21.2, .05);
    tl($('l0'), [[18.5, { opacity: 0 }], [18.65, { opacity: 1 }]]); tl($('lp'), [[18.6, { strokeDashoffset: 1 }, IO], [19.2, { strokeDashoffset: 0 }]]); tl($('l1'), [[19.1, { opacity: 0 }], [19.25, { opacity: 1 }]]);
    fade('hit2', 19.2, 0, .3); gone('st0', 19.25, .2); fade('st1', 19.25, 0, .25);
    return A;
  }

  /* mỗi hình chỉ tải một lần. Mỗi lần chèn đổi id riêng, để hai bản trên cùng trang không lấy nhầm dải màu của nhau */
  const kho = {}; let so = 0;
  const get = async k => {
    const u = SRC + k + (en() ? '' : '-vi') + '.svg' + V;
    if (!kho[u]) kho[u] = fetch(u).then(r => { if (!r.ok) throw new Error(k); return r.text(); });
    try { const s = await kho[u], n = 'k' + (++so); return s.replace(/( id="|url\(#)/g, '$1' + n); } catch (e) { kho[u] = null; throw e; }
  };
  /* ảnh tĩnh: điền màn danh sách bệnh nhân vào mọi ô [data-wf] */
  const still = root => root.querySelectorAll('[data-wf]').forEach(async n => {
    n.setAttribute('role', 'img'); n.setAttribute('aria-label', TXT[en() ? 'en' : 'vi'].still); try { n.innerHTML = await get('patients'); } catch (e) { }
  });
  function init(el) {
    const st = el.firstElementChild, still = matchMedia('(prefers-reduced-motion: reduce)').matches; let A = null, seen = false, dead = false, asked = false, hold = false;
    const fit = () => { st.style.setProperty('--k', Math.min(el.clientWidth / 1022, el.clientHeight / 644) || .5); el.classList.toggle('sm', el.clientWidth < 440); }, ro = new ResizeObserver(fit); fit(); ro.observe(el);
    const go = () => { if (!A || still) return; const t = A[0].currentTime; A.forEach(a => { a.currentTime = t; seen && !hold && !document.hidden ? a.play() : a.pause(); }); };
    const load = async () => {
      if (asked) return; asked = true;
      try {
        const [p, r] = await Promise.all([get('patients'), get('reel')]); if (dead) return;
        el.querySelector('[data-in="patients"]').innerHTML = p; const d = document.createElement('div'); d.innerHTML = r;
        d.querySelectorAll('[data-p]').forEach(s => el.querySelector(`[data-in="${s.dataset.p}"]`).append(s));
        A = timeline(el); el.er = t => A.forEach(a => { a.pause(); a.currentTime = t * 1000; });   // xem một khung hình: el.er(13.5)
        if (still) el.er(5.8); else go();
      } catch (e) { asked = false; }                                                              // không tải được thì giữ khung tên
    };
    const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); load(); } }, { rootMargin: '600px 0px' }); near.observe(el);
    const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }, { threshold: .3 }); io.observe(el);
    document.addEventListener('visibilitychange', go);
    return { play(on) { hold = !on; go(); }, disconnect() { dead = true; near.disconnect(); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', go); A && A.forEach(a => a.cancel()); } };
  }
  window.EMRReel = { html, init, still };
})();
