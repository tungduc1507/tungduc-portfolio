/* ==========================================================================
   Main behaviour: loader, header, hero, carousel, work (showcase/grid/deck),
   experiments, about, footer, chat.
   ========================================================================== */
(function () {
  'use strict';
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // hoạt ảnh chạy mãi (mây đầu trang, sóng và ánh kim trong nút, vòng xoay trong thẻ): khuất thì nghỉ, sắp hiện lại thì chạy tiếp. Không nghỉ thì lúc lướt máy vẫn phải tính cho cả những thứ không ai thấy
  const restIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('rest', !e.isIntersecting)), { rootMargin: '300px 0px' });
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ic = (n, c = '') => `<svg class="i ${c}"><use href="#i-${n}"/></svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isDark = () => root.classList.contains('dark');

  /* ------------------------------------------------------------------ static text
     Lang.html, Lang.on (js/content.js): chữ dựng từ nội dung đi qua hai hàm này thì bấm EN | VI là đổi ngay tại chỗ */
  Lang.on(() => {
    $('#logosLabel').textContent = S.logosLabel;
    $('#resumeCta').href = $('#fCv').href = S.resume.href; $('#resumeLabel').textContent = $('#fCv').textContent = S.resume.label;
    $('#creditName').textContent = S.fullName; $('#aboutKick').textContent = S.about.kick; $('#aboutH').textContent = S.about.h;
  }, true);
  $('#fMail').href = 'mailto:' + S.email; $('#fIn').href = S.linkedin; $('#giant').textContent = S.brand;
  Lang.html($('#aboutP'), () => S.about.p.map(p => `<p>${esc(p)}</p>`).join(''));

  /* ------------------------------------------------------------------ progressive blur edges */
  (function edges() {
    const blurs = matchMedia('(max-width: 767px)').matches ? [2, 9] : [.8, 2.5, 6, 11];      // mỗi lớp mờ phải tính lại ở mọi khung hình khi cuộn: điện thoại dùng hai lớp
    [['#edgeTop', 'to bottom'], ['#edgeBottom', 'to top']].forEach(([sel, dir]) => {
      const host = $(sel);
      host.innerHTML = blurs.map((b, i) => {
        const end = 100 - i * (blurs.length < 3 ? 36 : 15), m = `linear-gradient(${dir}, #000 0%, #000 ${Math.max(0, end - 22)}%, transparent ${end}%)`;
        return `<div style="backdrop-filter:blur(${b}px);-webkit-backdrop-filter:blur(${b}px);-webkit-mask-image:${m};mask-image:${m}"></div>`;
      }).join('');
    });
  })();

  /* ------------------------------------------------------------------ loader: the camera drawn in Figma + progress
     The vector from the Figma file is turned into an alpha mask (assets/camera/line.webp), so the lines take the theme colour.
     Like the keyboard it replaces: the lines near the pointer light up, a ghost light wanders over the camera when nobody
     is touching it, the camera leans toward the pointer, and a click flashes every line. */
  function buildCamera(host) {
    host.innerHTML = '<div class="cm-stage"><i class="cm-line"></i><div class="cm-lit"><i class="cm-line cm-hi"></i></div></div>';
    const stage = host.firstChild, lit = stage.querySelector('.cm-lit'), reduceM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const url = `url("${new URL('assets/camera/line.webp', document.baseURI).href}")`; stage.style.setProperty('--m', url);
    const blobs = [{ x: -999, y: -999, a: 0, ta: 0 }, { x: 0, y: 0, a: 0, ta: 0, t: 0 }, { x: 0, y: 0, a: 0, ta: 0, t: 0 }];
    let rect = stage.getBoundingClientRect(), nx = 0, ny = 0, tx = 0, ty = 0, flash = 0, dead = false, lastMove = -1e9, last = performance.now(), raf = 0;
    const upd = () => { rect = stage.getBoundingClientRect(); };
    addEventListener('resize', upd, { passive: true });
    const move = e => { lastMove = performance.now(); rect = stage.getBoundingClientRect(); const b = blobs[0]; b.x = e.clientX - rect.left; b.y = e.clientY - rect.top; b.ta = 1; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; };
    const down = () => { flash = 1; };
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', down, { passive: true });
    const tick = now => {
      if (dead) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const idle = now - lastMove > 900, W = rect.width || 1, H = rect.height || 1;
      blobs[0].ta = idle ? 0 : blobs[0].ta;
      if (idle && !reduceM) {                                              // ghost lights, like the ghost typist
        tx = .55 * Math.sin(now * .00045); ty = .35 * Math.cos(now * .0006);
        for (const g of blobs.slice(1)) { if (now > g.t) { g.x = W * (.12 + Math.random() * .76); g.y = H * (.12 + Math.random() * .76); g.ta = .85; g.t = now + 380 + Math.random() * 520; setTimeout(() => { g.ta = 0; }, 230); } }
      } else for (const g of blobs.slice(1)) g.ta = 0;
      for (const b of blobs) b.a += (b.ta - b.a) * (1 - Math.exp(-(b.ta > b.a ? 18 : 7) * dt));
      const R = Math.round(W * .17), gr = blobs.filter(b => b.a > .01).map(b => `radial-gradient(circle ${R}px at ${b.x.toFixed(0)}px ${b.y.toFixed(0)}px, rgba(0,0,0,${b.a.toFixed(2)}) 0, rgba(0,0,0,${(b.a * .55).toFixed(2)}) 45%, transparent 100%)`);
      const g = gr.length ? gr.join(',') : 'linear-gradient(transparent, transparent)'; lit.style.webkitMaskImage = g; lit.style.maskImage = g;
      const ez = 1 - Math.exp(-4 * dt); nx += (tx - nx) * ez; ny += (ty - ny) * ez; flash *= Math.exp(-5 * dt);
      stage.style.transform = `perspective(1100px) rotateY(${(nx * 4).toFixed(2)}deg) rotateX(${(-ny * 2.5).toFixed(2)}deg)`;
      stage.style.setProperty('--fl', Math.min(1, flash).toFixed(2));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return { stop() { dead = true; cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('resize', upd); } };
  }

  const loader = (function () {
    const root = $('#loader');
    // nhảy từ trang khác về (index.html gắn no-intro): bỏ hẳn màn mở đầu
    if (document.documentElement.classList.contains('no-intro')) {
      root.remove(); document.body.classList.add('loaded'); window.releaseLoader = () => { };
      const fire = () => document.dispatchEvent(new Event('site:ready'));
      return void (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fire, { once: true }) : setTimeout(fire, 0));
    }
    const kb = buildCamera($('#loaderKb')), fill = $('#loaderFill'), num = $('#loaderNum');
    // ready = DOM parsed + the headline font loaded (capped at 1s so a slow network can't hold the page)
    const dcl = document.readyState === 'loading' ? new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true })) : Promise.resolve();
    const font = document.fonts ? Promise.race([document.fonts.load('600 42px "TikTok Sans"').catch(() => { }), new Promise(r => setTimeout(r, 1000))]) : Promise.resolve();
    const HOLD = new URLSearchParams(location.search).has('holdloader');
    const MIN_MS = +(new URLSearchParams(location.search).get('loadms') || 700);   // minimum time the loader stays up (ms); ?loadms=N overrides it for testing   // ?holdloader keeps the loader up so it can be inspected
    window.releaseLoader = () => leave();
    let ready = false, r = 0, raf = 0, gone = false; const t0 = performance.now(); let lastT = t0;
    Promise.all([dcl, font]).then(() => { ready = true; });
    document.documentElement.style.overflow = 'hidden';
    const leave = () => {
      if (gone) return; gone = true; cancelAnimationFrame(raf); kb.stop();
      fill.style.transform = 'scaleX(1)'; num.textContent = '100'; root.classList.add('leaving'); document.documentElement.style.overflow = '';
      document.body.classList.add('loaded'); document.dispatchEvent(new Event('site:ready'));
      setTimeout(() => root.remove(), reduce ? 220 : 370);
    };
    const tick = now => {
      const s = now - t0, dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
      const go = ready && s >= MIN_MS * .45, target = go ? 100 : Math.min(90, s / (MIN_MS * .45) * 90);
      r += (target - r) * (1 - Math.exp(-13 * dt));                      // time-based, so the loader takes the same time at any frame rate
      if (go && (r > 99.4 || s >= MIN_MS) && !HOLD) return leave();
      fill.style.transform = `scaleX(${(r / 100).toFixed(4)})`; num.textContent = String(Math.round(r)).padStart(3, '0');
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    if (!HOLD) setTimeout(leave, MIN_MS + 4000);                                            // absolute failsafe
  })();

  /* ------------------------------------------------------------------ theme */
  (function theme() {
    const btn = $('#themeBtn');
    const apply = dark => { root.classList.toggle('dark', dark); try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { } $('meta[name=theme-color]').content = dark ? '#0a0a0a' : '#ffffff'; };
    btn.addEventListener('click', () => {
      const next = !isDark();
      if (!document.startViewTransition || reduce) return apply(next);
      const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      root.style.setProperty('--theme-reveal-x', x + 'px'); root.style.setProperty('--theme-reveal-y', y + 'px');
      root.style.setProperty('--theme-reveal-end', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.15 + 'px');
      root.classList.add('theme-reveal');
      const vt = document.startViewTransition(() => apply(next));
      vt.finished.finally(() => root.classList.remove('theme-reveal'));
    });
  })();

  /* ------------------------------------------------------------------ scroll to a section */
  // các thẻ phía trên dựng dần khi lướt qua nên trang cao thêm giữa chừng: thấy đích dời đi thì nhắm lại; người dùng tự cuộn thì thôi
  let aim = 0;
  function goTo(el, now) {                                         // now: tới ngay, không trượt
    if (!el) return;
    const behavior = now ? 'instant' : 'smooth', id = ++aim, spot = () => el.getBoundingClientRect().top + scrollY, t0 = performance.now();
    let y = spot(), last = scrollY, still = 0, at = t0;
    el.scrollIntoView({ behavior });
    requestAnimationFrame(function watch(t) {
      if (id !== aim || t - t0 > 5000) return;
      if (Math.abs(spot() - y) > 1) { if (now || t - at > 100) { y = spot(); at = t; still = 0; el.scrollIntoView({ behavior }); } }
      else { still = scrollY === last ? still + 1 : 0; if (still > 40) return; }
      last = scrollY; requestAnimationFrame(watch);
    });
  }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => aim++, { passive: true, capture: true }));

  /* ------------------------------------------------------------------ header nav */
  const nav = (function () {
    const navEl = $('#nav'), list = $('#navList'), pill = $('#navPill');
    const items = $$('.nav-item', list);
    let active = 'home';
    const place = () => {
      const it = items.find(i => i.dataset.sec === active) || items[0];
      pill.style.width = it.offsetWidth + 'px'; pill.style.transform = `translateX(${it.offsetLeft}px)`;
      pill.style.height = it.offsetHeight + 'px';
    };
    new ResizeObserver(place).observe(list);
    list.addEventListener('transitionend', place);
    const setActive = id => { if (id === active) return; active = id; items.forEach(i => i.classList.toggle('active', i.dataset.sec === id)); place();
      $$('#sideNav a').forEach((a, k) => { const ids = ['home', 'work', 'experiments', 'about', 'stack']; const cur = ids.indexOf(id), sc = [1, .68, .44, .25, .25][Math.abs(k - cur)]; a.classList.toggle('active', k === cur); a.firstElementChild.style.transform = `scaleX(${sc})`; }); };
    items[0].classList.add('active'); setActive('x'); active = 'x'; setActive('home');
    requestAnimationFrame(place); document.fonts && document.fonts.ready.then(place);

    // section tracking
    // trình duyệt tự báo khi mép trên một mục vượt qua vạch 42% màn hình, nên không phải đo lại trang mỗi lần cuộn
    const secs = ['home', 'work', 'experiments', 'about', 'stack'].map(id => [id, document.getElementById(id === 'about' ? 'ask' : id)]), past42 = new Set(); // mục Giới thiệu bắt đầu từ ô hỏi (#ask)
    const secIO = new IntersectionObserver(es => {
      es.forEach(e => past42[e.isIntersecting ? 'add' : 'delete'](e.target));
      let cur = 'home'; for (const [id, el] of secs) if (past42.has(el)) cur = id; setActive(cur);
    }, { rootMargin: '1000000px 0px -58% 0px' });
    secs.forEach(([, el]) => el && secIO.observe(el));

    // mega menus (preview card + list)
    const menus = { menuWork: $('#menuWork'), menuExp: $('#menuExp') };
    const filled = {}; let menuReel = null;                       // phim ngắn đang chạy trong ô xem trước
    const T = {
      menuWork: () => ({ label: STR.mm.work, foot: `${S.projects.length} ${STR.mm.cases}`, more: STR.mm.all, href: '#work',
        items: S.projects.map(p => ({ icon: p.icon || p.feats[0][0], t: p.short, d: `${p.sub} · ${p.year}`, href: `work/project/${p.slug}`, year: p.year, text: `${p.title[0]} ${p.title[1]}`, left: p.sub,
          img: p.locked ? '' : `assets/projects/${p.cover}.jpg`, wf: p.wf, lockBd: p.locked ? p.bd : '', vid: p.video ? `assets/projects/video/${p.video}-m.mp4` : '' })) }),
      menuExp: () => ({ label: STR.mm.exp, foot: STR.mm.expFoot, more: STR.mm.expMore, href: '#experiments',
        items: S.experiments.map((e, i) => ({ icon: /moonlight/.test(e.href) ? 'moon' : ['cpu', 'sparkles'][i % 2], t: e.t, d: e.href === '#' ? STR.mm.soon : `${e.sub} · ${e.year}`, year: e.year, href: e.href === '#' ? '#experiments' : e.href, text: e.d, left: e.sub,
          img: `assets/exp/${e.video}.webp`, vid: e.video ? `assets/exp/${e.video}-m.mp4` : '' })) }),
    };
    const at = {};                                                // dòng đang xem trước của từng menu
    const prev = i => `<div class="mm-thumb">${i.wf ? EMRReel.html() : i.lockBd ? `<div class="mock locked" style="background:${i.lockBd}"><div class="lk-bars"><i></i><i></i><i></i><i></i></div><div class="lk-badge">${ic('lock', 's20')}<span>Thiết kế được bảo mật</span></div></div>` : i.vid ? `<img src="${i.img}" alt="" draggable="false"><video src="${i.vid}" poster="${i.img}" muted loop playsinline autoplay preload="auto" aria-hidden="true" tabindex="-1"></video>` : `<img src="${i.img}" alt="" decoding="async" draggable="false">`}</div><p class="mm-desc">${esc(i.text)}</p><p class="mm-meta"><span>${esc(i.left)}</span><span>${esc(i.year)}</span></p>`;
    const page = id => { const d = T[id](); return `<div class="mm-body"><div class="mm-prev">${prev(d.items[at[id] || 0])}</div><div class="mm-list"><p class="mm-label">${esc(d.label)}</p><ul>${d.items.map((i, k) => `<li><a href="${esc(i.href || d.href)}" role="menuitem" data-k="${k}"><span class="mm-ic">${ic(i.icon)}</span><span class="mm-tx"><b>${esc(i.t)}</b><small>${esc(i.d)}</small></span></a></li>`).join('')}</ul></div></div>
        <div class="mm-foot"><span>${esc(d.foot)}</span><a href="${d.href}">${esc(d.more)} →</a></div>`; };
    const fill = id => {
      if (filled[id]) return; filled[id] = 1; const m = menus[id]; Lang.html(m, () => page(id));
      const pv = $('.mm-prev', m), reelOn = () => { const e = $('[data-er]', pv); menuReel && menuReel.disconnect(); menuReel = e && EMRReel.init(e); }; reelOn();
      $$('.mm-list a', m).forEach(a => {
        a.addEventListener('mouseenter', () => { pv.innerHTML = prev(T[id]().items[at[id] = +a.dataset.k]); reelOn(); $$('.mm-list a', m).forEach(x => x.classList.toggle('on', x === a)); });
      });
      $('.mm-foot a', m).addEventListener('click', () => closeAll());
    };
    // điện thoại: nút 3 gạch mở danh sách; Dự án / Thử nghiệm xổ ra ngay trong danh sách, mỗi lúc một mục
    const subs = {};
    const setSub = id => $$('[data-menu]').forEach(b => {
      const k = b.dataset.menu, on = k === id;
      if (on && !subs[k]) {
        const el = subs[k] = document.createElement('div'); el.className = 'nav-sub'; el.id = k + 'Sub'; b.setAttribute('aria-controls', el.id);
        Lang.html(el, () => `<ul>${T[k]().items.map(i => `<li><a href="${esc(i.href)}"><span class="mm-ic">${ic(i.icon)}</span><span class="mm-tx"><b>${esc(i.t)}</b><small>${esc(i.d)}</small></span></a></li>`).join('')}</ul>`);
        b.after(el); el.offsetHeight;                              // chốt chiều cao 0 trước khi xổ
      }
      subs[k] && subs[k].classList.toggle('open', on); b.classList.toggle('sub-open', on); b.setAttribute('aria-expanded', String(on));
    });
    let navY = 0; const navWrap = $('#navWrap'), burger = $('#navBurger'), isMob = () => matchMedia('(max-width:639px)').matches;
    const setNav = on => { if (on) navY = scrollY; navWrap.classList.toggle('open', on); burger.setAttribute('aria-expanded', String(on)); if (!on) setTimeout(() => navWrap.classList.contains('open') || isMob() && setSub(''), 300); };
    burger.addEventListener('click', e => { e.stopPropagation(); setNav(!navWrap.classList.contains('open')); });
    document.addEventListener('click', e => { if (isMob() && !e.target.closest('#navWrap')) setNav(false); });
    list.addEventListener('click', e => { if (isMob() && e.target.closest('.nav-item, .nav-sub a')) setNav(false); });
    $$('[data-menu]').forEach(b => b.addEventListener('click', e => { if (!isMob()) return; e.stopImmediatePropagation(); setSub(b.classList.contains('sub-open') ? '' : b.dataset.menu); }, true));
    addEventListener('scroll', () => { if (navWrap.classList.contains('open') && isMob() && Math.abs(scrollY - navY) > 60) setNav(false); }, { passive: true });
    const closeAll = () => { Object.values(menus).forEach(m => { m.classList.remove('open'); $$('video', m).forEach(v => v.pause()); }); menuReel && menuReel.play(false); $$('[data-menu]').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.classList.remove('menu-open'); }); };
    $$('[data-menu]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); const m = menus[b.dataset.menu], was = m.classList.contains('open'); closeAll();
      if (!was) { fill(b.dataset.menu); const w = Math.min(720, innerWidth - 16), wrap = b.closest('.nav-wrap').getBoundingClientRect(); const want = b.getBoundingClientRect().left - wrap.left - 10; m.style.left = Math.max(8 - wrap.left, Math.min(want, innerWidth - 8 - w - wrap.left)) + 'px'; m.classList.add('open'); b.setAttribute('aria-expanded', 'true'); b.classList.add('menu-open'); }
    }));
    document.addEventListener('click', e => { if (!e.target.closest('.menu')) closeAll(); else if (e.target.closest('a')) closeAll(); });
    document.addEventListener('keydown', e => e.key === 'Escape' && closeAll());

    // hover / focus: the pill opens (labels slide out, the active pill follows frame by frame);
    // hovering Work or Experiments opens its panel, moving off the nav closes everything after a short grace period
    const wrap = navEl.closest('.nav-wrap');
    let colT = 0, menuT = 0, intentT = 0;
    const trackPill = (ms = 560) => { const t0 = performance.now(); (function f() { place(); if (performance.now() - t0 < ms) requestAnimationFrame(f); })(); };
    let past = false;
    const expand = on => { on = on || past; if (navEl.classList.contains('expanded') === on) return; navEl.classList.toggle('expanded', on); trackPill(); };
    const wide = matchMedia('(min-width:900px)'), onScrollNav = () => { const p = wide.matches && scrollY > innerHeight * .8; if (p === past) return; past = p; expand(p); };
    addEventListener('scroll', onScrollNav, { passive: true }); addEventListener('resize', onScrollNav); onScrollNav();
    const openMenu = b => {
      const id = b.dataset.menu, m = menus[id]; if (m.classList.contains('open')) return; closeAll(); fill(id);
      const w = Math.min(720, innerWidth - 16), wr = wrap.getBoundingClientRect(), want = b.getBoundingClientRect().left - wr.left - 10;
      m.style.left = Math.max(8 - wr.left, Math.min(want, innerWidth - 8 - w - wr.left)) + 'px'; m.classList.add('open'); b.setAttribute('aria-expanded', 'true'); b.classList.add('menu-open'); $$('.mm-thumb video', m).forEach(v => v.play().catch(() => {})); menuReel && menuReel.play(true);
    };
    wrap.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(colT); clearTimeout(menuT); expand(true); });
    wrap.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; clearTimeout(intentT); colT = setTimeout(() => expand(false), 240); menuT = setTimeout(closeAll, 200); });
    wrap.addEventListener('focusin', () => { clearTimeout(colT); expand(true); });
    wrap.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) colT = setTimeout(() => expand(false), 240); });
    items.forEach(it => it.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return; clearTimeout(intentT);
      intentT = setTimeout(() => it.dataset.menu ? openMenu(it) : closeAll(), 70);                       // small hover-intent delay
    }));
    // clicking Work / Experiments: touch toggles the panel, mouse (already open by hover) jumps to the section
    $$('[data-menu]').forEach(b => b.addEventListener('click', e => {
      e.stopImmediatePropagation(); const m = menus[b.dataset.menu];
      if (m.classList.contains('open') && e.detail > 0 && matchMedia('(hover: hover)').matches) { closeAll(); goTo(document.getElementById(b.dataset.sec)); }
      else if (m.classList.contains('open')) closeAll(); else openMenu(b);
    }, true));
    return { setActive };
  })();

  function goProject(slug) {
    if (state.layout !== 'showcase') setLayout('showcase', true);
    if (state.cat !== 'all') setCat('all', true);
    setTimeout(() => { goTo(document.getElementById('work-' + slug)); }, 450);
  }

  /* ------------------------------------------------------------------ hero */
  (function hero() {
    // title rotation (per-letter vapor)
    const h1 = $('#heroTitle');
    Lang.html(h1, () => `<span class="sr-only">${esc(S.titles.map(t => t.join(' ')).join(', '))}</span><span class="stack" aria-hidden="true">${S.titles.map(t => `<span class="slot ghost">${t.map(l => `<span class="line">${esc(l)}</span>`).join('')}</span>`).join('')}<span class="slot" id="titleSlot"></span></span>`);
    const slot = $('#titleSlot');
    function build(parts, cls) {
      slot.innerHTML = ''; let i = 0;
      parts.forEach(line => {
        const L = document.createElement('span'); L.className = 'line';
        line.split(' ').forEach((w, wi, arr) => {
          const W = document.createElement('span'); W.className = 'word';
          [...w].forEach(c => { const s = document.createElement('span'); s.className = 'ch ' + cls; s.textContent = c;
            s.style.setProperty('--vapor-x', rand(-.25, .25) + 'em'); s.style.setProperty('--vapor-drift-x', rand(-.2, .6) + 'em'); s.style.setProperty('--vapor-drift-y', rand(-.9, -.3) + 'em');
            s.style.animationDelay = (i++ * 26) + 'ms'; W.append(s); });
          L.append(W); if (wi < arr.length - 1) L.append(' ');
        });
        slot.append(L);
      });
      return i;
    }
    let idx = 0, timer, pointing = false, settling = true, mode = null;      // mode: chữ đang hiện dần hay tan dần, từ lúc nào, mỗi chữ cách nhau bao nhiêu
    const G = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@$?/';
    const rescramble = () => { if (reduce || settling) return; $$('.ch', slot).forEach((c, k) => { const t = c.dataset.t || (c.dataset.t = c.textContent); if (t.trim() === '') return; c.textContent = G[Math.floor(Math.random() * G.length)]; setTimeout(() => { c.textContent = t; }, 140 + k * 22 + Math.random() * 140); }); };
    h1.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { pointing = true; rescramble(); } }); h1.addEventListener('pointerleave', () => pointing = false);
    let onView = true; new IntersectionObserver(e => onView = e[e.length - 1].isIntersecting).observe(h1);      // chức danh ra khỏi màn hình thì đứng yên, không dựng lại chữ trong lúc người xem lướt ở dưới
    const cycle = async () => {
      if (document.hidden) { timer = setTimeout(cycle, 600); return; }
      const n = build(S.titles[idx], 'vapor-in'); mode = ['vapor-in', performance.now(), 26];
      settling = true; await sleep(n * 26 + 750); settling = false; await sleep(2600); while (pointing || !onView) await sleep(120); settling = true;
      const m = $$('.ch', slot); m.forEach((c, k) => { c.classList.remove('vapor-in'); c.classList.add('vapor-out'); c.style.animationDelay = (k * 18) + 'ms'; }); mode = ['vapor-out', performance.now(), 18];
      await sleep(m.length * 18 + 620);
      idx = (idx + 1) % S.titles.length; cycle();
    };
    let shown = false; const plain = () => { slot.innerHTML = S.titles[0].map(l => `<span class="line"${shown ? '' : ' style="opacity:0"'}>${esc(l)}</span>`).join(''); }; plain();
    document.addEventListener('site:ready', () => { reduce ? (shown = true, plain()) : setTimeout(cycle, 150); }, { once: true });
    Lang.on(() => { if (!mode) return plain(); const [cls, t, gap] = mode; build(S.titles[idx], cls); $$('.ch', slot).forEach((c, k) => { c.style.animationDelay = (k * gap - (performance.now() - t)) + 'ms'; }); });      // đổi ngôn ngữ: chữ mới nối đúng nhịp đang chạy

    // hold-to-continue button
    const btn = $('#holdBtn'), liq = $('#holdLiquid');
    let prog = 0, holding = false, t0 = 0, raf = 0, done = false; const DUR = 1500;
    const paint = p => { liq.style.transform = `translateY(calc((100% + 22px) * ${1 - p}))`; };
    const tick = n => { if (!holding) return; prog = clamp((n - t0) / DUR, 0, 1); paint(prog); if (prog >= 1) return complete(); raf = requestAnimationFrame(tick); };
    const down = e => { if (e && e.button) return; holding = true; done = false; btn.classList.add('holding'); t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    const up = () => { if (!holding) return; holding = false; cancelAnimationFrame(raf); if (done) return; btn.classList.remove('holding'); prog = 0; liq.style.transform = ''; };
    const complete = () => { done = true; holding = false; goTo(document.getElementById('about')); setTimeout(() => { btn.classList.remove('holding'); prog = 0; liq.style.transform = ''; }, 900); };
    btn.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, up));
    btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } });
    btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); });

    // avatar follows cursor + blinks
    const av = $('#avatar'); let avOn = true; new IntersectionObserver(e => avOn = e[0].isIntersecting).observe(av);      // ra khỏi màn hình thì thôi nhìn theo, khỏi đo lại trang
    window.addEventListener('pointermove', e => {
      if (!avOn) return;
      const r = av.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height * .45;
      av.style.setProperty('--look', clamp((e.clientX - cx) / (innerWidth * .4), -1, 1).toFixed(3));
      av.style.setProperty('--lookY', clamp((e.clientY - cy) / (innerHeight * .4), -1, 1).toFixed(3));
    }, { passive: true });
    (function blink() { setTimeout(async () => { av.style.setProperty('--blink', .05); await sleep(110); av.style.setProperty('--blink', 1); if (Math.random() < .25) { await sleep(180); av.style.setProperty('--blink', .05); await sleep(100); av.style.setProperty('--blink', 1); } blink(); }, rand(2400, 5200)); })();

    // accordion
    const ul = $('#heroList');
    Lang.html(ul, () => S.intro.map((it, i) => `<li class="${i === 1 ? 'open' : ''}"><button type="button" aria-expanded="${i === 1}">${esc(it.q)}</button><div class="acc"><p><span>${esc(it.a)}</span></p></div></li>`).join(''));
    // rê chuột, bấm hoặc Tab tới mục nào thì mục đó mở; rời chuột ra vẫn giữ, nên luôn có đúng một mục mở
    const items = $$('li', ul), open = li => items.forEach(x => { x.classList.toggle('open', x === li); x.firstElementChild.setAttribute('aria-expanded', x === li); });
    items.forEach(li => { li.addEventListener('mouseenter', () => open(li)); ['focus', 'click'].forEach(e => li.firstElementChild.addEventListener(e, () => open(li))); });

    // background
    $$('.hero-bg, #holdBtn, .metal-btn').forEach(el => restIO.observe(el));
    const clouds = $('.hero-clouds');
    [[8, 1.1, 70, -10], [22, .8, 90, -45], [4, .7, 110, -80], [30, 1, 80, -30], [14, .6, 120, -60]].forEach(([top, sc, dur, del]) => {
      const c = document.createElement('div'); c.className = 'hero-cloud'; c.style.cssText = `top:${top}%;--cloud-scale:${sc};animation-duration:${dur}s;animation-delay:${del}s`; c.innerHTML = '<span></span><span></span><span></span>'; clouds.append(c);
    });
    // scenes: snow > rain > clouds > sun, one every 3s (2s on phones) while the hero is on screen;
    // a click on the empty hero advances immediately and stops the auto-cycle for good
    const scenes = ['rain', 'snow', 'clouds', 'sun', 'aurora'], bg = $('#heroBg'), HOLD = 7000;    // Weather Sky: sceneDuration 10000 ms, fadeDuration 2500 ms (see css .wx)
    let cur = 'rain', held = 0, hovering = false, heroOn = true;
    bg.dataset.w = cur;
    const advance = () => { held = 0; cur = scenes[(scenes.indexOf(cur) + 1) % scenes.length]; bg.dataset.w = cur; bg.dispatchEvent(new CustomEvent('scenechange', { detail: cur })); };
    const inHero = e => { const r = bg.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
    if (!reduce) {
      new IntersectionObserver(e => heroOn = e[0].isIntersecting).observe(bg);
      setInterval(() => { if (!hovering && heroOn && document.visibilityState === 'visible' && (held += 250) >= HOLD) advance(); }, 250);   // pointing at the sky holds the scene
      addEventListener('pointermove', e => { hovering = e.pointerType === 'mouse' && inHero(e) && !(e.target instanceof Element && e.target.closest("a, button, input, textarea, select, [role='button'], nav, dialog, .menu, .chat-panel")); }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => hovering = false);
      addEventListener('pointerdown', e => {          // a click or tap on the sky, anywhere but a link, button or field, moves on to the next scene
        if (!inHero(e)) return;
        if (e.target instanceof Element && e.target.closest("a, button, input, textarea, select, [role='button'], nav, dialog, .menu, .chat-panel")) return;
        advance();
      }, { passive: true });
    }
    addEventListener('pointermove', e => { if (heroOn) bg.style.setProperty('--tilt', ((e.clientX / innerWidth - .5) * -5).toFixed(2)); }, { passive: true });
    // WebGL contexts are scarce (browsers cap them across ALL open tabs), so: the aurora asks for one now, the sun rays
    // ask only when their scene is about to start, and both retry a few times if the browser says no.
    // wait: điện thoại chỉ cần cực quang ở cảnh cuối, nên đợi tới gần cảnh đó mới dựng, khỏi nặng lúc mở trang
    const mountGL = (id, fn, wait) => { let n = 0; const go = () => { const c = document.getElementById(id); if (!c || fn(c)) return; if (++n < 6) setTimeout(() => { const f = c.cloneNode(false); c.replaceWith(f); go(); }, 1500 * n); }; wait ? bg.addEventListener('scenechange', function on(e) { if (e.detail === 'rain' || e.detail === 'snow') return; bg.removeEventListener('scenechange', on); go(); }) : go(); };
    let raysAsked = false; const askRays = () => { if (raysAsked) return; raysAsked = true; mountGL('raysCanvas', FX.heroRays); };
    bg.addEventListener('scenechange', e => { if (e.detail === 'clouds' || e.detail === 'sun') askRays(); });
    mountGL('dustCanvas', FX.heroAurora, matchMedia('(max-width: 767px)').matches); FX.heroRain($('#rainCanvas')); FX.heroSnow($('#snowCanvas'));
  })();

  /* ------------------------------------------------------------------ logos carousel
     A ring seen from the front and a little above. The item in the middle is the smallest and sits lowest,
     items grow and climb as they leave the centre, and the ones past |d| = 3.3 are hidden. Everything scales with the panel width. */
  (function logos() {
    const items = S.logos, n = items.length, car = $('#carousel');
    // logo có 2 bản (sáng, tối) thì gắn cả hai, CSS hiện bản hợp nền; bản đang ẩn không tải về
    const img = (name, file, w, cls) => `<img class="${cls}" loading="lazy" decoding="async" src="assets/partners/${file}" alt="${esc(name)}" draggable="false" style="--w:${w}">`;
    car.innerHTML = items.map(([name, file, w, two]) => `<div class="logo"><div class="logo-disc">${two ? img(name, file, w, 'lg-l') + img(name, file.replace('.', '-d.'), w, 'lg-d') : img(name, file, w, '')}</div></div>`).join('');
    const els = $$('.logo', car);
    // size and position curve (design pixels at a 1198px panel), d = distance from the centre in items:
    // x grows faster than d (sampled every half item), scale is linear in |d|, y bows downwards like a smile turned upside down
    const XS = [0, 73, 146, 232, 330, 445, 620, 826, 1000];
    const cr = (t, a) => { const i = Math.min(a.length - 2, Math.max(0, Math.floor(t))), f = t - i, p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(a.length - 1, i + 2)]; return p1 + .5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))); };
    let p = 0, v = 0, drag = false, lx = 0, u = 1, pu = 0, cw = car.clientWidth; const top = els.map(() => null);
    new ResizeObserver(() => { const w = car.clientWidth; if (w !== cw) { cw = w; render(); } }).observe(car);      // bề rộng chỉ đo lại khi đổi cỡ, không đo mỗi khung hình
    const render = () => {
      u = cw / 1198; const size = 209 * u, sized = u === pu; pu = u; if (!sized) car.style.height = Math.round(310 * u) + 'px';
      els.forEach((el, i) => {
        let d = ((i - p) % n + n) % n; if (d > n / 2) d -= n;
        const a = Math.abs(d), s = .55 + .15 * Math.min(a, 4.2);
        const x = Math.sign(d) * cr(Math.min(8, a * 2), XS) * u, y = (36.5 - 1.37 * Math.pow(a, 3.7)) * u;
        if (!sized) el.style.width = el.style.height = size.toFixed(2) + 'px', el.style.margin = `${(-size / 2).toFixed(2)}px 0 0 ${(-size / 2).toFixed(2)}px`;
        el.style.transform = `translateX(${x.toFixed(2)}px) translateY(${y.toFixed(2)}px) scale(${s.toFixed(4)})`;
        const z = a > 3.35 ? '' : String(Math.round(s * 100)); if (z !== top[i]) { top[i] = z; if (z) el.style.zIndex = z; el.style.visibility = z ? 'visible' : 'hidden'; }
      });
    };
    let last = performance.now(), vis = true, hov = false, raf = 0;
    car.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hov = true; }); car.addEventListener('pointerleave', () => hov = false);
    new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(car);
    function tick(t) {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (vis) { if (hov && !drag) v = 0; else if (!drag) { p += v * dt; v += ((reduce ? 0 : .35) - v) * Math.min(1, dt * 1.8); } render(); }
      raf = vis ? requestAnimationFrame(tick) : 0;
    }
    tick(last);
    car.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; v = 0; car.setPointerCapture(e.pointerId); });
    car.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; const k = 130 * u; p -= dx / k; v = -dx / k * 60; });
    ['pointerup', 'pointercancel'].forEach(ev => car.addEventListener(ev, () => drag = false));
    car.addEventListener('keydown', e => { if (e.key === 'ArrowRight') v = 3; if (e.key === 'ArrowLeft') v = -3; });
  })();

  /* ------------------------------------------------------------------ showcase statement + wall */
  (function showcase() {
    const h = $('#showcaseLine');
    Lang.html(h, () => `<span class="sr-only">${esc(S.showcaseLine)}</span><span aria-hidden="true">` + S.showcaseLine.split(' ').map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span> `).join('') + '</span>');
    new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { h.classList.add('shown'); ob.disconnect(); } }, { threshold: .3 }).observe(h);
    const wall = $('#wall'); buildWall(wall);
    // cả phần này gói trong 1 màn hình: tiêu đề đứng yên, thẻ trôi trong khung theo nhịp cuộn trang, hết thẻ mới nhả ra
    const pin = $('#showPin'), stick = $('.show-stick', pin), panel = $('.wall-panel', pin);
    let run = 0, drift = null, ran = 0;
    // trình duyệt tự kéo thẻ theo nhịp cuộn (ViewTimeline) nên không khựng khi trang đang bận; trình duyệt cũ thì dùng slide()
    const pull = () => {
      if (!window.ViewTimeline) return false;
      if (drift && ran === run) return true;
      if (drift) drift.cancel(); drift = null; ran = run; wall.style.transform = '';
      if (!run) return true;
      try { drift = wall.animate({ transform: ['translate3d(0,0,0)', `translate3d(0,${-run}px,0)`] }, { timeline: new ViewTimeline({ subject: pin, axis: 'block' }), rangeStart: 'contain 0%', rangeEnd: `contain ${run}px`, fill: 'both' }); return true; } catch (e) { return false; }
    };
    const slide = () => { if (pull()) return; wall.style.transform = run ? `translate3d(0,${-Math.min(run, Math.max(0, -pin.getBoundingClientRect().top)).toFixed(1)}px,0)` : ''; };
    const measure = () => {
      const flow = innerHeight < 520; pin.classList.toggle('flow', flow);      // điện thoại xoay ngang: quá thấp, để trôi bình thường
      const cs = getComputedStyle(panel);
      run = flow ? 0 : Math.max(0, wall.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) - panel.clientHeight);
      pin.style.height = flow ? '' : stick.offsetHeight + run + 'px'; slide();
    };
    measure();      // đo ngay để chiều cao trang đúng trước khi khôi phục vị trí cuộn hay nhảy tới một mục
    const ro = new ResizeObserver(measure); ro.observe(wall); ro.observe(stick); ro.observe(h); Lang.fit(measure);
    addEventListener('scroll', slide, { passive: true });
  })();

  /* ------------------------------------------------------------------ work */
  const state = { cat: 'all', layout: 'showcase' };
  const projects = () => S.projects.filter(p => state.cat === 'all' || p.cats.includes(state.cat));
  const IMG = 'assets/projects/';
  /* still image, only for a project that has no clip yet */
  const mock = p => {
    if (p.locked) return `<div class="mock locked"><div class="lk-bars"><i></i><i></i><i></i><i></i></div><div class="lk-badge">${ic('lock', 's20')}<span>Thiết kế được bảo mật</span></div></div>`;
    return `<div class="mock shotimg"><img src="${IMG}${p.cover}.jpg" alt="${esc(p.short)}" decoding="async" draggable="false"></div>`;
  };
  const rule = '<div class="rule"><div class="rule-line"></div><span class="rule-dot l"></span><span class="rule-dot r"></span></div>';

  /* "Tên. Mô tả": điện thoại chỉ hiện tên cho gọn 1 dòng, phần mô tả (.rest) vẫn còn cho trình đọc màn hình */
  const headline = ([a, b]) => { const i = a.indexOf('. ') + 1; return `${esc(a.slice(0, i))}<span class="rest">${esc(a.slice(i))}<br class="br"> ${esc(b)}</span>`; };

  function renderShowcase(list) {
    return list.map(p => {
      const i = S.projects.indexOf(p);
      const hx = (String(p.bd).match(/#[0-9a-f]{6}/gi) || ['#555', '#333']);
      return `<article id="work-${p.slug}" class="reveal has-amb" style="--a1:${hx[0]};--a2:${hx[1] || hx[0]}"><div class="amb" aria-hidden="true"></div>
        <div class="frame">${rule}<header class="project-head"><h3>${headline(p.title)}</h3><ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul></header></div>
        <div class="frame project-body"><div class="p-stack">
          <div class="p-grid">
            <div class="p-media"><div class="backdrop" style="--bd:${p.bd}"></div>
              <div class="p-screen"><div class="inner"><div class="p-video">${reel(p)}</div></div>
                <div class="p-prompt"><p><span>${esc(p.prompt)}</span></p><span class="send">${ic('spinner')}</span></div></div>
              <div class="p-meta"><p class="n">${esc(p.sub)}${p.note ? ` <span class="note">(${esc(p.note)})</span>` : ''}</p><p class="r"><span>${esc(p.kind)}</span><span>Năm: ${esc(p.year)}</span></p></div></div>
            <div class="p-text"><p class="lead">${esc(p.lead)}</p>
              <div class="foot"><p class="m">Vai trò: ${esc(p.role)}</p><p>${esc(p.extra)}</p>
                <a class="cta" href="work/project/${p.slug}">${ctaInner('Xem thêm')}<span class="sr-only">về ${esc(p.sub)}</span></a></div></div>
          </div>
          <ul class="feat">${p.feats.map(f => `<li>${ic(f[0])}<div><h4>${esc(f[1])}</h4><p>${esc(f[2])}</p></div></li>`).join('')}</ul>
        </div></div></article>`;
    }).join('');
  }
  /* each clip comes in two sizes: 1280 px, and 720 px (-m) for phones, data saver and the small menu previews */
  const SAVE = navigator.connection && navigator.connection.saveData, MP4 = innerWidth < 760 || SAVE ? '-m.mp4' : '.mp4';
  /* moving cover of a project, the same clip in all three layouts; "small" cards (grid, deck) take the 720 px file */
  function reel(p, small) {
    if (p.wf) return EMRReel.html();      // dự án không công khai giao diện: phim ngắn dựng từ wireframe vẽ lại
    if (p.locked || !p.video) return mock(p);
    const f = IMG + 'video/' + p.video;
    return `<img class="inline-poster" loading="lazy" src="${f}.webp" alt="${esc(p.short)}" decoding="async" draggable="false"><video class="inline-video" muted loop playsinline preload="none" data-src="${f}${small ? '-m.mp4' : MP4}" aria-hidden="true" tabindex="-1"></video>`;
  }
  /* mở một video là việc nặng nhất khi lướt (máy phải dựng bộ giải mã), nên đợi trang đứng lại một nhịp rồi mới mở; trong lúc đó vẫn thấy ảnh bìa */
  let moved = -1e9; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  const calm = f => { const left = 140 - (performance.now() - moved); left > 0 ? setTimeout(calm, left + 10, f) : f(); };
  const reelIOs = new WeakMap();
  function stopReels(root) {
    const list = reelIOs.get(root);
    if (list) { list.forEach(io => io.disconnect()); reelIOs.delete(root); }
    $$('video', root).forEach(v => { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { } });
  }
  function initReels(root) {
    // muted looping clip, loaded on demand, plays only while on screen; play(false) holds it (deck cards underneath)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const obs = [];
    $$('video[data-src]', root).forEach(v => {
      let seen = false, hold = false;
      const go = () => {
        if (!seen || hold || reduce) return v.pause();
        if (!v.src) return calm(() => { if (!seen || hold || v.src || !v.isConnected) return; v.src = v.dataset.src; v.load(); go(); });
        const pr = v.play(); pr && pr.catch(() => { });
      };
      const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }, { threshold: .3 }); io.observe(v);
      obs.push({ el: v, play(on) { hold = !on; go(); }, disconnect() { io.disconnect(); } });
    });
    $$('[data-er]', root).forEach(el => obs.push(Object.assign(EMRReel.init(el), { el })));
    $$('.p-prompt', root).forEach(el => { restIO.observe(el); obs.push({ el, play() { }, disconnect() { restIO.unobserve(el); } }); });
    reelIOs.set(root, obs);
  }

  function ctaInner(label) {
    const ch = '<svg viewBox="0 0 20 28" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2"/><circle cx="10.5" cy="9.5" r="2"/><circle cx="16" cy="14" r="2"/><circle cx="10.5" cy="18.5" r="2"/><circle cx="5" cy="23" r="2"/></svg>';
    return `<span class="cta-orb"><span class="dots">${ch}</span><span class="arrows" aria-hidden="true">${('<span>' + ch + '</span>').repeat(5)}</span></span><span class="cta-label">${label}</span>`;
  }

  function renderGrid(list) {
    return `<div class="frame"><div class="grid-view">${list.map(p => `<div class="g-card-wrap reveal"><div class="g-card" data-tilt>
      <a class="g-open" href="work/project/${p.slug}"><div class="g-thumb"><span class="idx">${String(S.projects.indexOf(p) + 1).padStart(2, '0')}</span><div class="backdrop" style="--bd:${p.bd}"></div><div class="p-video${p.wf || p.clipBg ? ' full' : ''}">${reel(p, true)}</div></div>
      <span class="g-text"><span class="row"><span>${esc(p.short)}</span><small>${esc(p.year)}</small></span><p>${esc(p.sub)}</p></span></a>
      <div class="g-foot"><ul>${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul><a href="work/project/${p.slug}">Xem dự án ${ic('arrow-up-right')}</a></div></div></div>`).join('')}</div></div>`;
  }

  function renderDeck(list) {
    const n = list.length;
    return `<div class="frame"><div class="deck-view">
      <div class="deck" id="deck" tabindex="0" role="region" aria-label="Bộ thẻ dự án. Phím mũi tên để chuyển, Enter để lật thẻ trên cùng.">
        ${list.map((p, i) => `<div class="slot" data-i="${i}"><div class="d-card"><div class="d-flip">
          <div class="d-face d-front"><div class="d-in"><div class="shot" style="--bd:${p.bd}"><div class="p-video${p.wf || p.clipBg ? ' full' : ''}">${reel(p, true)}</div></div><div class="cap"><span class="k">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span><span class="t">${esc(p.short)}<small>${esc(p.year)}</small></span></div></div><div class="d-bar"><span>Mặt trước · chạm để lật</span><span class="d-flipbtn">${ic('flip', 's14')}Lật</span></div></div>
          <div class="d-face d-back"><div class="d-in"><span class="eb">${esc(p.sub)} · ${esc(p.year)}</span><h4>${esc(p.short)}</h4><ul class="tg">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="lead">${esc(p.lead)}</p><p class="qt">${esc(p.extra)}</p><ul class="fts">${p.feats.map(f => `<li>${ic(f[0])}<span>${esc(f[1].replace(/\.$/, ''))}</span></li>`).join('')}</ul><div class="ft"><span>${esc(p.role)}</span><a class="vp" href="work/project/${p.slug}">Xem dự án ${ic('arrow-up-right')}</a></div></div><div class="d-bar"><span>Mặt sau · chạm để lật</span><span class="d-flipbtn">${ic('flip', 's14')}Lật</span></div></div>
          </div><span class="d-shade"></span></div></div>`).join('')}
      </div>
      <div class="deck-ctrl"><button class="arrow" id="deckPrev" type="button" aria-label="Dự án trước">${ic('chevron-left', 's20')}</button><div class="deck-dots" id="deckDots">${list.map(() => '<span></span>').join('')}</div><button class="arrow" id="deckNext" type="button" aria-label="Dự án sau">${ic('chevron-right', 's20')}</button></div>
      <p class="deck-hint">Vuốt thẻ trên cùng sang bên, hoặc chạm để lật.</p></div></div>`;
  }

  function initDeck(n) {
    const deck = $('#deck'); if (!deck) return;
    const slots = $$('.slot', deck), dots = $$('#deckDots span');
    let top = 0, busy = false;
    const T = [[0, 1, 0], [-20, .945, -2], [-40, .89, 4], [-60, .835, -4], [-80, .78, 4], [-100, .725, -4], [-120, .67, 4]];
    const layout = () => slots.forEach((s, i) => {
      const d = (i - top + n) % n, t = T[Math.min(d, 6)];
      s.style.zIndex = n - d; s.style.opacity = d <= 3 ? 1 : 0; s.style.transform = `translateY(${t[0]}px) scale(${t[1]}) rotate(${t[2]}deg)`;
      s.classList.toggle('top', d === 0); $('.d-shade', s).style.opacity = d === 0 ? 0 : Math.min(.3, d * .1);
      const c = $('.d-card', s); if (d !== 0) c.classList.remove('flipped');
    });
    const paintDots = () => dots.forEach((d, i) => d.classList.toggle('on', i === top));
    // only the front of the top card plays
    const play = () => (reelIOs.get(wrapper) || []).forEach(o => o.play(!!o.el.closest('.slot.top .d-card:not(.flipped)')));
    const flip = c => { c.classList.toggle('flipped'); play(); };
    layout(); paintDots(); play();
    const go = async (dir) => {
      if (busy || n < 2) return; busy = true;
      const cur = slots[top], card = $('.d-card', cur);
      if (dir > 0) { card.style.transition = 'transform .45s cubic-bezier(.4,0,.2,1), opacity .35s'; card.style.transform = `translateX(${innerWidth < 600 ? 380 : 520}px) rotate(14deg)`; card.style.opacity = 0; await sleep(380); card.style.transition = 'none'; card.style.transform = ''; card.style.opacity = ''; top = (top + 1) % n; }
      else { top = (top - 1 + n) % n; const c2 = $('.d-card', slots[top]); c2.style.transition = 'none'; c2.style.transform = 'translateX(-420px) rotate(-12deg)'; c2.style.opacity = 0; layout(); void c2.offsetWidth; c2.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1), opacity .3s'; c2.style.transform = ''; c2.style.opacity = ''; await sleep(450); c2.style.transition = ''; }
      layout(); paintDots(); play(); busy = false;
    };
    $('#deckNext').onclick = () => go(1); $('#deckPrev').onclick = () => go(-1);
    deck.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'Enter') flip($('.d-card', slots[top])); });
    // drag top card
    let sx = 0, sy = 0, dx = 0, moved = false, dragging = false, card = null, t0 = 0;
    deck.addEventListener('pointerdown', e => { const s = e.target.closest('.slot.top'); if (!s || busy || e.target.closest('a')) return; card = $('.d-card', s); dragging = true; moved = false; sx = e.clientX; sy = e.clientY; dx = 0; t0 = performance.now(); card.style.transition = 'none'; deck.setPointerCapture(e.pointerId); });
    deck.addEventListener('pointermove', e => { if (!dragging) return; dx = e.clientX - sx; if (Math.abs(dx) > 6) moved = true; card.style.transform = `translate(${dx}px, ${(e.clientY - sy) * .2}px) rotate(${dx * .06}deg)`; });
    const end = e => { if (!dragging) return; dragging = false; const v = dx / Math.max(1, performance.now() - t0);
      if (!moved) { card.style.transition = ''; card.style.transform = ''; if (!e.target.closest || !e.target.closest('a')) flip(card); return; }
      if (Math.abs(dx) > 110 || Math.abs(v) > .6) { card.style.transition = 'transform .45s cubic-bezier(.4,0,.2,1), opacity .35s'; card.style.transform = `translate(${dx > 0 ? 560 : -560}px, 0) rotate(${dx > 0 ? 16 : -16}deg)`; card.style.opacity = 0; busy = true; setTimeout(() => { card.style.transition = 'none'; card.style.transform = ''; card.style.opacity = ''; top = (top + 1) % n; layout(); paintDots(); play(); busy = false; }, 380); }
      else { card.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; card.style.transform = ''; } };
    deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
  }

  function initTilt() {
    $$('[data-tilt]').forEach(c => {
      c.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transition = 'background-color .3s, box-shadow .3s'; c.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`; });
      c.addEventListener('pointerleave', () => { c.style.transition = ''; c.style.transform = ''; });
    });
  }

  const wrapper = $('#workItems');
  let renderToken = 0;
  async function renderWork(animate = true) {
    const tok = ++renderToken; const list = projects();
    $('#workCount').textContent = `Hiển thị ${list.length} trong ${S.projects.length} dự án`;
    if (animate) { wrapper.style.opacity = 0; await sleep(220); if (tok !== renderToken) return; }
    stopReels(wrapper);
    const draw = { showcase: renderShowcase, grid: renderGrid, deck: renderDeck }[state.layout]; Lang.html(wrapper, () => draw(list));
    bindReveal(wrapper); initReels(wrapper);
    if (state.layout === 'deck') initDeck(list.length);
    if (state.layout === 'grid') initTilt();
    wrapper.style.opacity = 1;
    placeThumbs();
    stickToolbar();
  }

  const filterSeg = $('#filterSeg'), layoutSeg = $('#layoutSeg');
  const layouts = () => [
    ['showcase', LANG === 'en' ? 'Showcase' : 'Trình bày', 'rows'],
    ['grid', LANG === 'en' ? 'Grid' : 'Lưới', 'grid'],
    ['deck', LANG === 'en' ? 'Deck' : 'Bộ thẻ', 'layers'],
  ];
  const count = id => id === 'all' ? S.projects.length : S.projects.filter(p => p.cats.includes(id)).length;
  const catAria = (c, n = count(c.id)) => LANG === 'en' ? `${c.label}, ${n} ${n === 1 ? 'project' : 'projects'}` : `${c.label}, ${n} dự án`;
  filterSeg.insertAdjacentHTML('beforeend', S.categories.map(c => `<button type="button" role="radio" data-cat="${c.id}" aria-label="${catAria(c)}" aria-checked="false">${ic(c.icon)}<span class="lbl">${c.label}</span><span class="cnt">${count(c.id)}</span></button>`).join(''));
  layoutSeg.insertAdjacentHTML('beforeend', layouts().map(([id, l, icn]) => `<button type="button" role="radio" data-layout="${id}" aria-label="${l}">${ic(icn)}<span class="lbl">${l}</span></button>`).join(''));
  function placeThumbs() {
    [[filterSeg, '[data-cat]', state.cat, 'cat'], [layoutSeg, '[data-layout]', state.layout, 'layout']].forEach(([seg, sel, val, key]) => {
      const th = $('.thumb', seg);
      $$(sel, seg).forEach(b => { const on = b.dataset[key] === val; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); if (on) { th.style.width = b.offsetWidth + 'px'; th.style.transform = `translateX(${b.offsetLeft}px)`; seg.scrollTo({ left: b.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } });
    });
  }
  function setCat(c, silent) { state.cat = c; placeThumbs(); renderWork(!silent); }
  function setLayout(l, silent) { state.layout = l; placeThumbs(); renderWork(!silent); }
  filterSeg.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b && b.dataset.cat !== state.cat) setCat(b.dataset.cat); });
  layoutSeg.addEventListener('click', e => { const b = e.target.closest('[data-layout]'); if (b && b.dataset.layout !== state.layout) setLayout(b.dataset.layout); });
  Lang.on(() => {
    const say = (b, text, aria) => { $('.lbl', b).textContent = text; b.setAttribute('aria-label', aria); };
    S.categories.forEach(c => say($(`[data-cat="${c.id}"]`, filterSeg), c.label, catAria(c))); layouts().forEach(([id, l]) => say($(`[data-layout="${id}"]`, layoutSeg), l, l));
  });
  Lang.fit(() => { const t = [filterSeg, layoutSeg].map(s => $('.thumb', s)); t.forEach(n => { n.style.transition = 'none'; }); placeThumbs(); requestAnimationFrame(() => t.forEach(n => { n.style.transition = ''; })); });
  new ResizeObserver(placeThumbs).observe(filterSeg); document.fonts && document.fonts.ready.then(placeThumbs);

  // sticky toolbar in grid/deck mode
  const tbWrap = $('#toolbarWrap'), small = matchMedia('(max-width: 639px)'); let tbSpacer = null;
  function stickToolbar() {
    if ((state.layout === 'showcase' || small.matches) && !tbWrap.classList.contains('fixed')) return;      // điện thoại không dính thanh này, nên khỏi đo trang mỗi lần cuộn
    const work = $('#work'), head = tbWrap.closest('.work-head');
    const wr = work.getBoundingClientRect(), hr = (tbSpacer || tbWrap).getBoundingClientRect();
    const want = innerWidth >= 640 && state.layout !== 'showcase' && hr.top < 24 && wr.bottom > 200;   // điện thoại: không dính, vì trùng chỗ nút menu
    if (want && !tbWrap.classList.contains('fixed')) {
      const r = tbWrap.getBoundingClientRect();
      tbSpacer = document.createElement('div'); tbSpacer.style.cssText = `height:${r.height}px;order:3`; tbWrap.after(tbSpacer);
      Object.assign(tbWrap.style, { position: 'fixed', top: '24px', left: r.left + 'px', width: r.width + 'px', zIndex: 45 }); tbWrap.classList.add('fixed');
    } else if (!want && tbWrap.classList.contains('fixed')) {
      tbWrap.removeAttribute('style'); tbWrap.classList.remove('fixed'); tbSpacer && tbSpacer.remove(); tbSpacer = null;
    }
  }
  addEventListener('scroll', stickToolbar, { passive: true });
  addEventListener('resize', () => { if (tbWrap.classList.contains('fixed')) { tbWrap.removeAttribute('style'); tbWrap.classList.remove('fixed'); tbSpacer && tbSpacer.remove(); tbSpacer = null; stickToolbar(); } });

  /* ------------------------------------------------------------------ reveal on scroll */
  const revIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  function bindReveal(scope) { $$('.reveal', scope).forEach(el => revIO.observe(el)); }

  placeThumbs(); renderWork(false);

  /* ------------------------------------------------------------------ experiments */
  (function experiments() {
    const orb = '<div class="exp-media"><div class="ex-orb"><canvas data-orb></canvas></div></div>';   // thẻ chưa có video thì hiện quả cầu chấm
    // ba clip này rộng hết màn hình: điện thoại cũng dùng bản 1280, bản 720 bị vỡ nét
    const clip = e => e.video ? `<div class="exp-media"><img class="inline-poster" loading="lazy" src="assets/exp/${e.video}.webp" alt="" decoding="async" draggable="false"><video class="inline-video" muted loop playsinline preload="none" data-src="assets/exp/${e.video}${SAVE ? '-m.mp4' : '.mp4'}" aria-label="${esc(e.t)}"></video></div>` : orb;
    Lang.html($('#expGrid'), () => S.experiments.map(e => `<li>${clip(e)}<div class="exp-info"><h3>${esc(e.t)}</h3><p>${esc(e.d)}</p><a class="btn-soft" href="${e.href}" target="_blank" rel="noopener noreferrer">Xem thử<span class="sr-only"> (mở ${esc(e.t)} trong tab mới)</span></a></div></li>`).join(''));
    const o = $('[data-orb]'); o && FX.sphere(o, { n: 300, dot: 1.4, speed: .35, tilt: .2, alpha: .9 });
    initReels($('#expGrid'));
  })();

  /* ------------------------------------------------------------------ about: photos, journey, stack */
  (function about() {
    /* 3 ảnh thật. [tệp, mô tả, điểm cần giữ ở giữa khung (tỉ lệ x, y trong ảnh)]. Chủ thể luôn được căn vào giữa ô. */
    const PH = [
      ['me-1', 'Tran Tung Duc on a mountain ridge with a telephoto camera', .49, .62, 1, 1],       // không phóng: thấy trọn người và máy ảnh ống tele
      ['me-3', 'Tran Tung Duc photographing a sunrise above the clouds', .5, .65, 1, 1],            // giữ nguyên khung: trời, mặt trời, máy trên chân máy
      ['me-2', 'Tran Tung Duc framing a shot with a vintage rangefinder camera', .5, .5, 1, 1]    // không phóng: thấy trọn máy ảnh
    ];
    const photo = i => `<div class="photo" data-photo><img src="assets/photos/${PH[i][0]}.jpg" alt="${PH[i][1]}" loading="lazy" decoding="async" draggable="false"></div>`;
    // căn chủ thể vào giữa ô: phóng thêm vừa đủ để ảnh vẫn phủ kín ô, không lòi viền
    const fit = el => {
      const im = el.querySelector('img'), i = [...document.querySelectorAll('#photos .photo')].indexOf(el), [, , px, py, k0, kmax] = PH[i];
      if (!im.naturalWidth) return;
      const W = el.clientWidth, H = el.clientHeight, c = Math.max(W / im.naturalWidth, H / im.naturalHeight), rw = im.naturalWidth * c, rh = im.naturalHeight * c;
      let k = Math.min(kmax, Math.max(k0, W / (2 * px * rw), W / (2 * (1 - px) * rw)));
      const w = rw * k, h = rh * k;
      const left = Math.min(0, Math.max(W - w, W / 2 - px * w)), top = Math.min(0, Math.max(H - h, H / 2 - py * h));
      Object.assign(im.style, { width: w + 'px', height: h + 'px', left: left + 'px', top: top + 'px' });
    };
    $('#photos').innerHTML = `<div class="col">${photo(0)}<div class="sq"></div></div>${photo(1)}<div class="col"><div class="sq"></div>${photo(2)}</div>`;
    document.querySelectorAll('#photos .photo').forEach(el => { const im = el.querySelector('img'); const go = () => fit(el); im.complete ? go() : im.addEventListener('load', go); new ResizeObserver(go).observe(el); });
    Lang.html($('#journeyList'), () => S.journey.map(r => `<li class="j-row reveal"><span class="role">${esc(r[0])}</span><span class="when" style="grid-column:2;grid-row:1" data-when>${esc(r[3])}</span><span class="co">${esc(r[1])}</span><span class="loc">${esc(r[2])}</span><span class="when d">${esc(r[3])}</span></li>`).join(''));
    // tidy mobile/desktop duplicates of year column
    const st = document.createElement('style'); st.textContent = `.j-row .when.d{display:none}.j-row .co,.j-row .loc{grid-column:1}@media(min-width:1024px){.j-row [data-when]{display:none}.j-row .when.d{display:block;grid-column:auto;text-align:right}.j-row .co,.j-row .loc{grid-column:auto}}`; document.head.append(st);
    bindReveal($('#journeyList'));
    initStack(S.stackGroups);
  })();

  /* ------------------------------------------------------------------ footer */
  (function footer() {
    // handwritten quote with ink wipe (balanced 2-line wrap, crisp opening quote, reliable early reveal)
    const q = $('#quote');
    const qt = S.quote.text.trim();
    const words = ('“\u2009' + qt + '”').split(' ');
    let t = 0; const html = [];
    words.forEach((w, wi) => {
      const dur = Math.max(28, w.length * 24), br = /[.!?]”?$/.test(w) && wi < words.length - 1;
      html.push(`<span class="w"><span class="ink" style="--dur:${dur}ms;--del:${t}ms">${esc(w)}</span><span class="tip" style="--dur:${dur}ms;--del:${t}ms"></span></span>`);
      t += dur + 40 + (br ? 180 : 0);
    });
    const sentenceEnd = words.findIndex(w => /[.!?]$/.test(w));
    const parts = html.map((h, i) => h + (i === sentenceEnd ? '<br>' : ' ')).join('');
    q.style.setProperty('--cap-del', (t + 80) + 'ms');
    q.innerHTML = `<blockquote><p class="sr-only">“${esc(qt)}”</p><p aria-hidden="true">${parts}</p></blockquote><figcaption class="cap"><span class="rule2"></span><span class="who">${esc(S.quote.by)}</span></figcaption>`;
    new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); calm(() => q.classList.add('go')); } }, { threshold: .1 }).observe(q);      // đợi trang đứng lại rồi mới viết: vừa vuốt vừa viết thì khựng

    // Scramble Link: footer labels scramble into place when pointed at or focused
    $$('.foot-cols a').forEach(FX.scrambleLink); Lang.on(() => $$('.foot-cols a').forEach(a => { delete a.dataset.label; }));

    // giant brand word: full-bleed horizontal span cropped cleanly at the bottom edge
    const gi = $('#giant'); const fitG = () => { gi.style.fontSize = ''; gi.style.display = 'inline-block'; const base = parseFloat(getComputedStyle(gi).fontSize), w = gi.scrollWidth; gi.style.display = ''; if (w > 0) gi.style.fontSize = Math.min(base * innerWidth * .98 / w, innerWidth * .72) + 'px'; };
    fitG(); document.fonts && document.fonts.ready.then(fitG); addEventListener('resize', fitG);

    // agent view
    const dlg = $('#agentDialog'), pre = $('#agentPre');
    const md = () => [`# ${S.name} — Portfolio`, '', `> ${S.about.p[0]}`, '', '## ' + STR.h.work, ...S.projects.map(p => `- **${p.short}** (${p.year}) — ${p.sub}. ${p.lead}`), '', '## ' + STR.h.exp, ...S.experiments.map(e => `- **${e.t}** — ${e.d}`), '', '## ' + STR.h.about, S.about.h, ...S.about.p, '', '## ' + STR.h.journey, ...S.journey.map(r => `- ${r[3]} · ${r[0]} — ${r[1]}`), '', '## ' + STR.h.stack, ...S.stackGroups.map(g => `- **${g[0]}:** ${g[1].join(', ')}`), '', '## ' + STR.h.contact, `- ${S.email}`, `- ${S.resume.label}: ${new URL(S.resume.href, location.href).href}`, `- ${S.linkedin}`].join('\n');
    $('#agentBtn').onclick = () => { pre.textContent = md(); dlg.showModal(); };
    $('#agentClose').onclick = () => dlg.close();
    $('#agentCopy').onclick = () => navigator.clipboard && navigator.clipboard.writeText(md());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  })();

  /* ------------------------------------------------------------------ chat */
  (function chat() {
    const panel = $('#chatPanel'), fab = $('#chatFab'), log = $('#chatLog'), form = $('#chatForm'), input = $('#chatInput'), chips = document.createElement('ul'), plus = $('#chatPlus'), sendBtn = $('#chatSend'); chips.className = 'chips';
    const C = S.chat, MAX = 500; let busy = false, ctl = null;
    // Một cuộc trò chuyện, hai chỗ xem: khung nổi ở góc và khung chính ở mục Hỏi tôi. Tin nào cũng hiện ở cả hai; hỏi ở đâu thì trả lời ngay tại đó
    const af = $('#askForm'), ai = $('#askInput'), askBox = $('#askBox'), views = [{ root: panel, log, form, input, on: () => panel.classList.contains('open') }, { root: askBox, log: $('#askLog'), form: af, input: ai, on: () => !askBox.hidden }];
    const each = make => views.map(v => { const r = make(v); v.log.append(r); v.follow(); return r; });
    // Message: assistant turns lead with the glass orb (js/orb.js), user turns sit on the right. Chat Alert replaces an answer that did not come.
    const row = (who, text) => { const r = document.createElement('div'); r.className = 'row ' + who; r.innerHTML = (who === 'bot' ? '<span class="orb" aria-hidden="true"></span>' : '') + '<div class="msg ' + who + '"></div>'; r.lastChild.textContent = text || ''; return r; };
    const bubble = (who, text) => { const rows = each(() => row(who, text)); return { write: t => { rows.forEach(r => { r.lastChild.textContent = t; }); follow(); }, live: on => rows.forEach(r => { const o = $('.orb', r); o && o.classList.toggle('live', on); }) }; };
    const alertRow = (title, text) => each(() => { const r = document.createElement('div'); r.className = 'row bot'; r.innerHTML = '<span class="orb" aria-hidden="true"></span><div class="alert" role="status"><b></b><span></span></div>'; $('b', r).textContent = title; $('span:last-child', r).textContent = text; return r; });
    // Message Scroller: follow the live edge while the reader is near it, let go when they scroll away, offer a pill to come back
    views.forEach(v => {
      const jump = document.createElement('button'), end = how => v.log.scrollTo({ top: v.log.scrollHeight, behavior: reduce ? 'instant' : how || 'smooth' }); jump.type = 'button'; jump.className = 'jump'; jump.innerHTML = '<span class="orb live" aria-hidden="true"></span><span></span>'; Lang.on(() => { jump.lastChild.textContent = C.jump; }, true); v.root.append(jump);
      let following = true, last = 0; v.follow = () => { if (!v.on()) return; if (following) end(); else jump.classList.add('show'); };
      v.toEnd = how => { following = true; jump.classList.remove('show'); end(how); };
      v.log.addEventListener('scroll', () => { const t = v.log.scrollTop; if (v.log.scrollHeight - t - v.log.clientHeight < 56) following = true; else if (t < last - 1) following = false; last = t; if (following) jump.classList.remove('show'); }, { passive: true });
      new ResizeObserver(() => { if (v.on() && following) end('instant'); }).observe(v.log);   // đổi cảnh thì phần chữ cao thấp khác nhau, vẫn giữ dòng cuối trong tầm nhìn
      jump.onclick = () => v.toEnd();
    });
    const follow = () => views.forEach(v => v.follow());
    // Agent Activity: the steps behind an answer, led by an orb that moves while the work is in flight
    const activity = () => { const rows = each(() => { const r = document.createElement('div'); r.className = 'row bot'; r.innerHTML = '<span class="orb live" aria-hidden="true"></span><div class="activity" role="status"><p></p><ul></ul></div>'; $('p', r).textContent = C.working + '…'; return r; });
      const end = () => rows.forEach(r => r.remove()); return { step: t => { rows.forEach(r => { const li = document.createElement('li'); li.textContent = t; $('ul', r).append(li); }); follow(); }, end, drop: end }; };
    const setBusy = on => { busy = on; views.forEach(v => { v.form.classList.toggle('busy', on); const b = $('.round-btn.solid', v.form); b.setAttribute('aria-label', on ? C.stop : tr('Gửi')); b.innerHTML = on ? '<svg class="i s14" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" stroke="none"/></svg>' : '<svg class="i s14"><use href="#i-arrow-up"/></svg>'; }); };
    const answer = q => {
      q = q.toLowerCase(); const R = STR.re;
      const hit = S.projects.find(p => q.includes(p.short.toLowerCase().split(' ')[0]));
      if (hit && !R.work.test(q)) return `${hit.sub}: ${hit.lead} ${STR.role}${hit.role}`;
      if (R.work.test(q) && !R.stack.test(q)) return STR.work + S.projects.map(p => `${p.short} (${p.year})`).join(', ') + STR.workTail;
      if (R.stack.test(q)) return S.stackGroups.map(g => `${g[0]}: ${g[1].slice(0, 4).join(', ')}`).join(' · ');
      if (R.contact.test(q)) return STR.contact(S.email);
      if (R.journey.test(q)) return S.journey.map(r => `${r[3]}: ${r[0]} ${STR.at} ${r[1]}`).join(' · ');
      if (R.who.test(q)) return `${S.about.p[0]} ${S.about.p[2]}`;
      return STR.fallback;
    };
    // Live assistant (Cloudflare Worker, see chat-worker/). Streams the reply; any failure falls back to the built-in keyword answers below.
    const hist = [];
    const stream = async (text, me, onTok) => {
      const ac = new AbortController(); me.abort = () => ac.abort();
      const res = await fetch(S.chatApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [...hist.slice(-5), { role: 'user', content: text }] }), signal: ac.signal });
      if (!res.ok || !res.body) throw new Error('api ' + res.status);
      const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', out = '';
      for (;;) {
        const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line.startsWith('data:')) continue;
          const d = line.slice(5).trim(); if (d === '[DONE]') continue;
          try { const o = JSON.parse(d), t = o.response ?? (o.choices && o.choices[0] && o.choices[0].delta && o.choices[0].delta.content) ?? ''; if (t) { out += t; onTok(out); } } catch (e) { }
        }
      }
      if (!out.trim()) throw new Error('empty'); return out;
    };
    const viaApi = async (text, me, act) => {
      let b = null, last = '';
      try {
        const out = await stream(text, me, o => { if (!b) { act.end(); b = bubble('bot', ''); b.live(true); } b.write(last = o.trimStart()); });
        b.write(out.trim()); b.live(false); hist.push({ role: 'user', content: text }, { role: 'assistant', content: out }); while (hist.length > 8) hist.shift(); return 'ok';
      } catch (e) {
        if (me.stop || e.name === 'AbortError') { if (b) { b.live(false); b.write(last + ' …'); } else act.drop(); return 'stopped'; }
        if (b) { b.live(false); return 'ok'; }
        return 'fail';
      }
    };
    const ask = async (text, main) => {
      text = text.trim(); if (!text || busy) return; main ? unfold(true) : open(true); if (text.length > MAX) { alertRow(C.alertTitle, C.tooLong); return; }
      chips.hidden = true; if (!main && af.getBoundingClientRect().top > innerHeight) unfold(false); views.forEach(v => v.on() && v.toEnd()); bubble('me', text); ctl = { stop: false }; const me = ctl; setBusy(true); const act = activity();
      try {
        if (S.chatApi) { const r = await viaApi(text, me, act); if (r !== 'fail') return; }
        for (const st of C.steps) { await sleep(260 + Math.random() * 200); if (me.stop) break; act.step(st); }
        if (me.stop) { act.drop(); return; }
        await sleep(200); act.end(); const ans = answer(text);
        if (ans === STR.fallback) { alertRow(C.alertTitle, ans); return; }
        const b = bubble('bot', ''), words = ans.split(' '); b.live(true);
        for (let i = 0; i < words.length; i++) { if (me.stop) { b.write(words.slice(0, i).join(' ') + ' …'); break; } b.write(words.slice(0, i + 1).join(' ')); await sleep(reduce ? 0 : 24 + Math.random() * 30); }
        b.live(false);
      } catch (e) { act.drop(); alertRow(C.alertTitle, C.error); }
      finally { setBusy(false); if (panel.classList.contains('open')) input.focus({ preventScroll: true }); }
    };
    Lang.on(() => { if (busy) views.forEach(v => $('.round-btn.solid', v.form).setAttribute('aria-label', C.stop)); });
    let hello = null; const open = on => { panel.classList.toggle('open', on); fab.setAttribute('aria-expanded', on); $('use', fab).setAttribute('href', on ? '#i-x' : '#i-message'); askBox.firstElementChild.setAttribute('aria-live', on ? 'off' : 'polite'); if (on && !hello) { log.prepend(hello = row('bot', '')); Lang.on(() => { $('.msg', hello).textContent = C.greeting; }, true); if (log.children.length < 2) log.append(chips); } if (on) views[0].toEnd('instant'); if (on) setTimeout(() => input.focus({ preventScroll: true }), 300); };
    Lang.html(chips, () => C.chips.map(c => `<li><button type="button">${esc(c)}</button></li>`).join(''));
    chips.addEventListener('click', e => { const b = e.target.closest('button'); b && ask(b.textContent); });
    fab.onclick = () => open(!panel.classList.contains('open')); $('#chatClose').onclick = () => open(false);
    input.maxLength = MAX; input.addEventListener('input', () => sendBtn.classList.toggle('ready', !!input.value.trim()));
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    plus.onclick = () => { chips.hidden = false; log.append(chips); views[0].toEnd(); };
    const halt = () => { if (ctl) { ctl.stop = true; ctl.abort && ctl.abort(); } };
    form.onsubmit = e => { e.preventDefault(); if (busy) return halt(); const v = input.value; input.value = ''; sendBtn.classList.remove('ready'); ask(v); };
    // Khung chính ở mục Hỏi tôi: gửi câu đầu tiên thì phần hội thoại mở ra ngay trên ô nhập. Trang cuộn bù từng khung hình nên ô nhập gần như đứng yên trên màn hình, chỉ nhích khi không đủ chỗ
    const send = $('#askSend'), touch = matchMedia('(pointer: coarse)').matches; let hands = 0;
    ['wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { hands = performance.now(); }, { passive: true }));
    const unfold = smooth => {
      const had = !askBox.hidden; if (had && !smooth) return; const r0 = af.getBoundingClientRect().top, y0 = scrollY, vh = document.documentElement.clientHeight; askBox.hidden = false; const H = askBox.offsetHeight, foot = af.offsetHeight + 32, top = 84, room = vh - top - H - 16 - foot, rest = room > 92 ? 80 : Math.max(12, room - 12);
      const aim = Math.min(vh - foot - rest, Math.max(r0, top + 12 + H + 16)); if (had && Math.abs(aim - r0) < 2) return; if (!had) views[1].toEnd('instant'); if (!smooth) return;   // smooth = false: phần này đang nằm dưới màn hình, mở luôn cũng không ai thấy trang xê dịch
      // trang chỉ sắp xếp lại một lần, sau đó phần phía trên và tin nhắn trượt bằng transform: điện thoại giữ được 60 hình/giây
      const t0 = performance.now(), D = reduce ? 1 : 560, up = had ? 0 : H + 16, slide = (el, from) => el.animate([{ transform: `translateY(${up}px)`, ...from }, { transform: 'none' }], { duration: D, easing: 'cubic-bezier(.25,1,.5,1)' });
      if (up && !reduce) { slide(views[1].log, { opacity: 0 }); const above = [$('#ask').firstElementChild]; for (let el = $('#ask').previousElementSibling; el && el.getBoundingClientRect().bottom > 0; el = el.previousElementSibling) above.push(el); above.forEach(el => slide(el)); }
      const step = now => {
        const p = Math.min(1, Math.max(0, (now - t0) / D)), k = 1 - Math.pow(1 - p, 4);
        if (hands < t0) scrollTo({ top: y0 + up - (aim - r0) * k, behavior: 'instant' });
        if (p < 1) requestAnimationFrame(step);
      }; step(t0);
    };
    ai.maxLength = MAX; ai.addEventListener('input', () => send.classList.toggle('ready', !!ai.value.trim()));
    ai.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); af.requestSubmit(); } });
    ai.addEventListener('focus', () => { if (askBox.hidden && views[1].log.children.length) unfold(true); });
    af.onsubmit = e => { e.preventDefault(); if (busy) return halt(); const v = ai.value; ai.value = ''; send.classList.remove('ready'); if (v.trim()) touch ? ai.blur() : ai.focus({ preventScroll: true }); ask(v, true); };   // điện thoại: hạ bàn phím để thấy câu trả lời
    // nút cộng ở khung chính: danh sách câu hỏi gợi ý, cùng kiểu với danh sách đổi cảnh ngay cạnh
    const more = $('[data-chip]', af), menu = document.createElement('div'); menu.className = 'season-menu'; menu.setAttribute('role', 'menu'); Lang.on(() => menu.setAttribute('aria-label', more.getAttribute('aria-label')), true); more.setAttribute('aria-haspopup', 'menu'); Lang.html(menu, () => C.chips.map(c => `<button type="button" role="menuitem">${esc(c)}</button>`).join('')); $('.chat-tools', af).append(menu);
    const shown = () => menu.classList.contains('open'), list = (on, focus) => { if (on) { const r = more.getBoundingClientRect(), h = menu.offsetHeight + 24; menu.classList.toggle('up', innerHeight - r.bottom < h && r.top > innerHeight - r.bottom); } menu.classList.toggle('open', on); menu.inert = !on; more.setAttribute('aria-expanded', on); if (focus) (on ? menu.firstChild : more).focus({ preventScroll: true }); }; list(false);
    more.onclick = e => list(!shown(), !e.detail); menu.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return; list(false); ai.value = b.textContent; af.requestSubmit(); });
    menu.addEventListener('keydown', e => { const it = [...menu.children], i = it.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key]; if (to != null) { e.preventDefault(); it.at(to % it.length).focus(); } if (e.key === 'Tab') list(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && shown()) { e.stopPropagation(); list(false, true); } }, true); document.addEventListener('pointerdown', e => { if (shown() && !menu.contains(e.target) && !more.contains(e.target)) list(false); });
    document.addEventListener('keydown', e => e.key === 'Escape' && panel.classList.contains('open') && open(false));
    document.addEventListener('click', e => { if (panel.classList.contains('open') && !panel.contains(e.target) && !fab.contains(e.target) && !e.target.closest('[data-lang]')) open(false); });
  })();

  /* ------------------------------------------------------------------ language switch (VI / EN) */
  (function lang() {
    const box = $('#langToggle'), th = $('.thumb', box), btns = $$('[data-lang]', box);
    const place = () => btns.forEach(b => { const on = b.dataset.lang === LANG; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) th.style.transform = `translateX(${b.offsetLeft - 4}px)`; });
    place(); document.fonts && document.fonts.ready.then(place);
    Lang.fit(place); btns.forEach(b => b.addEventListener('click', () => Lang.set(b.dataset.lang)));
  })();


  /* ------------------------------------------------------------------ animated illustration (hover) */
  (function illust() {
    const wrap = $('#illust, #avatar.illust-wrap'); if (!wrap) return;
    const src = $('img', wrap); // same address as the <img>, so the browser reuses the file it already has
    fetch(src ? src.src : 'assets/illust.svg').then(r => r.text()).then(t => {
      const doc = new DOMParser().parseFromString(t, 'image/svg+xml'), svg = document.importNode(doc.documentElement, true);
      wrap.replaceChildren(svg); init(svg);
    }).catch(() => { });
    function init(svg) {
      const part = n => svg.querySelector(`[data-part="${n}"]`);
      // x/y in svg units, r degrees, s scale delta, f speed, p phase, d = how much the part follows the cursor (depth)
      const defs = [
        ['man',        { y: 1.6, r: .9, f: .9, p: 0, d: 2 }],
        ['head',       { r: 2.4, y: .8, f: .8, p: .6, d: 3 }],
        ['ui',         { y: .8, r: .8, f: 1.1, p: 1, d: 3 }],
        ['cursor',     { x: 9, y: 5, f: 1.3, p: .2, d: 4 }],
        ['camera',     { r: -3.2, y: 1.8, f: 1.1, p: 1.9, d: 5 }],
        ['cat',        { s: .035, y: .8, r: 1.2, f: 1.9, p: 0, d: 2 }],
        ['tile-figma', { r: 7, y: 7, x: 2, s: .05, f: 1.0, p: 0, d: 16 }],
        ['tile-claude',{ r: -8, y: 8, x: -2, s: .05, f: .85, p: 1.7, d: 20 }],
        ['window',     { r: 2.2, y: 5, f: 1.15, p: 2.4, d: 10 }],
        ['chat',       { r: -3, y: 6, f: .95, p: .6, d: 8 }],
        ['orbit',      { r: 3.2, y: 2.5, x: 3, f: .7, p: 2.9, d: 10 }],
        ['plane',      { r: 5, x: 9, y: -7, f: .75, p: 3.1, d: 24 }],
      ].map(([n, o]) => ({ el: part(n), x: 0, y: 0, r: 0, s: 0, f: 1, p: 0, d: 0, ...o })).filter(o => o.el);
      const AMP = 1.4, PAR = 1.3;                       // overall strength of the idle motion / of the cursor-follow depth
      let hot = false, k = 0, t = 0, mx = 0, my = 0, tx = 0, ty = 0, last = performance.now(), raf = 0, touchT = 0;
      const set = v => { if (v === hot) return; hot = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
      wrap.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') set(true); });
      wrap.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') set(false); });
      wrap.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { set(true); clearTimeout(touchT); touchT = setTimeout(() => set(false), 2600); } });
      wrap.addEventListener('pointermove', e => { const r = wrap.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; });
      function tick(now) {
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        k += ((hot ? 1 : 0) - k) * (1 - Math.exp(-(hot ? 5 : 3.2) * dt));            // ease in fast, settle back slowly
        mx += (tx - mx) * (1 - Math.exp(-6 * dt)); my += (ty - my) * (1 - Math.exp(-6 * dt));
        if (k > .002) t += dt;
        for (const o of defs) {
          const w = Math.sin((t * o.f + o.p) * 2.4), w2 = Math.sin((t * o.f * .73 + o.p * 1.7) * 2.4);
          const x = (o.x * w2 * AMP + mx * o.d * PAR) * k, y = (o.y * w * AMP + my * o.d * PAR * .7) * k, r = o.r * w2 * AMP * k, s = 1 + o.s * AMP * (.5 + .5 * w) * k;
          o.el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
        }
        if (hot || k > .002) raf = requestAnimationFrame(tick);
        else { raf = 0; defs.forEach(o => o.el.style.transform = ''); }
      }
    }
  })();

  const bare = location.pathname + location.search;                // về Home thì link không có #home
  // in-page anchors: use smooth scroll with header offset handled by scroll-margin
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"], a[href="/"]'); if (!a || a.dataset.open || a.dataset.more || a.dataset.go || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const home = a.getAttribute('href') === '/', id = home ? 'home' : a.getAttribute('href').slice(1); if (!id) return; const t = document.getElementById(id);
    if (t) { e.preventDefault(); goTo(t); history.replaceState(null, '', home ? bare : '#' + id); }
  });
  // vào thẳng một mục từ trang khác (vd /#about): hiện luôn ở đó, không trượt từ đầu trang xuống; tải lại trang thì để trình duyệt giữ chỗ đang xem
  const nav0 = performance.getEntriesByType('navigation')[0];
  if (location.hash === '#home') history.replaceState(null, '', bare);
  else if (location.hash.length > 1 && nav0 && nav0.type === 'navigate') {
    const land = () => { goTo(document.getElementById(location.hash.slice(1)), true); return aim; }, at = land();
    document.readyState === 'complete' || addEventListener('load', () => { if (at === aim) land(); }, { once: true });      // ảnh, phông tải xong thì nhắm lại, trừ khi người xem đã tự cuộn
  }
  const shown = () => root.classList.remove('landing'), settled = () => setTimeout(() => root.classList.remove('opening'), 400);
  nav0 && nav0.type === 'back_forward' ? requestAnimationFrame(() => requestAnimationFrame(shown)) : shown();      // Back: chờ trình duyệt đặt lại chỗ cũ
  document.readyState === 'complete' ? settled() : addEventListener('load', settled, { once: true });
})();
