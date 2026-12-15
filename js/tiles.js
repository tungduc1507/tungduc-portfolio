/* ==========================================================================
   "Wall" of micro components shown under the intro statement
   Each tile: [x, y, w, h, builder] on a 998 × 2220 board; builder(el) fills & animates it.
   ========================================================================== */
(function () {
  const W = 998, H = 2220;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const tween = (ms, fn, done) => { const s = performance.now(); let id; const f = n => { const t = Math.min(1, (n - s) / ms); fn(t); if (t < 1) id = requestAnimationFrame(f); else done && done(); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); };
  const replayBtn = `<button class="replay" type="button" aria-label="Replay"><svg class="i"><use href="#i-replay"/></svg></button>`;
  const timers = new WeakMap();
  const track = (el, fn) => { (timers.get(el) || timers.set(el, []).get(el)).push(fn); };
  const cleanup = el => { (timers.get(el) || []).forEach(f => f()); timers.set(el, []); };
  const later = (el, ms, fn) => { const id = setTimeout(fn, ms); track(el, () => clearTimeout(id)); };

  /* 1 — receipt printer */
  function receipt(el) {
    el.innerHTML = `${replayBtn}<div class="t-pad"><div style="display:flex;justify-content:space-between;font-size:11px"><span>Quán Góc Phố</span><span class="muted">Kéo xuống để xé</span></div>
      <div class="rc-stage"><div class="rc-slot"></div><div class="rc-paper" style="--p:0">
        <h6>QUÁN GÓC PHỐ</h6><div class="c">Số 14 · 22/04</div><div class="c">Đơn #4812</div><hr>
        <div class="r"><span>1 × Cà phê sữa</span><span>4.00</span></div><div class="r"><span>1 × Bánh sừng bò</span><span>3.80</span></div>
        <div class="r"><span>2 × Sữa yến mạch</span><span>2.80</span></div><div class="r"><span>1 × Bánh chuối</span><span>2.20</span></div><hr>
        <div class="r"><span>Tạm tính</span><span>12.80</span></div><div class="r"><span>Thuế 8%</span><span>1.02</span></div><div class="r"><b>Tổng</b><b>$13.82</b></div><hr>
        <div class="c" style="font-size:18px;letter-spacing:2px;transform:scaleY(1.6);margin:8px 0">▌▎▍▌▏▎▌▍▎▌▏▍▌▎</div><div class="c">Cảm ơn, hẹn gặp lại!</div></div></div>
      <div style="display:flex;justify-content:center;margin-top:12px"><button class="pill-btn tear" type="button">Xé hóa đơn</button></div></div>`;
    const paper = el.querySelector('.rc-paper'); const btn = el.querySelector('.tear');
    const print = () => { paper.style.transition = 'none'; paper.style.opacity = 1; paper.style.transform = ''; paper.style.setProperty('--p', 0); btn.disabled = false;
      track(el, tween(2800, t => paper.style.setProperty('--p', ease(t) * 78))); };
    btn.onclick = () => { btn.disabled = true; paper.style.transition = 'transform .6s cubic-bezier(.4,0,.2,1), opacity .5s .1s'; paper.style.transform = 'translate(46%,40%) rotate(14deg)'; paper.style.opacity = 0; later(el, 1400, print); };
    print();
  }

  /* 2 — storage gauge */
  function gauge(el) {
    el.innerHTML = `${replayBtn}<div class="t-pad"><div style="display:flex;align-items:center;justify-content:space-between"><span style="display:flex;align-items:center;gap:8px;font-size:12px"><svg class="i s14 muted"><use href="#i-layers"/></svg>Bộ nhớ</span><span class="badge">Ổn định</span></div>
      <div class="gauge"><div class="disc"><div class="water" style="--lvl:0"></div><div class="water w2" style="--lvl:0"></div></div>
      <svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" stroke="var(--fg-10)"/><circle class="arc" cx="50" cy="50" r="46" stroke="var(--foreground)" stroke-dasharray="289" stroke-dashoffset="289"/></svg>
      <div class="num"><b>0%</b><span class="muted" style="font-size:10px">0 GB trống</span></div></div>
      <div style="display:flex;justify-content:space-between;font-size:10px" class="muted"><span>Đã dùng<br><b style="color:var(--foreground);font-weight:500">30.6 GB</b></span><span style="text-align:right">Tổng<br><b style="color:var(--foreground);font-weight:500">128 GB</b></span></div>
      <div style="margin-top:auto;display:flex;justify-content:center"><button class="pill-btn" type="button">Quản lý bộ nhớ</button></div></div>`;
    const waters = el.querySelectorAll('.water'), arc = el.querySelector('.arc'), num = el.querySelector('.num b'), free = el.querySelector('.num span');
    const to = 72;
    track(el, tween(2200, t => { const v = ease(t) * to; waters.forEach(w => w.style.setProperty('--lvl', v)); arc.style.strokeDashoffset = 289 * (1 - v / 100); num.textContent = Math.round(v) + '%'; free.textContent = (128 * (1 - v / 100)).toFixed(1) + ' GB trống'; }));
  }

  /* 3 — OTP vault */
  function otp(el) {
    el.innerHTML = `${replayBtn}<div class="t-pad"><div style="text-align:center;font-size:13px;font-weight:500">Nhập mã</div><div class="muted" style="text-align:center;font-size:9.5px;line-height:13px;margin-top:4px">Mã đã gửi tới email của bạn. Nhập mã để xác minh.</div>
      <div class="otp-sphere"><canvas></canvas></div><div class="otp-slots">${'<i></i>'.repeat(6)}</div>
      <div style="display:flex;justify-content:space-between;font-size:9.5px;margin-top:10px" class="muted"><span>Gửi lại sau 0:30</span><span style="color:var(--foreground)">Dán mã</span></div></div>`;
    FX.sphere(el.querySelector('canvas'), { n: 420, dot: 1.3, speed: .3, tilt: .25 });
    const slots = [...el.querySelectorAll('.otp-slots i')]; let i = 0; const code = '482913';
    const type = () => { if (i < 6) { slots[i].textContent = code[i]; slots[i].classList.add('on'); i++; later(el, 520, type); } else later(el, 2200, () => { slots.forEach(s => { s.textContent = ''; s.classList.remove('on'); }); i = 0; later(el, 700, type); }); };
    later(el, 900, type);
  }

  /* 4 — forecast line chart */
  function forecast(el) {
    const pts = [38, 52, 47, 63, 58, 72, 66, 78, 74, 86], fc = [86, 92, 99, 104, 112];
    const X = (i, n = 14) => 20 + i * (460 / n), Y = v => 170 - v * 1.35;
    const solid = pts.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' ');
    const dash = fc.map((v, i) => `${i ? 'L' : 'M'}${X(i + 9)} ${Y(v)}`).join(' ');
    const band = `M${X(9)} ${Y(86)} ` + fc.map((v, i) => `L${X(i + 9)} ${Y(v + (i) * 3.2)}`).join(' ') + ' ' + fc.map((v, i) => `L${X(13 - i)} ${Y(fc[4 - i] - (4 - i) * 3.2)}`).join(' ') + ' Z';
    el.innerHTML = `${replayBtn}<div class="t-pad" style="gap:10px"><div style="font-size:11px;line-height:15px" class="muted">Với tốc độ này sẽ chạm ngân sách vào <span style="color:var(--foreground)">24/09</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px"><div class="stat"><small>Thực tế</small><b>32.3M</b></div><div class="stat"><small>Dự báo</small><b>39.9M</b></div><div class="stat red"><small>Vượt ngân sách</small><b>$780</b></div></div>
      <div style="flex:1;min-height:0"><svg class="chart-svg" viewBox="0 0 500 190" preserveAspectRatio="none">
        <line x1="20" x2="490" y1="${Y(98)}" y2="${Y(98)}" stroke="var(--fg-40)" stroke-dasharray="3 4"/><text x="22" y="${Y(98) - 5}" font-size="9" fill="var(--muted-foreground)">Ngân sách</text>
        <path d="${band}" fill="rgb(255 35 87 / .12)" class="rng" style="opacity:0;transition:opacity 1s 1.8s"/>
        <path class="draw" style="--len:640" d="${solid}" fill="none" stroke="var(--foreground)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="draw" style="--len:300;animation-delay:1.8s" d="${dash}" fill="none" stroke="#ff667f" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>
      </svg></div>
      <div style="display:flex;gap:12px;font-size:9px" class="muted"><span>● Thực tế</span><span style="color:#ff667f">● Dự báo</span><span>● Khoảng có thể</span><span>● Ngân sách</span></div></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { const r = el.querySelector('.rng'); r && (r.style.opacity = 1); }));
  }

  /* 5 — candlesticks */
  function candles(el) {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let p = 60; const cs = Array.from({ length: 30 }, () => { const o = p, c = o + (rnd() - .46) * 9; const hi = Math.max(o, c) + rnd() * 4, lo = Math.min(o, c) - rnd() * 4; p = c; return { o, c, hi, lo }; });
    const min = Math.min(...cs.map(c => c.lo)), max = Math.max(...cs.map(c => c.hi));
    const Y = v => 150 - (v - min) / (max - min) * 130;
    const bars = cs.map((c, i) => { const x = 14 + i * 15.2, up = c.c >= c.o, col = up ? '#00d294' : '#ff667f'; return `<g class="cd" style="transform-origin:${x}px 150px;animation:lane-in .9s var(--ease-out) both;animation-delay:${i * 45}ms"><line x1="${x}" x2="${x}" y1="${Y(c.hi)}" y2="${Y(c.lo)}" stroke="${col}" stroke-width="1.2"/><rect x="${x - 4}" y="${Y(Math.max(c.o, c.c))}" width="8" height="${Math.max(2, Math.abs(Y(c.o) - Y(c.c)))}" rx="1.5" fill="${col}"/></g>`; }).join('');
    el.innerHTML = `${replayBtn}<div class="t-pad" style="gap:8px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-size:12px;font-weight:500">ACME · Daily</div><div class="muted" style="font-size:10px">30 phiên gần nhất</div></div>
      <div style="text-align:right"><div style="font-size:15px;font-weight:500">$211.99</div><div style="font-size:10px;color:#00d294">+2.4%</div></div></div>
      <div style="flex:1;min-height:0"><svg class="chart-svg" viewBox="0 0 480 160" preserveAspectRatio="none">${[40, 80, 120].map(y => `<line x1="0" x2="480" y1="${y}" y2="${y}" stroke="var(--fg-6)"/>`).join('')}${bars}</svg></div></div>`;
  }

  /* 6 — agent lanes */
  function agents(el) {
    el.innerHTML = `${replayBtn}<div class="t-pad" style="gap:10px"><div style="display:flex;justify-content:space-between;font-size:11px"><span style="display:flex;gap:6px;align-items:center"><svg class="i s14"><use href="#i-sparkles"/></svg>3 agent đang chạy · <span class="clock">0.0s</span></span><span class="muted">Trực tiếp</span></div>
      <div class="bubble" style="align-self:flex-end;background:var(--foreground);color:var(--background)">Nên mở cơ sở tiếp theo ở đâu?</div>
      <div style="margin-top:4px">${[['Nghiên cứu', 4, 38, 0], ['Phân tích', 22, 46, .35], ['Soạn thảo', 50, 44, .7]].map(([n, l, w, d]) => `<div class="lane"><span class="muted">${n}</span><div class="track"><div class="bar run" style="--l:${l};--w:${w};--d:${d}s"></div></div></div>`).join('')}</div>
      <div class="bubble" style="margin-top:auto;font-size:12px;line-height:18px;opacity:0;transform:translateY(8px);transition:all .8s 3.2s var(--ease-out)" data-ans>Nên mở ở <b>Quận 7</b>: nhiều hội viên trong bán kính 10 phút đi bộ, giá thuê thấp, chưa có cơ sở nào trong 2 km. Đã soạn bản tóm tắt một trang.</div></div>`;
    const clock = el.querySelector('.clock'); track(el, tween(4200, t => clock.textContent = (t * 4.2).toFixed(1) + 's'));
    requestAnimationFrame(() => requestAnimationFrame(() => { const a = el.querySelector('[data-ans]'); a.style.opacity = 1; a.style.transform = 'none'; }));
  }

  /* 7 — switches */
  function switches(el) {
    const rows = [['Nhắc đến', 1], ['Phản hồi', 0], ['Tóm tắt tuần', 1], ['Tin sản phẩm', 0], ['Cảnh báo bảo mật', 1]];
    el.innerHTML = `${replayBtn}<div class="t-pad"><div style="font-size:13px;font-weight:500;margin-bottom:8px">Thông báo</div>${rows.map(([n, on]) => `<div class="row-between"><span>${n}</span><button class="switch ${on ? 'on' : ''}" type="button" role="switch" aria-checked="${!!on}" aria-label="${n}"></button></div>`).join('')}</div>`;
    el.querySelectorAll('.switch').forEach(s => s.onclick = () => { s.classList.toggle('on'); s.setAttribute('aria-checked', s.classList.contains('on')); });
  }

  /* 8 — player */
  function player(el) {
    el.innerHTML = `${replayBtn}<div class="t-pad" style="gap:10px"><div style="display:flex;gap:12px;align-items:center"><div style="width:52px;height:52px;border-radius:12px;background:linear-gradient(135deg,#6366f1,#ec4899);flex:none"></div><div><div style="font-size:13px;font-weight:500">Chuyến đêm</div><div class="muted" style="font-size:10px">Nhạc nền</div></div></div>
      <div class="eq">${Array.from({ length: 22 }, (_, i) => `<i style="animation-delay:${-i * .13}s;animation-duration:${.7 + (i % 5) * .15}s"></i>`).join('')}</div>
      <div class="slider" style="--v:0%"><i></i><b></b></div><div style="display:flex;justify-content:space-between;font-size:9px" class="muted"><span class="cur">0:00</span><span>3:42</span></div></div>`;
    const sl = el.querySelector('.slider'), cur = el.querySelector('.cur'); const run = () => track(el, tween(30000, t => { sl.style.setProperty('--v', (t * 100) + '%'); const s = Math.floor(t * 222); cur.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); })); run();
  }

  /* 9 — command palette */
  function palette(el) {
    const items = [['Tạo dự án mới', '⌘N'], ['Tìm component', '⌘K'], ['Đổi giao diện', '⌘T'], ['Mời đồng đội', '⌘I'], ['Mở cài đặt', '⌘,']];
    el.innerHTML = `${replayBtn}<div class="t-pad" style="padding:5%"><div style="display:flex;align-items:center;gap:8px;height:34px;border-radius:10px;background:var(--fg-4);padding:0 10px;font-size:11px" class="muted"><svg class="i s14"><use href="#i-search"/></svg>Gõ một lệnh…</div>
      <div style="margin-top:8px;display:grid;gap:2px">${items.map(([n, k], i) => `<div class="cmd" style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:9px;font-size:11px;transition:background-color .25s">${n}<span class="muted mono" style="font-size:9.5px">${k}</span></div>`).join('')}</div></div>`;
    const rows = [...el.querySelectorAll('.cmd')]; let i = 0; const hl = () => { rows.forEach((r, j) => r.style.background = j === i ? 'var(--fg-6)' : ''); i = (i + 1) % rows.length; };
    hl(); const id = setInterval(hl, 1300); track(el, () => clearInterval(id));
    rows.forEach((r, j) => r.onmouseenter = () => { i = j; hl(); });
  }

  /* 10 — slider */
  function slider(el) {
    el.innerHTML = `${replayBtn}<div class="t-pad" style="justify-content:center;gap:14px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>Âm lượng</span><b class="val" style="font-weight:500">40</b></div><div class="slider" style="--v:40%;cursor:pointer;touch-action:none"><i></i><b></b></div></div>`;
    const s = el.querySelector('.slider'), v = el.querySelector('.val'); const set = e => { const r = s.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); s.style.setProperty('--v', p * 100 + '%'); v.textContent = Math.round(p * 100); };
    s.onpointerdown = e => { s.setPointerCapture(e.pointerId); set(e); s.onpointermove = set; }; s.onpointerup = () => { s.onpointermove = null; };
  }

  /* 11 — kanban */
  function kanban(el) {
    el.innerHTML = `${replayBtn}<div class="t-pad" style="padding:5%"><div style="font-size:12px;font-weight:500">Bảng công việc</div><div class="kan">${[['Cần làm', 3], ['Đang làm', 2], ['Xong', 3]].map(([n, c], k) => `<div><small>${n}</small>${Array.from({ length: c }, (_, i) => `<i style="animation-delay:${-(i + k) * .7}s"></i>`).join('')}</div>`).join('')}</div></div>`;
  }

  /* 12 — pricing */
  function pricing(el) {
    el.innerHTML = `${replayBtn}<div class="t-pad" style="gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:13px;font-weight:500">Pro</span><span class="seg" style="padding:2px;font-size:10px"><button type="button" class="on" data-p="m" style="height:22px;padding:0 10px;font-size:10px">Tháng</button><button type="button" data-p="y" style="height:22px;padding:0 10px;font-size:10px">Năm</button></span></div>
      <div style="display:flex;align-items:baseline;gap:4px"><span style="font-size:44px;line-height:1;font-weight:500;letter-spacing:-.05em">$<b class="amt" style="font-weight:500">12</b></span><span class="muted">/ tháng</span></div>
      <ul style="display:grid;gap:9px;font-size:12px">${['Không giới hạn dự án', 'Hỗ trợ ưu tiên', 'Tên miền riêng', 'Thống kê nhóm', 'Dùng thử tính năng sớm'].map(f => `<li style="display:flex;gap:8px;align-items:center"><svg class="i s14" style="color:#00d294"><use href="#i-check"/></svg>${f}</li>`).join('')}</ul>
      <div style="margin-top:auto"><button class="pill-btn" type="button" style="width:100%;height:40px;background:var(--foreground);color:var(--background)">Nâng cấp</button></div></div>`;
    const amt = el.querySelector('.amt'); const btns = el.querySelectorAll('[data-p]');
    btns.forEach(b => b.onclick = () => { btns.forEach(x => x.classList.toggle('on', x === b)); const to = b.dataset.p === 'y' ? 9 : 12, from = +amt.textContent; tween(500, t => amt.textContent = Math.round(from + (to - from) * ease(t))); });
  }

  /* 13 — toasts */
  function toasts(el) {
    const list = [['Đã lưu vào bản nháp', 'Vừa xong'], ['Triển khai xong', 'prod · 42s'], ['3 đồng đội đã tham gia', 'Nhóm thiết kế']];
    el.innerHTML = `${replayBtn}<div class="t-pad" style="padding:5%;gap:8px;justify-content:center" data-stack></div>`;
    const st = el.querySelector('[data-stack]'); let k = 0;
    const add = () => { const [a, b] = list[k % 3]; k++; const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span class="dot"><svg class="i s14" style="width:12px;height:12px"><use href="#i-check"/></svg></span><span style="flex:1"><b style="font-weight:500">${a}</b><br><span class="muted" style="font-size:10px">${b}</span></span>`; st.append(t); while (st.children.length > 3) st.firstChild.remove(); };
    add(); later(el, 700, add); later(el, 1400, add); const id = setInterval(add, 2600); track(el, () => clearInterval(id));
  }

  const TILES = [
    [0, 0, 324, 460, receipt], [336, 0, 326, 460, gauge], [674, 0, 324, 460, otp],
    [0, 476, 494, 400, forecast], [506, 476, 492, 400, candles], [0, 892, 998, 420, agents],
    [0, 1328, 241, 388, switches], [253, 1328, 319, 236, player], [584, 1328, 414, 276, palette],
    [253, 1576, 241, 140, slider], [506, 1616, 492, 284, kanban], [0, 1728, 494, 480, pricing], [506, 1926, 492, 282, toasts],
  ];

  window.buildWall = function (wall) {
    wall.style.aspectRatio = `${W} / ${H}`;
    wall.innerHTML = '';
    TILES.forEach(([x, y, w, h, fn]) => {
      const el = document.createElement('div'); el.className = 'tile';
      el.style.cssText = `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`;
      wall.append(el);
      const run = () => { cleanup(el); fn(el); const r = el.querySelector('.replay'); r && (r.onclick = run); };
      let started = false;
      new IntersectionObserver((es, ob) => { if (es[0].isIntersecting && !started) { started = true; run(); ob.disconnect(); } }, { threshold: .25 }).observe(el);
    });
  };
})();
