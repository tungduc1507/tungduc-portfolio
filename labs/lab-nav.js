/* Thanh trên cùng chung cho mọi trang con (dự án, dự án cá nhân, Component Library, 404), cùng bố cục với trang chủ:
   menu và nút CV ở giữa, EN | VI với nút sáng tối ở góc phải. Điện thoại: nút 3 gạch và nút CV bên trái, sáng tối bên phải, EN | VI ở góc dưới.
   - Ngôn ngữ (localStorage "lang"): mặc định EN; bấm EN/VI thì đổi chữ ngay tại chỗ, không tải lại trang (xem Lang trong js/content.js),
     rồi báo bằng sự kiện "lablang".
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
    ['home', ['Trang chủ', 'Home'], '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'],
    ['work', ['Dự án', 'Work'], '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>'],
    ['experiments', ['Thử nghiệm', 'Experiments'], '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>'],
    ['about', ['Giới thiệu', 'About'], '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'],
    ['stack', ['Công cụ', 'Tools'], '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>']
  ];
  var nm = function (i) { return T(i[1][0], i[1][1]); };
  var ACTIVE = window.LAB_ACTIVE || 'experiments';
  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>';
  var CH = '<svg viewBox="0 0 20 28" fill="currentColor" aria-hidden="true"><circle cx="5" cy="5" r="2"/><circle cx="10.5" cy="9.5" r="2"/><circle cx="16" cy="14" r="2"/><circle cx="10.5" cy="18.5" r="2"/><circle cx="5" cy="23" r="2"/></svg>';

  var css = ':where(html:not(.dark)){--pnav-bg:rgb(255 255 255/.72);--pnav-ring:rgb(0 0 0/.1);--pnav-fg:#404040;--pnav-hi:#0a0a0a;--pnav-on:rgb(0 0 0/.08);--pnav-hover:rgb(0 0 0/.05)}' +
    '.pnav,.lang,.pround{background:var(--pnav-bg,rgb(30 30 30/.72));backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 0 0 1px var(--pnav-ring,rgb(255 255 255/.1)),0 10px 40px -10px rgb(0 0 0/.5)}' +
    '.pnav{display:flex;gap:4px;padding:4px;height:52px;border-radius:999px}' +
    '.pnav a{display:flex;align-items:center;height:44px;padding:0 13px;border-radius:999px;color:var(--pnav-fg,#d4d4d4);text-decoration:none;font:400 14px/20px "TikTok Sans",ui-sans-serif,system-ui,sans-serif;white-space:nowrap;transition:background .2s,color .2s}' +
    '.pnav a:hover{color:var(--pnav-hi,#fff)}' +
    '.pnav a:focus-visible,.pround:focus-visible,.lang button:focus-visible{outline:2px solid var(--pnav-hi,#fff);outline-offset:-2px}' +
    '.pnav svg,.pround svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
    '.pnav .pl{max-width:0;opacity:0;overflow:hidden;margin-left:0;transition:max-width .35s cubic-bezier(.32,.72,0,1),opacity .2s,margin-left .35s cubic-bezier(.32,.72,0,1)}' +
    '.pnav.open .pl{max-width:170px;opacity:1;margin-left:8px}' +
    '.pround{display:grid;place-items:center;position:fixed;top:24px;right:24px;width:52px;height:52px;border:0;border-radius:50%;color:var(--pnav-fg,#d4d4d4);cursor:pointer;transition:color .2s,transform .2s}.pround:hover{color:var(--pnav-hi,#fff)}.pround:active{transform:scale(.94)}' +
    '.pround .moon{display:none}html:not(.dark) .pround .sun{display:none}html:not(.dark) .pround .moon{display:block}' +
    '.lang{position:fixed;top:24px;right:84px;display:flex;height:52px;padding:4px;border-radius:999px}' +
    '.lang .th{position:absolute;top:4px;left:4px;width:44px;height:44px;border-radius:50%;background:var(--pnav-on,rgb(255 255 255/.14));transition:transform .45s cubic-bezier(.32,.72,0,1);pointer-events:none}' +
    '.lang[data-l=vi] .th{transform:translateX(44px)}' +
    '.lang button{position:relative;width:44px;height:44px;border:0;border-radius:50%;background:transparent;font:500 13px "TikTok Sans",sans-serif;color:var(--pnav-fg,#a1a1a1);cursor:pointer;transition:color .2s}.lang button.on,.lang button:hover{color:var(--pnav-hi,#fafafa)}' +
    /* chừa chỗ cho cụm EN | VI và sáng tối ở góc phải; trang có cột bên trái (256px) thì cần màn rộng hơn mới cân hai bên */
    '@media(min-width:701px){.bar{box-sizing:border-box;padding:0 184px 0 16px}}@media(min-width:1200px){.bar:not(.has-side){padding:0 190px}}@media(min-width:1440px){.bar.has-side{padding:0 190px}}' +
    /* nút CV: quả cầu chấm mở rộng thành mũi tên khi rê, như trang chủ */
    '.pcta{--c-bg:#e5e5e5;--c-fg:#171717;--o-bg:#262626;--o-fg:#fafafa;position:relative;display:inline-flex;align-items:center;overflow:hidden;flex:none;background:var(--c-bg);color:var(--c-fg);padding:6px;height:52px;border-radius:9999px;text-decoration:none;user-select:none;box-shadow:0 10px 40px -10px rgb(0 0 0/.3);transition:transform .3s cubic-bezier(0,0,.2,1)}' +
    'html:not(.dark) .pcta{--c-bg:#171717;--c-fg:#fafafa;--o-bg:#f5f5f5;--o-fg:#171717}' +
    '.pcta:active{transform:scale(.97)}.pcta:focus-visible{outline:2px solid var(--pnav-hi,#fff);outline-offset:2px}' +
    '.pcta .corb{position:absolute;top:6px;bottom:6px;left:6px;z-index:10;overflow:hidden;width:40px;height:auto;margin:0;opacity:1;-webkit-mask:none;mask:none;border-radius:20px;background:var(--o-bg);color:var(--o-fg);transition:width .5s cubic-bezier(.2,.9,.25,1)}' +
    '.pcta .dots{position:absolute;inset:0 auto 0 0;width:40px;display:grid;place-items:center;transition:opacity .15s}.pcta .dots svg{width:20px;height:28px;fill:currentColor;stroke:none}' +
    '.pcta .arrows{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-around;padding:0 12px}' +
    '.pcta .arrows span{display:inline-grid;place-items:center;opacity:0;transform:translateX(-6px);transition:opacity .2s ease-out,transform .2s ease-out}.pcta .arrows span:nth-child(2){color:color-mix(in srgb,currentColor 75%,transparent)}.pcta .arrows span:nth-child(3){color:color-mix(in srgb,currentColor 50%,transparent)}.pcta .arrows span:nth-child(4){color:color-mix(in srgb,currentColor 30%,transparent)}.pcta .arrows span:nth-child(5){color:color-mix(in srgb,currentColor 15%,transparent)}' +
    '.pcta .arrows svg{width:20px;height:28px;fill:currentColor;stroke:none}' +
    '.pcta .lbl{position:relative;margin:0 20px 0 54px;white-space:nowrap;font:500 16px/24px "TikTok Sans",ui-sans-serif,system-ui,sans-serif;letter-spacing:0;transition:opacity .15s ease-out,transform .15s ease-out}' +
    '.pcta:hover .corb,.pcta:focus-visible .corb{width:calc(100% - 12px)}.pcta:hover .dots,.pcta:focus-visible .dots{opacity:0}.pcta:hover .lbl,.pcta:focus-visible .lbl{opacity:0;transform:translateX(12px)}' +
    '.pcta:hover .arrows span,.pcta:focus-visible .arrows span{opacity:1;transform:none}' +
    '.pcta:hover .arrows span:nth-child(1){transition-delay:.04s}.pcta:hover .arrows span:nth-child(2){transition-delay:.07s}.pcta:hover .arrows span:nth-child(3){transition-delay:.1s}.pcta:hover .arrows span:nth-child(4){transition-delay:.13s}.pcta:hover .arrows span:nth-child(5){transition-delay:.16s}' +
    /* đổi giao diện bằng vòng tròn lan ra từ nút (View Transitions) */
    '.pnav .pl .chev{display:inline-block;width:14px;height:14px;margin:-2px 0 0 4px;vertical-align:middle;opacity:.6;transition:transform .2s}.pnav a.pm-open .pl .chev{transform:rotate(180deg)}.pnav a.pm-open{background:var(--pnav-hover,rgb(255 255 255/.08));color:var(--pnav-hi,#fff)}' +
    '.pwrap{position:relative;display:inline-flex;max-width:100%;min-width:0}' +
    '.pm{position:absolute;top:calc(100% + 8px);left:0;z-index:40;width:min(720px,calc(100vw - 16px));padding:6px;border-radius:22px;background:#fff;border:1px solid rgb(0 0 0/.06);box-shadow:0 24px 60px -20px rgb(0 0 0/.3),inset 0 1px 0 rgb(255 255 255/.8);color:#0a0a0a;opacity:0;transform:translateY(-6px) scale(.98);transform-origin:top left;pointer-events:none;visibility:hidden;transition:opacity .2s,transform .25s cubic-bezier(.32,.72,0,1),visibility 0s .25s}' +
    'html.dark .pm{background:#171717;border-color:rgb(255 255 255/.1);box-shadow:0 24px 60px -20px rgb(0 0 0/.8),inset 0 1px 0 rgb(255 255 255/.06);color:#fafafa}' +
    '.pm.open{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition-delay:0s}' +
    '.pm-body{display:flex;gap:6px}.pm-prev{flex:0 0 42%;min-width:0;align-self:flex-start;border-radius:16px;background:rgb(0 0 0/.04);padding:6px;display:flex;flex-direction:column;gap:8px}html.dark .pm-prev{background:rgb(255 255 255/.05)}' +
    '.pm-thumb{position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:12px;background:#0a0a0a}.pm-thumb img,.pm-thumb video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}' +
    '.pm-lock{position:absolute;inset:0;display:grid;place-items:center;color:#f4f4f5}.pm-lock span{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:9999px;background:rgb(255 255 255/.1);box-shadow:inset 0 0 0 1px rgb(255 255 255/.18);backdrop-filter:blur(10px);font:500 12px/16px \"TikTok Sans\",ui-sans-serif,system-ui,sans-serif}.pm-lock svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.pm-desc{margin:0;padding:0 6px;font-size:13px;line-height:18px;opacity:.85;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.pm-meta{margin:0;padding:0 6px 4px;display:flex;justify-content:space-between;gap:12px;font-size:12px;line-height:16px;color:#737373}html.dark .pm-meta{color:#a1a1a1}.pm-meta span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pm-meta span:last-child{flex:none}' +
    '.pm-list{flex:1;min-width:0}.pm-label{margin:0;padding:6px 10px;font:400 11px/16.5px \"IBM Plex Mono\",ui-monospace,monospace;letter-spacing:.025em;text-transform:uppercase;color:#737373}html.dark .pm-label{color:#a1a1a1}' +
    '.pm-list ul{display:grid;gap:2px;list-style:none;margin:0;padding:0}.pm-list li a{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:14px;color:inherit;text-decoration:none;transition:background-color .15s}.pm-list li a:hover,.pm-list li a.on,.pm-list li a:focus-visible{background:rgb(0 0 0/.05)}html.dark .pm-list li a:hover,html.dark .pm-list li a.on,html.dark .pm-list li a:focus-visible{background:rgb(255 255 255/.06)}' +
    '.pm-ic{display:grid;place-items:center;width:36px;height:36px;flex:none;border-radius:10px;background:rgb(0 0 0/.06);color:rgb(10 10 10/.7);transition:background-color .15s,color .15s}html.dark .pm-ic{background:rgb(255 255 255/.08);color:rgb(250 250 250/.7)}' +
    '.pm-list li a:hover .pm-ic,.pm-list li a:focus-visible .pm-ic{background:#0a0a0a;color:#fff}html.dark .pm-list li a:hover .pm-ic,html.dark .pm-list li a:focus-visible .pm-ic{background:#fafafa;color:#0a0a0a}.pm-ic svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.pm-tx{display:grid;min-width:0}.pm-tx b{font:500 15px/20px \"TikTok Sans\",ui-sans-serif,system-ui,sans-serif}.pm-tx small{font:400 13px/18px \"TikTok Sans\",ui-sans-serif,system-ui,sans-serif;color:#737373;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html.dark .pm-tx small{color:#a1a1a1}' +
    '.pm-foot{margin-top:6px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:1px solid rgb(0 0 0/.06);padding:10px 10px 4px;font:400 11px/16.5px \"IBM Plex Mono\",ui-monospace,monospace;letter-spacing:-.04em;color:#737373}html.dark .pm-foot{border-top-color:rgb(255 255 255/.08);color:#a1a1a1}.pm-foot a{color:#0a0a0a;text-decoration:none}html.dark .pm-foot a{color:#fafafa}.pm-foot a:hover{text-decoration:underline}' +
    '@media(max-width:700px){.pm{display:none}}' +
    '@property --theme-reveal{syntax:"<length>";inherits:false;initial-value:0px}' +
    'html.theme-reveal::view-transition-old(root){mix-blend-mode:normal;animation:none}' +
    'html.theme-reveal::view-transition-new(root){mix-blend-mode:normal;-webkit-mask-image:radial-gradient(circle at var(--theme-reveal-x,50%) var(--theme-reveal-y,0%),#000 calc(var(--theme-reveal)*.65),transparent var(--theme-reveal));mask-image:radial-gradient(circle at var(--theme-reveal-x,50%) var(--theme-reveal-y,0%),#000 calc(var(--theme-reveal)*.65),transparent var(--theme-reveal));animation:.8s cubic-bezier(.16,1,.3,1) both theme-reveal}' +
    '::view-transition-group(root){animation-duration:0s}@keyframes theme-reveal{0%{--theme-reveal:0px}to{--theme-reveal:var(--theme-reveal-end,150vmax)}}' +
    /* điện thoại: thanh điều hướng thu vào nút 3 gạch, bấm mới xổ danh sách, giống trang chủ */
    '.pburger,.ps{display:none}' +
    '@media(max-width:700px){.bar{gap:8px;padding:0 80px 0 8px;justify-content:flex-start}' +
    '.pburger{display:grid;place-items:center;flex:none;width:52px;height:52px;padding:0;border:0;border-radius:50%;background:var(--pnav-bg,rgb(30 30 30/.72));backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 0 0 1px var(--pnav-ring,rgb(255 255 255/.1)),0 10px 40px -10px rgb(0 0 0/.5);color:var(--pnav-hi,#fff);cursor:pointer}.pburger:focus-visible{outline:2px solid var(--pnav-hi,#fff);outline-offset:-2px}' +
    '.pburger svg{grid-area:1/1;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;transition:opacity .2s,transform .3s cubic-bezier(.32,.72,0,1)}.pburger .x{opacity:0;transform:rotate(-60deg) scale(.7)}.pwrap.nav-on .pburger .x{opacity:1;transform:none}.pwrap.nav-on .pburger .b{opacity:0;transform:rotate(60deg) scale(.7)}' +
    '.pnav{position:absolute;top:calc(100% + 12px);left:0;flex-direction:column;gap:2px;box-sizing:border-box;width:calc(100vw - 16px);height:auto;max-height:calc(100vh - 172px);max-height:calc(100dvh - 172px);padding:10px;border-radius:28px;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none;background:#fff;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:0 0 0 1px rgb(0 0 0/.06),0 24px 60px -20px rgb(0 0 0/.3);opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-8px) scale(.97);transform-origin:top left;transition:opacity .2s,transform .3s cubic-bezier(.32,.72,0,1),visibility 0s .3s}html.dark .pnav{background:#171717;box-shadow:0 0 0 1px rgb(255 255 255/.1),0 24px 60px -20px rgb(0 0 0/.8)}' +
    '.pwrap.nav-on .pnav{opacity:1;visibility:visible;pointer-events:auto;transform:none;transition-delay:0s}' +
    '.pnav>a{flex:none;height:46px;padding:0 14px;gap:12px;border-radius:14px;font-size:16px}.pnav svg{width:16px;height:16px}.pnav .pl,.pnav.open .pl{display:flex;flex:1;align-items:center;justify-content:space-between;max-width:none;margin:0;opacity:1}.pnav .pl .chev{width:16px;height:16px;margin:0;transition:transform .3s cubic-bezier(.32,.72,0,1)}.pnav a.on{color:var(--pnav-hi,#fff)}.pnav>a.on:not([aria-haspopup])::after{content:"";width:6px;height:6px;margin:0 1px 0 auto;border-radius:50%;background:currentColor}.pnav>a.on:not([aria-haspopup]) .pl{flex:none}' +
    /* Dự án / Thử nghiệm xổ ra ngay trong danh sách, giống trang chủ */
    '.pnav>a.ps-open{background:var(--pnav-hover,rgb(255 255 255/.05))}.pnav>a.ps-open .pl .chev{transform:rotate(180deg)}' +
    '.ps{display:grid;flex:none;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows .3s cubic-bezier(.32,.72,0,1),opacity .2s,visibility 0s .3s}.ps.open{grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows .3s cubic-bezier(.32,.72,0,1),opacity .3s}' +
    '.ps ul{display:flex;flex-direction:column;gap:2px;min-width:0;min-height:0;margin:0;padding:0;overflow:hidden;list-style:none}.ps li:first-child{margin-top:4px}.ps li:last-child{margin-bottom:4px}' +
    '.ps .pm-tx b,.ps .pm-tx small{letter-spacing:-.04em}'+
    '.pnav .ps a{height:auto;gap:12px;padding:8px 10px;border-radius:12px;color:var(--pnav-hi,#fafafa)}.pnav .ps a:active{background:var(--pnav-hover,rgb(255 255 255/.08))}}' +
    /* điện thoại: EN | VI nằm ở góc dưới bên phải như trang chủ; thông báo nhỏ của trang nhích lên trên nút */
    '@media(max-width:700px){.lang{top:auto;right:14px;bottom:14px}.toast,.toasts{bottom:84px}}' +
    '@media(prefers-reduced-motion:reduce){.pnav,.pwrap.nav-on .pnav,.pburger svg,.pnav .pl,.pnav .pl .chev,.ps,.ps.open,.pcta .corb{transition:none}}';

  /* làm mờ dần ở mép trên và dưới màn hình khi cuộn, giống trang chính: nhiều lớp backdrop-filter xếp chồng, mỗi lớp phủ một dải */
  var edgeCss = '.pedge{position:fixed;left:0;right:0;height:96px;pointer-events:none;z-index:25}.pedge.top{top:0}.pedge.bottom{bottom:0}.pedge>div{position:absolute;inset:0}' +
    '#side~.pedge{left:256px}@media(max-width:900px){#side~.pedge{left:0}}';
  function mountEdges() {
    if (document.querySelector('.pedge')) return;
    var blurs = [.8, 2.5, 6, 11];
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
  /* menu xổ xuống Dự án / Thử nghiệm giống trang chủ: ảnh xem trước + danh sách, bấm để sang trang chi tiết */
  var MI = {"candlestick": "<path d=\"M9 5v4\"/><rect width=\"4\" height=\"6\" x=\"7\" y=\"9\" rx=\"1\"/><path d=\"M9 15v2\"/><path d=\"M17 3v2\"/><rect width=\"4\" height=\"8\" x=\"15\" y=\"5\" rx=\"1\"/><path d=\"M17 13v3\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/>", "trending-up": "<path d=\"M16 7h6v6\"/><path d=\"m22 7-8.5 8.5-5-5L2 17\"/>", "landmark": "<path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/><path d=\"M10 18v-7\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"m12 2 8 5H4z\"/>", "clipboard-plus": "<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M9 14h6\"/><path d=\"M12 17v-6\"/>", "stethoscope": "<path d=\"M11 2v2\"/><path d=\"M5 2v2\"/><path d=\"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1\"/><path d=\"M8 15a6 6 0 0 0 12 0v-3\"/><circle cx=\"20\" cy=\"10\" r=\"2\"/>", "moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>", "workflow": "<rect width=\"8\" height=\"8\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 11v4a2 2 0 0 0 2 2h4\"/><rect width=\"8\" height=\"8\" x=\"13\" y=\"13\" rx=\"2\"/>", "cpu": "<rect width=\"16\" height=\"16\" x=\"4\" y=\"4\" rx=\"2\"/><rect width=\"6\" height=\"6\" x=\"9\" y=\"9\" rx=\"1\"/><path d=\"M15 2v2\"/><path d=\"M15 20v2\"/><path d=\"M2 15h2\"/><path d=\"M2 9h2\"/><path d=\"M20 15h2\"/><path d=\"M20 9h2\"/><path d=\"M9 2v2\"/><path d=\"M9 20v2\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>", "layers": "<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>", "sparkles": "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/><path d=\"M20 3v4\"/><path d=\"M22 5h-4\"/><path d=\"M4 17v2\"/><path d=\"M5 18H3\"/>", "chevron-down": "<path d=\"m6 9 6 6 6-6\"/>", "lock": "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>", "shapes": "<path d=\"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"3.5\"/>", "globe": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>", "activity": "<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>", "plug": "<path d=\"M12 22v-5\"/><path d=\"M9 8V2\"/><path d=\"M15 8V2\"/><path d=\"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>", "component": "<path d=\"M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z\"/><path d=\"M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z\"/><path d=\"M8.916 17.912a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z\"/><path d=\"M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z\"/>"};
  function ico(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (MI[n] || MI.layers) + '</svg>'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function small() { return innerWidth <= 700; }
  /* phim ngắn của EMR Vinmec trong ô xem trước: chỉ tải khi rê tới dự án đó */
  function needReel(cb) {
    if (window.EMRReel) return cb();
    if (!document.querySelector('link[href*="emr-wf.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/emr-wf.css?v=1799300000'; document.head.appendChild(l); }
    var s = document.createElement('script'); s.src = '/js/emr-reel.js?v=1800100000'; s.onload = cb; document.head.appendChild(s);
  }
  function initMenus(pw, nav) {
    var links = {}; nav.querySelectorAll('a').forEach(function (a) { var id = a.getAttribute('href').split('#')[1]; if (id === 'work' || id === 'experiments') links[id] = a; });
    Object.keys(links).forEach(function (id) { var pl = links[id].querySelector('.pl'); if (pl) pl.insertAdjacentHTML('beforeend', '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true">' + MI['chevron-down'] + '</svg>'); links[id].setAttribute('aria-haspopup', 'true'); links[id].setAttribute('aria-expanded', 'false'); });
    var panels = {}, pr = {}, closeT = 0, intentT = 0, touch = !matchMedia('(hover: hover)').matches;
    function closeAll() { Object.keys(panels).forEach(function (k) { panels[k].classList.remove('open'); links[k].classList.remove('pm-open'); links[k].setAttribute('aria-expanded', 'false'); panels[k].querySelectorAll('video').forEach(function (v) { v.pause(); }); if (pr[k] && pr[k].r) pr[k].r.play(false); }); }
    function dataOf(id) {
      var S = window.SITE, M = (window.STR && window.STR.mm) || {}, up = '/';
      var items, label, foot, more, href;
      if (id === 'work') {
        label = M.work; foot = S.projects.length + ' ' + M.cases; more = M.all; href = up + '#work';
        items = S.projects.map(function (p) { return { icon: p.icon || p.feats[0][0], t: p.short, d: p.sub + ' · ' + p.year, go: 'project/' + p.slug, year: p.year, text: p.title[0] + ' ' + p.title[1], left: p.sub, img: up + 'assets/projects/' + p.cover + '.jpg', vid: p.video ? up + 'assets/projects/video/' + p.video + '-m.mp4' : '', wf: p.wf, lock: p.locked ? p.bd : '' }; });
        items.forEach(function (i) { i.go = up + 'work/' + i.go; });
      } else {
        label = M.exp; foot = M.expFoot; more = M.expMore; href = up + '#experiments';
        items = S.experiments.map(function (e, k) { return { icon: /moonlight/.test(e.href) ? 'moon' : ['cpu', 'sparkles'][k % 2], t: e.t, d: e.href === '#' ? M.soon : e.sub + ' · ' + e.year, go: e.href === '#' ? '' : (/^https?:/.test(e.href) ? e.href : up + e.href), year: e.year, text: e.d, left: e.sub, img: up + 'assets/exp/' + e.video + '.jpg', vid: e.video ? up + 'assets/exp/' + e.video + '-m.mp4' : '' }; });
      }
      return { items: items, label: label, foot: foot, more: more, href: href };
    }
    function build(id) {
      var d = dataOf(id), items = d.items, label = d.label, foot = d.foot, more = d.more, href = d.href;
      var m = document.createElement('div'); m.className = 'pm'; m.setAttribute('role', 'menu');
      var prev = function (i) { return '<div class="pm-thumb"' + (i.wf ? ' data-reel>' : '>') + (i.wf ? '' : i.lock ? '<div class="pm-lock" style="background:' + i.lock + '"><span>' + ico('lock') + T('Thiết kế được bảo mật', 'Design kept private') + '</span></div>' : '<img src="' + i.img + '" alt="" draggable="false">' + (i.vid ? '<video src="' + i.vid + '" poster="' + i.img + '" muted loop playsinline autoplay preload="auto" aria-hidden="true" tabindex="-1"></video>' : '')) + '</div><p class="pm-desc">' + esc(i.text) + '</p><p class="pm-meta"><span>' + esc(i.left) + '</span><span>' + esc(i.year) + '</span></p>'; };
      m.innerHTML = '<div class="pm-body"><div class="pm-prev">' + prev(items[0]) + '</div><div class="pm-list"><p class="pm-label">' + esc(label) + '</p><ul>' + items.map(function (i, k) { return '<li><a href="' + (i.go || '#') + '" role="menuitem" data-k="' + k + '"' + (/^https?:/.test(i.go) ? ' target="_blank" rel="noopener noreferrer"' : '') + '><span class="pm-ic">' + ico(i.icon) + '</span><span class="pm-tx"><b>' + esc(i.t) + '</b><small>' + esc(i.d) + '</small></span></a></li>'; }).join('') + '</ul></div></div><div class="pm-foot"><span>' + esc(foot) + '</span><a href="' + href + '">' + esc(more) + ' →</a></div>';
      var pv = m.querySelector('.pm-prev'), mine = {}; pr[id] = mine;
      var reelOn = function () { if (mine.r) mine.r.disconnect(); mine.r = null; var b = pv.querySelector('[data-reel]'); if (b) needReel(function () { if (!b.isConnected || b.firstChild) return; b.innerHTML = EMRReel.html(); mine.r = EMRReel.init(b.firstChild); mine.r.play(m.classList.contains('open')); }); };
      m.querySelectorAll('.pm-list a').forEach(function (a) { a.addEventListener('mouseenter', function () { pv.innerHTML = prev(items[+a.dataset.k]); reelOn(); m.querySelectorAll('.pm-list a').forEach(function (x) { x.classList.toggle('on', x === a); }); }); });
      pw.appendChild(m); panels[id] = m; reelOn(); return m;
    }
    /* điện thoại: bấm Dự án / Thử nghiệm thì xổ danh sách ngay trong menu, mỗi lúc một mục */
    var subs = {};
    function sub(id) {
      Object.keys(links).forEach(function (k) {
        var on = k === id, a = links[k];
        if (on && !subs[k]) {
          var el = subs[k] = document.createElement('div'); el.className = 'ps'; el.id = 'ps-' + k; a.setAttribute('aria-controls', el.id);
          el.innerHTML = '<ul>' + dataOf(k).items.map(function (i) { return '<li><a href="' + (i.go || '/#experiments') + '"' + (/^https?:/.test(i.go) ? ' target="_blank" rel="noopener noreferrer"' : '') + '><span class="pm-ic">' + ico(i.icon) + '</span><span class="pm-tx"><b>' + esc(i.t) + '</b><small>' + esc(i.d) + '</small></span></a></li>'; }).join('') + '</ul>';
          a.insertAdjacentElement('afterend', el); void el.offsetHeight;
        }
        if (subs[k]) subs[k].classList.toggle('open', on);
        a.classList.toggle('ps-open', on); a.setAttribute('aria-expanded', String(on));
      });
    }
    function open(id) {
      if (small() || !window.SITE || !window.SITE.projects) return;
      closeAll(); var m = panels[id] || build(id), a = links[id];
      var wr = pw.getBoundingClientRect(), want = a.getBoundingClientRect().left - wr.left - 10, w = Math.min(720, innerWidth - 16);
      m.style.left = Math.max(8 - wr.left, Math.min(want, innerWidth - 8 - w - wr.left)) + 'px';
      m.classList.add('open'); a.classList.add('pm-open'); a.setAttribute('aria-expanded', 'true');
      m.querySelectorAll('video').forEach(function (v) { v.play().catch(function () { }); }); if (pr[id].r) pr[id].r.play(true);
    }
    Object.keys(links).forEach(function (id) {
      links[id].addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(closeT); clearTimeout(intentT); intentT = setTimeout(function () { open(id); }, 70); });
      links[id].addEventListener('click', function (e) { if (small()) { if (window.SITE && window.SITE.projects) { e.preventDefault(); sub(links[id].classList.contains('ps-open') ? '' : id); } return; } var m = panels[id]; if (touch || e.detail === 0) { e.preventDefault(); if (m && m.classList.contains('open')) closeAll(); else open(id); } });
    });
    nav.querySelectorAll('a').forEach(function (a) { if (!links.work || (a !== links.work && a !== links.experiments)) a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { clearTimeout(intentT); closeAll(); } }); });
    pw.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') clearTimeout(closeT); });
    pw.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(intentT); closeT = setTimeout(closeAll, 200); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
    document.addEventListener('pointerdown', function (e) { if (!pw.contains(e.target)) closeAll(); });
    /* content.js chưa có trên các trang lab: nạp để lấy danh sách dự án */
    function fetchSite() { var sc = document.createElement('script'); sc.src = '/js/content.js?v=1800000000'; document.head.appendChild(sc); }
    if (!window.SITE) fetchSite();
    var redo = function () { closeAll(); sub(''); Object.keys(panels).forEach(function (k) { panels[k].remove(); }); panels = {}; Object.keys(subs).forEach(function (k) { subs[k].remove(); }); subs = {}; };
    redo.fold = function () { if (small()) sub(''); };
    return redo;   // đổi ngôn ngữ: bỏ menu cũ, lần mở sau dựng lại bằng tiếng mới
  }
  function mount() {
    var bar = document.querySelector('.bar'); if (!bar) return;
    var st = document.createElement('style'); st.textContent = css + edgeCss; document.head.appendChild(st);
    mountEdges();
    ['nav.nav', 'a.cta', '#theme', '.round'].forEach(function (q) { bar.querySelectorAll(q).forEach(function (n) { n.remove(); }); });
    var nav = document.createElement('nav'); nav.className = 'pnav'; nav.setAttribute('aria-label', 'Portfolio');
    nav.innerHTML = ITEMS.map(function (i) { return '<a href="/' + (i[0] === 'home' ? '' : '#' + i[0]) + '"' + (i[0] === ACTIVE ? ' class="on" aria-current="page"' : '') + ' aria-label="' + nm(i) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + i[2] + '</svg><span class="pl" aria-hidden="true">' + nm(i) + '</span></a>'; }).join('');
    var side = !!document.getElementById('side'); bar.classList.toggle('has-side', side);
    /* chữ trong menu: màn rộng thì hiện sẵn, hẹp hơn chỉ còn biểu tượng để không chạm cụm EN | VI */
    var wide = function () { return innerWidth - (side && innerWidth > 900 ? 256 : 0) >= 1000; };
    var pw = document.createElement('div'); pw.className = 'pwrap'; bar.insertBefore(pw, bar.firstChild); pw.appendChild(nav);
    /* nút 3 gạch cho điện thoại */
    var bg = document.createElement('button'), y0 = 0; bg.type = 'button'; bg.className = 'pburger'; bg.setAttribute('aria-label', 'Menu'); bg.setAttribute('aria-expanded', 'false'); bg.setAttribute('aria-controls', 'pnav'); nav.id = 'pnav';
    bg.innerHTML = '<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'; pw.insertBefore(bg, nav);
    var menu = function (on) { y0 = scrollY; pw.classList.toggle('nav-on', on); bg.setAttribute('aria-expanded', String(on)); if (!on) setTimeout(function () { if (!pw.classList.contains('nav-on')) redo.fold(); }, 300); };
    bg.onclick = function () { menu(!pw.classList.contains('nav-on')); };
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && !e.defaultPrevented) menu(false); });
    document.addEventListener('pointerdown', function (e) { if (!pw.contains(e.target)) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pw.classList.contains('nav-on')) { menu(false); bg.focus(); } });
    addEventListener('scroll', function () { if (pw.classList.contains('nav-on') && Math.abs(scrollY - y0) > 60) menu(false); }, { passive: true });
    var redo = initMenus(pw, nav);
    var fit = function () { nav.classList.toggle('open', wide()); }; fit(); addEventListener('resize', fit);
    /* EN | VI */
    var lg = bar.querySelector('.lang');
    if (!lg) {
      lg = document.createElement('div'); lg.className = 'lang'; lg.setAttribute('role', 'group'); lg.setAttribute('aria-label', T('Đổi ngôn ngữ', 'Switch language'));
      lg.innerHTML = '<span class="th"></span><button type="button" data-lang="en" lang="en">EN</button><button type="button" data-lang="vi" lang="vi">VI</button>';
      bar.appendChild(lg);
    }
    var mark = function () { lg.dataset.l = lang; lg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.lang === lang); }); };
    mark();
    lg.querySelectorAll('button').forEach(function (b) {
      b.onclick = function () { swap(b.dataset.lang); };
    });
    function swap(l) {
      if (l === lang || (l !== 'en' && l !== 'vi')) return; lang = l; try { localStorage.setItem('lang', l); } catch (e) { }
      if (window.Lang) Lang.set(l); else { if (window.LabI18n) LabI18n.set(l); root.lang = l; }
      mark(); redo();
      nav.querySelectorAll(':scope>a').forEach(function (a, k) { var n = nm(ITEMS[k]); a.setAttribute('aria-label', n); a.querySelector('.pl').firstChild.nodeValue = n; });
      lg.setAttribute('aria-label', T('Đổi ngôn ngữ', 'Switch language')); tb.setAttribute('aria-label', T('Đổi giao diện sáng tối', 'Switch light / dark theme'));
      cta.href = cvOf(); footCv(); cta.querySelector('.lbl').textContent = T('CV của tôi', 'My Resume'); cta.querySelector('.sr-only').textContent = T(' (PDF, mở trong tab mới)', ' (PDF, opens in a new tab)');
      window.dispatchEvent(new CustomEvent('lablang', { detail: l }));
    }
    addEventListener('pageshow', function (e) { if (e.persisted) try { swap(localStorage.getItem('lang') || 'en'); } catch (x) { } });   // quay lại bằng nút Back sau khi đã đổi ngôn ngữ ở trang khác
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
    /* nút CV, đứng ngay sau menu như trang chủ; link CV ở chân trang (data-cv) đi theo cùng ngôn ngữ */
    function cvOf() { return '/assets/cv/TranTungDuc-CV-' + (lang === 'en' ? 'EN' : 'VI') + '.pdf'; }
    var cta = document.createElement('a'); cta.className = 'pcta'; cta.href = cvOf(); cta.target = '_blank'; cta.rel = 'noopener noreferrer';
    cta.innerHTML = '<span class="corb"><span class="dots">' + CH + '</span><span class="arrows" aria-hidden="true">' + ('<span>' + CH + '</span>').repeat(5) + '</span></span><span class="lbl">' + T('CV của tôi', 'My Resume') + '</span><span class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + T(' (PDF, mở trong tab mới)', ' (PDF, opens in a new tab)') + '</span>';
    bar.insertBefore(cta, pw.nextSibling); footCv();
    function footCv() { document.querySelectorAll('a[data-cv]').forEach(function (a) { a.href = cvOf(); }); }
    window.dispatchEvent(new CustomEvent('labtheme', { detail: theme }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
