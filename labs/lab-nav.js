/* Thanh trên cùng chung cho các dự án cá nhân (Tung Duc's Lab, Sky Planner, Component Library).
   Bố cục: [thanh điều hướng biểu tượng] [EN | VI] [nút đổi giao diện tròn] [nút Về portfolio có quả cầu].
   - Ngôn ngữ (localStorage "lang"): mặc định EN; bấm EN/VI thì tải lại trang.
   - Giao diện (localStorage "theme"): mặc định tối; đổi sáng tối bằng vòng tròn lan ra từ nút, giống trang chủ.
     Trang nhận sự kiện "labtheme" nếu cần làm gì thêm. */
(function () {
  var lang = 'en'; try { var s = localStorage.getItem('lang'); if (s === 'en' || s === 'vi') lang = s; } catch (e) { }
  var theme = 'dark'; try { var th = localStorage.getItem('theme'); if (th === 'light' || th === 'dark') theme = th; } catch (e) { }
  var T = function (vi, en) { return lang === 'en' ? en : vi; };
  var root = document.documentElement;
  function applyTheme(t) { root.classList.toggle('dark', t === 'dark'); root.dataset.theme = t; root.style.colorScheme = t; }
  applyTheme(theme);
  root.lang = lang;

  var ITEMS = [
    ['home', T('Trang chủ', 'Home'), '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'],
    ['work', T('Dự án', 'Projects'), '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>'],
    ['experiments', T('Dự án cá nhân', 'Personal projects'), '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>'],
    ['about', T('Giới thiệu', 'About'), '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'],
    ['stack', T('Công cụ', 'Tools'), '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>']
  ];
  var ACTIVE = window.LAB_ACTIVE || 'experiments';
  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>';
  var CH = '<svg viewBox="0 0 20 28" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2"/><circle cx="10.5" cy="9.5" r="2"/><circle cx="16" cy="14" r="2"/><circle cx="10.5" cy="18.5" r="2"/><circle cx="5" cy="23" r="2"/></svg>';

  var css = ':where(html:not(.dark)){--pnav-bg:rgb(255 255 255/.72);--pnav-ring:rgb(0 0 0/.1);--pnav-fg:#404040;--pnav-hi:#0a0a0a;--pnav-on:rgb(0 0 0/.08);--pnav-hover:rgb(0 0 0/.05)}' +
    '.pnav,.lang,.pround{background:var(--pnav-bg,rgb(30 30 30/.72));backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 0 0 1px var(--pnav-ring,rgb(255 255 255/.1)),0 10px 40px -10px rgb(0 0 0/.5)}' +
    '.pnav{display:flex;gap:4px;padding:5px;height:54px;border-radius:999px}' +
    '.pnav a{display:flex;align-items:center;height:44px;padding:0 13px;border-radius:999px;color:var(--pnav-fg,#d4d4d4);text-decoration:none;font:400 14px/20px "TikTok Sans",ui-sans-serif,system-ui,sans-serif;white-space:nowrap;transition:background .2s,color .2s}' +
    '.pnav a:hover{background:var(--pnav-hover,rgb(255 255 255/.08));color:var(--pnav-hi,#fff)}.pnav a.on{background:var(--pnav-on,rgb(255 255 255/.14));color:var(--pnav-hi,#fff)}' +
    '.pnav a:focus-visible,.pround:focus-visible,.lang button:focus-visible{outline:2px solid var(--pnav-hi,#fff);outline-offset:-2px}' +
    '.pnav svg,.pround svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
    '.pnav .pl{max-width:0;opacity:0;overflow:hidden;margin-left:0;transition:max-width .35s cubic-bezier(.32,.72,0,1),opacity .2s,margin-left .35s cubic-bezier(.32,.72,0,1)}' +
    '.pnav.open .pl{max-width:140px;opacity:1;margin-left:8px}' +
    '.pround{display:grid;place-items:center;width:54px;height:54px;border:0;border-radius:50%;color:var(--pnav-fg,#d4d4d4);cursor:pointer;transition:color .2s,transform .2s}.pround:hover{color:var(--pnav-hi,#fff)}.pround:active{transform:scale(.94)}' +
    '.pround .moon{display:none}html:not(.dark) .pround .sun{display:none}html:not(.dark) .pround .moon{display:block}' +
    '.lang{position:relative;display:flex;height:54px;padding:5px;border-radius:999px}' +
    '.lang .th{position:absolute;top:5px;left:5px;width:44px;height:44px;border-radius:50%;background:var(--pnav-on,rgb(255 255 255/.14));transition:transform .45s cubic-bezier(.32,.72,0,1);pointer-events:none}' +
    '.lang[data-l=vi] .th{transform:translateX(44px)}' +
    '.lang button{position:relative;width:44px;height:44px;border:0;border-radius:50%;background:transparent;font:500 13px "TikTok Sans",sans-serif;color:var(--pnav-fg,#a1a1a1);cursor:pointer;transition:color .2s}.lang button.on,.lang button:hover{color:var(--pnav-hi,#fafafa)}' +
    /* nút Về portfolio: quả cầu chấm mở rộng thành mũi tên khi rê, như nút CV ở trang chủ */
    '.pcta{--c-bg:#e5e5e5;--c-fg:#171717;--o-bg:#262626;--o-fg:#fafafa;position:relative;display:inline-flex;align-items:center;overflow:hidden;flex:none;background:var(--c-bg);color:var(--c-fg);padding:6px;height:52px;border-radius:9999px;text-decoration:none;user-select:none;box-shadow:0 10px 40px -10px rgb(0 0 0/.3);transition:transform .3s cubic-bezier(0,0,.2,1)}' +
    'html:not(.dark) .pcta{--c-bg:#171717;--c-fg:#fafafa;--o-bg:#f5f5f5;--o-fg:#171717}' +
    '.pcta:active{transform:scale(.97)}.pcta:focus-visible{outline:2px solid var(--pnav-hi,#fff);outline-offset:2px}' +
    '.pcta .orb{position:absolute;top:6px;bottom:6px;left:6px;z-index:10;overflow:hidden;width:40px;border-radius:20px;background:var(--o-bg);color:var(--o-fg);transition:width .5s cubic-bezier(.2,.9,.25,1)}' +
    '.pcta .dots{position:absolute;inset:0 auto 0 0;width:40px;display:grid;place-items:center;transition:opacity .15s}.pcta .dots svg{width:20px;height:28px}' +
    '.pcta .arrows{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-around;padding:0 12px}' +
    '.pcta .arrows span{display:inline-grid;place-items:center;opacity:0;transform:translateX(-6px);transition:opacity .2s ease-out,transform .2s ease-out}.pcta .arrows span:nth-child(2){color:color-mix(in srgb,currentColor 75%,transparent)}.pcta .arrows span:nth-child(3){color:color-mix(in srgb,currentColor 50%,transparent)}.pcta .arrows span:nth-child(4){color:color-mix(in srgb,currentColor 30%,transparent)}.pcta .arrows span:nth-child(5){color:color-mix(in srgb,currentColor 15%,transparent)}' +
    '.pcta .arrows svg{width:20px;height:28px;fill:currentColor;stroke:none}' +
    '.pcta .lbl{position:relative;margin:0 20px 0 54px;white-space:nowrap;font:500 16px/24px "TikTok Sans",ui-sans-serif,system-ui,sans-serif;letter-spacing:0;transition:opacity .15s ease-out,transform .15s ease-out}' +
    '.pcta:hover .orb,.pcta:focus-visible .orb{width:calc(100% - 12px)}.pcta:hover .dots,.pcta:focus-visible .dots{opacity:0}.pcta:hover .lbl,.pcta:focus-visible .lbl{opacity:0;transform:translateX(12px)}' +
    '.pcta:hover .arrows span,.pcta:focus-visible .arrows span{opacity:1;transform:none}' +
    '.pcta:hover .arrows span:nth-child(1){transition-delay:.04s}.pcta:hover .arrows span:nth-child(2){transition-delay:.07s}.pcta:hover .arrows span:nth-child(3){transition-delay:.1s}.pcta:hover .arrows span:nth-child(4){transition-delay:.13s}.pcta:hover .arrows span:nth-child(5){transition-delay:.16s}' +
    /* đổi giao diện bằng vòng tròn lan ra từ nút (View Transitions) */
    '@property --theme-reveal{syntax:"<length>";inherits:false;initial-value:0px}' +
    'html.theme-reveal::view-transition-old(root){mix-blend-mode:normal;animation:none}' +
    'html.theme-reveal::view-transition-new(root){mix-blend-mode:normal;-webkit-mask-image:radial-gradient(circle at var(--theme-reveal-x,50%) var(--theme-reveal-y,0%),#000 calc(var(--theme-reveal)*.65),transparent var(--theme-reveal));mask-image:radial-gradient(circle at var(--theme-reveal-x,50%) var(--theme-reveal-y,0%),#000 calc(var(--theme-reveal)*.65),transparent var(--theme-reveal));animation:.8s cubic-bezier(.16,1,.3,1) both theme-reveal}' +
    '::view-transition-group(root){animation-duration:0s}@keyframes theme-reveal{0%{--theme-reveal:0px}to{--theme-reveal:var(--theme-reveal-end,150vmax)}}' +
    '@media(max-width:700px){.bar{gap:8px;padding:0 8px}.pnav.open .pl{max-width:0;opacity:0;margin-left:0}.pnav{height:48px;padding:4px;gap:2px}.pnav a{height:40px;padding:0 10px}.lang{height:48px;padding:4px}.lang .th{top:4px;left:4px;width:40px;height:40px}.lang[data-l=vi] .th{transform:translateX(40px)}.lang button{width:40px;height:40px;font-size:12px}.pround{width:48px;height:48px}.pcta{display:none}}' +
    '@media(max-width:380px){.bar{gap:4px;padding:0 4px}.pnav a{padding:0 7px}.pnav{padding:3px}.pround{width:44px;height:44px}.lang button{width:34px}.lang .th{width:34px}.lang[data-l=vi] .th{transform:translateX(34px)}}' +
    '@media(prefers-reduced-motion:reduce){.pnav .pl,.pcta .orb{transition:none}}';

  /* làm mờ dần ở mép trên và dưới màn hình khi cuộn, giống trang chính: nhiều lớp backdrop-filter xếp chồng, mỗi lớp phủ một dải */
  var edgeCss = '.pedge{position:fixed;left:0;right:0;height:96px;pointer-events:none;z-index:25}.pedge.top{top:0}.pedge.bottom{bottom:0}.pedge>div{position:absolute;inset:0}' +
    '#side~.pedge{left:256px}@media(max-width:900px){#side~.pedge{left:0}}';
  function mountEdges() {
    if (document.querySelector('.pedge')) return;
    var blurs = [.5, 1, 2, 4, 7, 11];
    ['top', 'bottom'].forEach(function (k) {
      var e = document.createElement('div'); e.className = 'pedge ' + k; e.setAttribute('aria-hidden', 'true');
      var dir = k === 'top' ? 'to bottom' : 'to top';
      e.innerHTML = blurs.map(function (b, i) {
        var end = 100 - i * 15, m = 'linear-gradient(' + dir + ',#000 0%,#000 ' + Math.max(0, end - 22) + '%,transparent ' + end + '%)';
        return '<div style="backdrop-filter:blur(' + b + 'px);-webkit-backdrop-filter:blur(' + b + 'px);-webkit-mask-image:' + m + ';mask-image:' + m + '"></div>';
      }).join('');
      document.body.appendChild(e);
    });
  }
  function mount() {
    var bar = document.querySelector('.bar'); if (!bar) return;
    var st = document.createElement('style'); st.textContent = css + edgeCss; document.head.appendChild(st);
    mountEdges();
    ['nav.nav', 'a.cta', '#theme', '.round'].forEach(function (q) { bar.querySelectorAll(q).forEach(function (n) { n.remove(); }); });
    var nav = document.createElement('nav'); nav.className = 'pnav'; nav.setAttribute('aria-label', 'Portfolio');
    nav.innerHTML = ITEMS.map(function (i) { return '<a href="../index.html#' + i[0] + '"' + (i[0] === ACTIVE ? ' class="on" aria-current="page"' : '') + ' aria-label="' + i[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + i[2] + '</svg><span class="pl" aria-hidden="true">' + i[1] + '</span></a>'; }).join('');
    var t = 0, open = function (on) { clearTimeout(t); if (on) nav.classList.add('open'); else t = setTimeout(function () { nav.classList.remove('open'); }, 240); };
    nav.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(true); });
    nav.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') open(false); });
    nav.addEventListener('focusin', function () { open(true); });
    nav.addEventListener('focusout', function (e) { if (!nav.contains(e.relatedTarget)) open(false); });
    bar.insertBefore(nav, bar.firstChild);
    /* EN | VI */
    var lg = bar.querySelector('.lang');
    if (!lg) {
      lg = document.createElement('div'); lg.className = 'lang'; lg.setAttribute('role', 'group'); lg.setAttribute('aria-label', T('Đổi ngôn ngữ', 'Switch language'));
      lg.innerHTML = '<span class="th"></span><button type="button" data-lang="en" lang="en">EN</button><button type="button" data-lang="vi" lang="vi">VI</button>';
      bar.appendChild(lg);
    }
    lg.dataset.l = lang;
    lg.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.lang === lang);
      b.onclick = function () { if (b.dataset.lang === lang) return; try { localStorage.setItem('lang', b.dataset.lang); } catch (e) { } location.reload(); };
    });
    /* nút đổi giao diện */
    var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'pround'; tb.id = 'themeBtn'; tb.setAttribute('aria-label', T('Đổi giao diện sáng tối', 'Switch light / dark theme'));
    tb.innerHTML = '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true">' + SUN + '</svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true">' + MOON + '</svg>';
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    tb.onclick = function () {
      var next = root.classList.contains('dark') ? 'light' : 'dark';
      var apply = function () { applyTheme(next); try { localStorage.setItem('theme', next); } catch (e) { } window.dispatchEvent(new CustomEvent('labtheme', { detail: next })); };
      if (!document.startViewTransition || reduce) return apply();
      var r = tb.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      root.style.setProperty('--theme-reveal-x', x + 'px'); root.style.setProperty('--theme-reveal-y', y + 'px');
      root.style.setProperty('--theme-reveal-end', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.15 + 'px');
      root.classList.add('theme-reveal');
      var vt = document.startViewTransition(apply); vt.finished.finally(function () { root.classList.remove('theme-reveal'); });
    };
    bar.appendChild(tb);
    /* Về portfolio */
    var cta = document.createElement('a'); cta.className = 'pcta'; cta.href = '../assets/cv/TranTungDuc-CV-' + (lang === 'en' ? 'EN' : 'VI') + '.pdf'; cta.target = '_blank'; cta.rel = 'noopener noreferrer';
    cta.innerHTML = '<span class="orb"><span class="dots">' + CH + '</span><span class="arrows" aria-hidden="true">' + ('<span>' + CH + '</span>').repeat(5) + '</span></span><span class="lbl">' + T('CV của tôi', 'My Resume') + '</span><span class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + T(' (PDF, mở trong tab mới)', ' (PDF, opens in a new tab)') + '</span>';
    bar.appendChild(cta);
    window.dispatchEvent(new CustomEvent('labtheme', { detail: theme }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
