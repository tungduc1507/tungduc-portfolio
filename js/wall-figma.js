/* ==========================================================================
   "Wall": thành phần và màn hình từ các dự án của Đức (ATX, Finpath AI, VCBS, EMR Vinmec, Medlatec, Design System),
   dựng lại bằng HTML/CSS thuần, màu lấy từ biến theme của web nên đổi sáng/tối theo theme chính.
   Mỗi thẻ = { span, h, m, html(), run(root, T) }; h là chiều cao trên máy tính, m là chiều cao khổ 300px trên điện thoại (đo lại khi đổi nội dung thẻ). Nút ↻ phát lại hoạt cảnh. Thêm / bớt thẻ: sửa mảng CARDS.
   ========================================================================== */
(function () {
  const vi = () => (window.LANG || document.documentElement.lang || 'en') === 'vi';
  const t = (v, e) => (vi() ? v : e);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (r, s) => r.querySelector(s);
  const mkT = () => { const a = []; return { at: (f, ms) => a.push(setTimeout(f, ms)), every: (f, ms) => { const i = setInterval(f, ms); a.push(i); return i; }, stop() { a.forEach(x => { clearTimeout(x); clearInterval(x); }); a.length = 0; } }; };
  const type = (el, s, T, sp = 38, done) => { el.textContent = ''; let i = 0; const id = T.every(() => { if (hold()) return; el.textContent = s.slice(0, ++i); if (i >= s.length) { clearInterval(id); done && done(); } }, sp); };
  // đang cuộn thì các thẻ vẽ lại liên tục (biểu đồ, bảng giá) nghỉ tay, dừng cuộn là chạy tiếp
  let moved = 0, top = 0, v = 0;      // v: tốc độ lướt, điểm ảnh mỗi mili giây
  addEventListener('scroll', () => { const n = performance.now(), y = scrollY, d = n - moved; v = d > 150 ? 0 : v * .6 + Math.abs(y - top) / Math.max(8, d) * .4; moved = n; top = y; }, { passive: true });
  const busy = () => performance.now() - moved < 140;
  const hold = () => phone.matches && performance.now() - moved < 150;      // điện thoại đang lướt: chữ gõ và lượt diễn lại chờ trang đứng
  const fast = () => hold() && v > .6;      // trang đang lao nhanh: thẻ mới hiện và số đếm chờ, trang vừa chậm lại là chạy, không để người xem thấy số 0
  const bar = (el, pc) => { el.style.transform = `translateX(${pc - 100}%)`; };      // thanh dài ra bằng cách trượt, không đổi bề rộng, nên không phải xếp lại trang mỗi khung hình
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ic = {
    up: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 10 4-4 4 4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ok: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="m3.5 8.5 3 3 6-6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M8 3l1.4 4.1L13.5 8.5 9.4 9.9 8 14 6.6 9.9 2.5 8.5l4.1-1.4zM15 11l.8 2.2L18 14l-2.2.8L15 17l-.8-2.2L12 14l2.2-.8z"/></svg>'
  };
  const cursor = (root, T, el, ms, click) => { let c = $(root, '.wx-cur'); if (!c) { c = document.createElement('i'); c.className = 'wx-cur'; c.innerHTML = '<svg viewBox="0 0 20 20" width="22" height="22"><path d="M4 2l11 8.5-5 .8 3 5.7-2.2 1-3-5.7L4 16z" fill="#111" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>'; c.style.transform = 'translate(-30px,260px)'; root.append(c); } T.at(() => { const a = root.getBoundingClientRect(), b = el.getBoundingClientRect(), k = a.width / root.offsetWidth || 1; c.style.transform = `translate(${(b.left - a.left + b.width * .6) / k}px,${(b.top - a.top + b.height * .55) / k}px)`; }, ms); if (click) T.at(() => { c.classList.remove('tap'); void c.offsetWidth; c.classList.add('tap'); click(); }, ms + 750); };
  const dk = () => document.documentElement.classList.contains('dark');
  const th = (d, l, alt) => `<img loading="lazy" decoding="async" data-dk="${d}" data-lt="${l}" src="${dk() ? d : l}" alt="${alt}" draggable="false">`;
  const img = n => `/assets/projects/${n}.jpg`;

  const CARDS = [
    /* 1. Màn hình app ATX, cuộn dọc */
    { span: 2, h: 470, m: 475, keep: true, html: () => `<div class="wx-phone"><div class="wx-phone-in">${th('/assets/projects/atx-app-home.webp', '/assets/projects/atx-app-home-light.webp', t('Trang chủ app ATX', 'ATX app home'))}</div></div>`,
      run(r, T) { const im = $(r, 'img'), go = () => { const d = im.offsetHeight - im.parentNode.offsetHeight; if (d > 0 && !reduce) im.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-d}px)` }], { duration: 8000, delay: 400, iterations: Infinity, direction: 'alternate', easing: 'cubic-bezier(.45,0,.25,1)' }); }; im.complete ? go() : im.onload = go; } },
    /* 2. Phiếu lệnh ATX */
    { span: 2, h: 470, m: 412, loop: 7500, say: true, html: () => `<div class="wx-card wx-ord"><div class="wx-hd"><b>BTCUSDT <i>Perp</i></b><span class="wx-pill">${t('Ký quỹ chéo', 'Cross')}</span></div><div class="wx-seg"><span class="on up" data-s="l">${t('Mua / Long', 'Long')}</span><span data-s="s">${t('Bán / Short', 'Short')}</span></div><label class="wx-f"><em>${t('Giá', 'Price')}</em><b>67,420.5</b><small>USDT</small></label><label class="wx-f"><em>${t('Khối lượng', 'Size')}</em><b data-sz></b><small>BTC</small></label><div class="wx-lev"><em>${t('Đòn bẩy', 'Leverage')}</em><div class="wx-track"><i data-lv></i></div><b data-lvn>10x</b></div><button class="wx-cta" data-go>${t('Mở lệnh Long', 'Open Long')}</button><div class="wx-fill" data-fill><span class="wx-dot up"></span><div><b>${t('Lệnh đã khớp', 'Order filled')}</b><small>Long BTCUSDT · 0.25 @ 67,420.5</small></div></div></div>`,
      run(r, T) { const sz = $(r, '[data-sz]'), lv = $(r, '[data-lv]'), ln = $(r, '[data-lvn]'), go = $(r, '[data-go]'), fl = $(r, '[data-fill]'); bar(lv, 30); type(sz, '0.25', T, 160); T.at(() => { bar(lv, 55); ln.textContent = '20x'; }, 1300); cursor(r, T, go, 1900, () => { go.classList.add('press'); T.at(() => { go.classList.remove('press'); go.classList.add('done'); go.innerHTML = ic.ok + ' ' + t('Đã gửi', 'Sent'); fl.classList.add('show'); }, 220); }); } },
    /* 3. Chỉ số kết quả */
    { span: 2, h: 470, m: 384, loop: 6500, html: () => `<div class="wx-card wx-kpi"><div class="wx-hd"><b>${t('Kết quả sản phẩm', 'Product impact')}</b><span class="wx-pill">2024–26</span></div>${[['Retention', 'ATX Trading', 35, '+', '%', 35], ['CSAT', 'ATX Trading', 4.8, '', '/5', 96], ['NPS', 'ATX Trading', 15, '+', '', 15], ['Adoption', 'Finpath AI', 36, '+', '%', 36]].map(([a, b, n, p, u, w]) => `<div class="wx-k"><div><b>${a}</b><small>${b}</small></div><strong data-n="${n}" data-p="${p}" data-u="${u}">${p}0${u}</strong><div class="wx-bar"><i data-w="${w}"></i></div></div>`).join('')}</div>`,
      run(r, T) { r.querySelectorAll('[data-n]').forEach((el, k) => { const n = +el.dataset.n, d = el.dataset.n.includes('.') ? 1 : 0; let s = 0; T.at(() => { const id = T.every(() => { if (fast()) return; s += 1 / 36; const v = Math.min(1, 1 - Math.pow(1 - s, 3)) * n; el.textContent = el.dataset.p + v.toFixed(d) + el.dataset.u; if (s >= 1) { clearInterval(id); el.textContent = el.dataset.p + n.toFixed(d) + el.dataset.u; } }, 25); const w = r.querySelectorAll('[data-w]')[k]; bar(w, w.dataset.w); }, k * 200); }); } },
    /* 4. Bảng giá VCBS */
    { span: 3, h: 470, m: 425, loop: 11000, html: () => `<div class="wx-card wx-board"><div class="wx-hd"><b>${t('Bảng giá', 'Price board')} · HOSE</b><span class="wx-pill live"><i></i>LIVE</span></div><div class="wx-row wx-th"><span>${t('Mã', 'Sym')}</span><span>${t('Giá', 'Price')}</span><span>+/-</span><span>${t('KL', 'Vol')}</span></div>${[['VCB', 94.2, 1.1], ['FPT', 128.5, 2.3], ['HPG', 26.1, -0.4], ['VNM', 66.8, 0.6], ['MWG', 61.3, -1.2], ['SSI', 33.7, 0.9]].map(([s, p, c]) => `<div class="wx-row" data-r><b>${s}</b><span data-p="${p}">${p.toFixed(1)}</span><span class="${c >= 0 ? 'up' : 'dn'}" data-c="${c}">${c >= 0 ? '+' : ''}${c.toFixed(1)}%</span><span class="mut" data-v>${(1.2 + c * .3).toFixed(1)}M</span></div>`).join('')}<div class="wx-match" data-m><span class="wx-dot up"></span>${t('Mua 100 VCB @ 94.3 · đã khớp', 'Buy 100 VCB @ 94.3 · matched')}</div></div>`,
      run(r, T) { const rows = [...r.querySelectorAll('[data-r]')]; T.every(() => { if (busy()) return; const row = rows[Math.floor(Math.random() * rows.length)], pe = $(row, '[data-p]'), ce = $(row, '[data-c]'), d = (Math.random() - .48) * .4, np = Math.max(1, +pe.dataset.p + d); pe.dataset.p = np; pe.textContent = np.toFixed(1); const nc = +ce.dataset.c + d / np * 100; ce.dataset.c = nc; ce.textContent = (nc >= 0 ? '+' : '') + nc.toFixed(1) + '%'; ce.className = nc >= 0 ? 'up' : 'dn'; row.classList.remove('fu', 'fd'); void row.offsetWidth; row.classList.add(d >= 0 ? 'fu' : 'fd'); }, 380); T.at(() => $(r, '[data-m]').classList.add('show'), 2600); } },
    /* 5. Biểu đồ nến kiểu Binance / TradingView: thống kê 24h, khung thời gian, MA, khối lượng, đường giá cuối, chạy trực tiếp */
    { span: 3, h: 470, m: 572, html: () => `<div class="wx-card wx-chart"><div class="wx-hd"><div class="wx-pair"><b>BTC/USDT</b><small>Bitcoin · ${t('Hợp đồng vĩnh cửu', 'Perpetual')}</small></div><div class="wx-px"><b data-px>102,646</b><small data-pc>+2.40%</small></div></div><div class="wx-stats"><div><small>${t('Cao 24h', '24h High')}</small><b data-hi>103,820</b></div><div><small>${t('Thấp 24h', '24h Low')}</small><b data-lo>99,410</b></div><div><small>${t('KL 24h (BTC)', '24h Vol (BTC)')}</small><b>38,214</b></div><div><small>${t('Tài trợ', 'Funding')}</small><b class="up">0.0100%</b></div></div><div class="wx-tfs" data-tfs>${['15m', '1H', '4H', '1D', '1W'].map((k, i) => `<button type="button"${i === 3 ? ' class="on"' : ''}>${k}</button>`).join('')}<span class="wx-ma"><i style="--c:#f0b90b"></i>MA7 <i style="--c:#8b5cf6"></i>MA25</span></div><div class="wx-plot"><svg viewBox="0 0 336 100" preserveAspectRatio="none" class="wx-cs"></svg><div class="wx-ax" data-ax></div><div class="wx-lp" data-lp><span data-lpv></span></div></div><div class="wx-xl"><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span></div></div>`,
      run(r, T) {
        const svg = $(r, 'svg'), ax = $(r, '[data-ax]'), lp = $(r, '[data-lp]'), lpv = $(r, '[data-lpv]'), px = $(r, '[data-px]'), pc = $(r, '[data-pc]'), N = 84;
        let vol = 3, R, c, p, base;
        const gen = () => { R = rnd(Date.now() % 9973 + 11); p = 100; c = []; for (let i = 0; i < N; i++) c.push(mk()); base = c[0][0]; };
        const mk = () => { const o = p, v = vol * (.6 + R() * .8), cl = o + (R() - .5) * v * 2 + (100 - o) * .035 + Math.sin(c.length / 9) * .4, h = Math.max(o, cl) + R() * v, l = Math.min(o, cl) - R() * v, q = 30 + R() * 60 + Math.abs(cl - o) * 14; p = cl; return [o, h, l, cl, q]; };
        const ma = (n, i) => { const a = c.slice(Math.max(0, i - n + 1), i + 1); return a.reduce((x, k) => x + k[3], 0) / a.length; };
        let lo = 0, hi = 0;
        const draw = () => {
          const mn = Math.min(...c.map(k => k[2])), mx = Math.max(...c.map(k => k[1])); lo += (mn - lo) * (lo ? .2 : 1); hi += (mx - hi) * (hi ? .2 : 1);
          const y = v => 4 + (hi - v) / (hi - lo || 1) * 68, w = 336 / N, vm = Math.max(...c.map(k => k[4]));
          let g = [0, 1, 2, 3, 4].map(i => `<line x1="0" x2="336" y1="${4 + i * 17}" y2="${4 + i * 17}" class="gl"/>`).join('');
          g += c.map((k, i) => { const up = k[3] >= k[0], x = i * w + w / 2; return `<g class="cd ${up ? 'up' : 'dn'}"><line x1="${x}" x2="${x}" y1="${y(k[1])}" y2="${y(k[2])}"/><rect x="${x - w * .34}" width="${w * .68}" y="${y(Math.max(k[0], k[3]))}" height="${Math.max(.5, Math.abs(y(k[0]) - y(k[3])))}"/><rect class="vb" x="${x - w * .34}" width="${w * .68}" y="${100 - k[4] / vm * 17}" height="${k[4] / vm * 17}"/></g>`; }).join('');
          const path = n => c.map((k, i) => `${i ? 'L' : 'M'}${i * w + w / 2} ${y(ma(n, i))}`).join(' ');
          g += `<path d="${path(7)}" class="ma" style="stroke:#f0b90b"/><path d="${path(25)}" class="ma" style="stroke:#8b5cf6"/>`;
          svg.innerHTML = g;
          const last = c[c.length - 1][3], up = last >= c[c.length - 1][0], pr = v => String(Math.round(v * 1026.46)).replace(/\B(?=(\d{3})+$)/g, ',');      // tự chấm phẩy: toLocaleString lần đầu làm khựng trang trên điện thoại

          ax.innerHTML = [0, 1, 2, 3, 4].map(i => `<span style="top:${4 + i * 17}%">${pr(hi - (hi - lo) * i / 4)}</span>`).join('');
          lp.style.top = y(last) + '%'; lp.className = 'wx-lp ' + (up ? 'up' : 'dn'); lpv.textContent = pr(last);
          $(r, '[data-hi]').textContent = pr(mx); $(r, '[data-lo]').textContent = pr(mn); px.textContent = pr(last); px.className = up ? 'up' : 'dn'; const d = (last - base) / base * 100; pc.textContent = (d >= 0 ? '+' : '') + d.toFixed(2) + '%'; pc.className = d >= 0 ? 'up' : 'dn';
        };
        gen(); draw(); let n = 0;
        T.every(() => { if (busy()) return; const k = c[c.length - 1]; k[3] += (R() - .47) * vol * .5; k[1] = Math.max(k[1], k[3]); k[2] = Math.min(k[2], k[3]); k[4] += R() * 3; if (++n % 6 === 0) { p = k[3]; c.push(mk()); c.shift(); base = c[0][0]; } draw(); }, 140);
        r.querySelectorAll('[data-tfs] button').forEach((b, i) => b.addEventListener('click', () => { r.querySelectorAll('[data-tfs] button').forEach(x => x.classList.toggle('on', x === b)); vol = [1.4, 2.2, 3, 3.6, 5][i]; lo = hi = 0; gen(); draw(); }));
      } },
    /* 6. Finpath AI: hội thoại đầy đủ, thẻ số liệu, nguồn, gợi ý và ô nhập */
    { span: 2, h: 560, m: 532, loop: 15000, say: true, html: () => `<div class="wx-card wx-ai"><div class="wx-hd"><b>${ic.spark} Finpath AI</b><span class="wx-pill">Insight</span></div><div class="wx-msg me" data-q></div><div class="wx-dots" data-d><i></i><i></i><i></i></div><div class="wx-msg bot" data-a></div><div class="wx-stk" data-k><div><b>VNM</b><small>Vinamilk · HOSE</small></div><svg viewBox="0 0 90 32" preserveAspectRatio="none"><path class="ln" d="M2 26 L14 22 L26 24 L38 16 L50 18 L62 9 L76 12 L88 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg><div class="wx-stk-r"><b>66.8</b><small class="up">+2.4%</small></div></div><div class="wx-src" data-s><span>Finpath Data</span><span>${t('Tin tức', 'News')}</span><span>BCTC Q3</span></div><div class="wx-sug" data-g><span>${t('So sánh với MCH', 'Compare with MCH')}</span><span>${t('Dòng tiền khối ngoại', 'Foreign flow')}</span><span>${t('Định giá P/E', 'P/E valuation')}</span></div><div class="wx-inp"><span data-i>${t('Hỏi về thị trường...', 'Ask about the market...')}</span><i>${ic.up}</i></div></div>`,
      run(r, T) { const q = $(r, '[data-q]'), d = $(r, '[data-d]'), a = $(r, '[data-a]'), k = $(r, '[data-k]'), s2 = $(r, '[data-s]'), g = $(r, '[data-g]'), inp = $(r, '[data-i]'); q.classList.add('show'); type(q, t('Vì sao VNM tăng hôm nay?', 'Why is VNM up today?'), T, 45, () => { d.classList.add('show'); T.at(() => { d.classList.remove('show'); a.classList.add('show'); type(a, t('VNM tăng 2,4% nhờ lợi nhuận quý 3 vượt dự báo, khối ngoại mua ròng 3 phiên liên tiếp.', 'VNM rose 2.4% after Q3 profit beat estimates, with foreign investors net buying for 3 sessions.'), T, 22, () => { k.classList.add('show'); const ln = $(k, '.ln'); if (!reduce) ln.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, easing: 'ease-out' }); T.at(() => s2.classList.add('show'), 400); T.at(() => g.classList.add('show'), 900); T.at(() => type(inp, t('So sánh với MCH', 'Compare with MCH'), T, 60), 2200); }); }, 1100); }); } },
    /* 7. EMR Vinmec */
    { span: 2, h: 400, m: 376, loop: 7000, say: true, html: () => `<div class="wx-card wx-emr"><div class="wx-hd"><div><b>Nguyễn V. A</b><small>34 · ${t('Nam', 'M')} · PID DEMO-0001</small></div><span class="wx-pill">${t('Chỉ định', 'Orders')}</span></div>${[[t('Tổng phân tích tế bào máu', 'Complete blood count'), t('Xét nghiệm', 'Lab test')], ['Real-time PCR', t('Xét nghiệm · cần phiếu vi sinh', 'Lab test · microbiology form')], [t('CT lồng ngực', 'Chest CT'), t('Chẩn đoán hình ảnh', 'Imaging')]].map(([a, b]) => `<div class="wx-rx" data-rx><span class="wx-chk">${ic.ok}</span><div><b>${a}</b><small>${b}</small></div></div>`).join('')}<button class="wx-cta" data-sv>${t('Xác nhận chỉ định (3)', 'Confirm order (3)')}</button></div>`,
      run(r, T) { r.querySelectorAll('[data-rx]').forEach((el, i) => T.at(() => el.classList.add('show'), 500 + i * 650)); const sv = $(r, '[data-sv]'); cursor(r, T, sv, 2600, () => { sv.classList.add('press'); T.at(() => { sv.classList.remove('press'); sv.classList.add('done'); sv.innerHTML = ic.ok + ' ' + t('Đã gửi 3 dịch vụ', '3 services sent'); }, 220); }); } },
    /* 8. Medlatec đặt lịch */
    { span: 2, h: 400, m: 324, loop: 6000, html: () => `<div class="wx-card wx-bk"><div class="wx-hd"><b>${t('Đặt lịch lấy mẫu', 'Book a sample visit')}</b><span class="wx-pill">Medlatec</span></div><div class="wx-chips">${[t('Xét nghiệm máu', 'Blood test'), t('Tổng quát', 'Check-up'), t('Siêu âm', 'Ultrasound')].map(s => `<span data-sv>${s}</span>`).join('')}</div><div class="wx-slots">${['08:00', '08:30', '09:00', '09:30', '10:00', '10:30'].map(s => `<span data-sl>${s}</span>`).join('')}</div><div class="wx-ok" data-ok><span class="wx-chk on">${ic.ok}</span><div><b>${t('Đã đặt lịch', 'Booked')}</b><small>${t('T7, 09:30 · lấy mẫu tận nơi', 'Sat, 09:30 · at-home sampling')}</small></div></div></div>`,
      run(r, T) { const sv = r.querySelectorAll('[data-sv]'), sl = r.querySelectorAll('[data-sl]'); cursor(r, T, sv[0], 300, () => sv[0].classList.add('on')); cursor(r, T, sl[3], 1900, () => { sl[3].classList.add('on'); T.at(() => $(r, '[data-ok]').classList.add('show'), 350); }); } },
    /* 9. Màn hình web Finpath */
    { span: 3, h: 400, m: 343, keep: true, html: () => `<div class="wx-browser"><div class="wx-bar2"><i></i><i></i><i></i><span>finpath.vn</span></div><div class="wx-bw">${th('/assets/projects/fp-web-chart.webp', '/assets/projects/fp-web-light.webp', t('Web Finpath: biểu đồ và danh sách theo dõi', 'Finpath web: chart and watchlist'))}</div></div>`,
      run(r, T) { const im = $(r, 'img'); if (!reduce) im.animate([{ transform: 'scale(1) translate(0,0)' }, { transform: 'scale(1.35) translate(-9%,-8%)' }], { duration: 7000, delay: 300, iterations: Infinity, direction: 'alternate', easing: 'cubic-bezier(.45,0,.2,1)' }); } },
    /* 10. Design System: bảng token chạy trực tiếp, chọn màu là cả bộ component đổi theo */
    { span: 3, h: 400, m: 331, html: () => `<div class="wx-card wx-ds"><div class="wx-hd"><div><b>Design System</b><small>${t('Token và thành phần', 'Tokens & components')}</small></div><span class="wx-pill">v2.0</span></div>
<div class="wx-ramp" data-ramp>${['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'].map(k => `<i data-k="${k}"></i>`).join('')}</div>
<div class="wx-read"><i data-sw></i><b data-hex>#0055FF</b><code data-tk>color/blue/600</code><span data-ct>AA · 5.6:1</span></div>
<div class="wx-mini"><div class="wx-aa"><b>Aa</b><span><em>${t('Thiết kế có hệ thống', 'Systematic design')}</em><small>Display 28 · Medium</small></span></div><div class="wx-cmp"><button class="wx-b1">${t('Mặc định', 'Default')}</button><button class="wx-b1 pr">${t('Nhấn', 'Pressed')}</button><div class="wx-tg on" data-tg><i></i></div><span class="wx-bdg">${t('Mới', 'New')}</span></div></div></div>`,
      run(r, T) {
        const card = $(r, '.wx-ds'), rampEl = $(r, '[data-ramp]'), cells = [...rampEl.children];
        const RS = [['Blue', '#0055ff'], ['Purple', '#6142dc'], ['Green', '#16a34a'], ['Amber', '#f59e0b'], ['Rose', '#e11d48']];
        const mix = (h, o, a) => { const n = parseInt(h.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255], t2 = o === 'w' ? 255 : 0; return '#' + c.map(v => Math.round(v + (t2 - v) * a).toString(16).padStart(2, '0')).join(''); };
        const ramp = b => [mix(b, 'w', .92), mix(b, 'w', .82), mix(b, 'w', .66), mix(b, 'w', .46), mix(b, 'w', .24), mix(b, 'w', .1), b, mix(b, 'k', .2), mix(b, 'k', .4), mix(b, 'k', .6)];
        const lum = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0); };
        const cr = h => (1.05 / (lum(h) + .05)).toFixed(1);
        let ri = 0, si = 6, step = 0, cols = ramp(RS[0][1]);
        const paint = () => { cols.forEach((c, i) => { cells[i].style.background = c; cells[i].classList.toggle('on', i === si); }); const c = cols[si], k = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'][si]; $(r, '[data-tk]').textContent = `color/${RS[ri][0].toLowerCase()}/${k}`; $(r, '[data-sw]').style.background = c; $(r, '[data-hex]').textContent = c.toUpperCase(); const x = cr(c); $(r, '[data-ct]').textContent = (x >= 7 ? 'AAA' : x >= 4.5 ? 'AA' : x >= 3 ? 'AA Large' : 'Fail') + ' · ' + x + ':1'; card.style.setProperty('--ac', c); card.style.setProperty('--on', lum(c) > .42 ? '#111' : '#fff'); };
        paint(); r.querySelectorAll('[data-sp]').forEach((e, i) => { e.style.width = '0px'; T.at(() => { e.style.width = e.dataset.sp * 1.6 + 'px'; }, 300 + i * 140); });
        const order = [6, 3, 8, 5, 7, 2, 6];
        T.every(() => { step++; if (step % order.length === 0) { ri = (ri + 1) % RS.length; cols = ramp(RS[ri][1]); } si = order[step % order.length]; paint(); }, 1100);
        const tg = $(r, '[data-tg]'); T.every(() => tg.classList.toggle('on'), 2400);
      } }
  ];

  let io, ro, near;
  /* Điện thoại và máy tính bảng: thẻ giữ khổ thiết kế rộng MW, cao c.m rồi thu nhỏ cả thẻ, xếp 2 hoặc 3 cột, thẻ sau vào cột đang ngắn nhất. */
  const MW = 300, GAP = 10, phone = matchMedia('(max-width: 959px)');
  function fit(wall, items) {
    if (!phone.matches) { items.forEach(el => { el.style.gridArea = ''; }); return; }
    const n = wall.clientWidth < 560 ? 2 : 3, z = (wall.clientWidth - GAP * (n - 1)) / n / MW, y = Array(n).fill(0);
    wall.style.setProperty('--z', z); wall.style.setProperty('--cols', n);
    items.forEach(el => {
      const h = Math.round(CARDS[el._i].m * z), c = y.indexOf(Math.min(...y));
      el.style.gridArea = `${y[c] + 1} / ${c + 1} / span ${h} / span 1`;
      y[c] += h + GAP;
    });
  }

  function build(wall) {
    wall.innerHTML = ''; wall.style.aspectRatio = 'auto';
    const items = CARDS.map((c, i) => {
      const el = document.createElement('div'); el.className = 'wx'; el.style.setProperty('--span', c.span); el.style.setProperty('--h', c.h + 'px'); el.style.setProperty('--m', c.m + 'px'); el._i = i;
      el.innerHTML = `<div class="wx-body"></div>`;
      const body = $(el, '.wx-body'), T = mkT();
      const again = () => hold() ? T.at(again, 200) : play();
      const run = () => { c.run(body, T); if (c.loop) T.at(again, c.loop); };
      const play = () => { T.stop(); body.innerHTML = c.html(); el._made = dk(); run(); };
      const film = go => body.getAnimations({ subtree: true }).forEach(x => x[go]());
      // thẻ ảnh (keep): ra khỏi màn hình thì dừng, quay lại thì chạy tiếp, không dựng lại nên ảnh không nháy
      el._play = () => { clearTimeout(el._wait); el._bare = false; play(); };
      el._set = () => { if (!c.keep && !el._bare || el._made !== dk()) { T.stop(); body.innerHTML = c.html(); el._made = dk(); el._bare = true; } };      // dựng thẻ ở trạng thái đầu, chưa diễn
      el._fill = () => { if (el._made === undefined) el._set(); };
      el._enter = () => { if (!c.keep || el._made !== dk() || el._bare) { const ready = el._bare && el._made === dk(); el._bare = false; if (ready || c.keep && el._made === dk()) run(); else play(); } else film('play'); };
      el._stop = () => { T.stop(); if (c.keep) film('pause'); }; wall.append(el); if (window.Lang) Lang.box(body, () => el._made === undefined ? '' : c.html()); return el;
    });
    if (window.Lang) Lang.on(() => items.forEach(el => { if (el._on && CARDS[el._i].say) el._play(); }));      // đổi ngôn ngữ: chữ trong thẻ đổi tại chỗ; thẻ nào tự gõ chữ (say) thì diễn lại từ đầu bằng tiếng mới
    if (ro) ro.disconnect();
    let w = 0; ro = new ResizeObserver(() => { if (wall.clientWidth !== w) { w = wall.clientWidth; fit(wall, items); } }); ro.observe(wall); fit(wall, items);
    // điện thoại đang lao nhanh: thẻ hiện sẵn nội dung nhưng đứng yên, trang chậm lại mới diễn, nên lướt qua đây không bị khựng
    const start = el => { clearTimeout(el._wait); if (!el._on) return; if (fast()) { el._set(); el._wait = setTimeout(() => start(el), 60); } else el._enter(); };
    if (io) io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target;
      el.classList.toggle('off', !e.isIntersecting);
      if (!e.isIntersecting) { clearTimeout(el._wait); el._stop(); el._on = false; return; }
      if (el._on) return; el._on = true; start(el);
      if (el._seen) return; el._seen = true; el.classList.add('in');
      if (!reduce && phone.matches) el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });      // điện thoại: hiện nhanh, không làm nhoè cho nhẹ máy
      else if (!reduce) el.animate([{ opacity: 0, transform: 'translateY(36px) scale(.96)', filter: 'blur(10px)' }, { opacity: 1, transform: 'translateY(-4px) scale(1.005)', filter: 'blur(0)', offset: .75 }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 900, delay: (el._i % 3) * 110, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    }), { threshold: .04 });
    items.forEach(el => io.observe(el));
    // gần tới phần này thì dựng sẵn nội dung các thẻ, lướt nhanh không gặp ô trống. Lúc mới mở trang thì chờ màn hình đầu hiện xong đã, không tranh đường truyền với nó
    if (near) near.disconnect(); near = new IntersectionObserver(es => { if (es[0].isIntersecting) { near.disconnect(); let k = 0; const fill = () => { const el = items[k++]; if (!el) return; if (el.isConnected) el._fill(); phone.matches ? requestAnimationFrame(fill) : fill(); };      /* điện thoại: mỗi khung hình dựng một thẻ, không dồn cả mười thẻ vào một lúc */ document.getElementById('loader') && !document.body.classList.contains('loaded') ? document.addEventListener('site:ready', () => setTimeout(fill, 300), { once: true }) : fill(); } }, { rootMargin: '900px 0px' }); near.observe(wall);
    if (!wall._thm) { wall._thm = new MutationObserver(() => items.forEach(el => { if (el._on && el.querySelector('[data-dk]')) el._play(); })); wall._thm.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); }
  }

  window.buildWall = build;
})();
