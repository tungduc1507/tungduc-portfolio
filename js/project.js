/* Project detail page. Every file under work/project/ is the same thin page; the address picks the case.
   New project or case: copy one of those files to work/project/<slug>.html or work/project/<slug>/<case>.html */
(function () {
  const S = window.SITE, C = window.CASES;
  const T = (vi, en) => (window.LANG === 'en' ? en : vi);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* address: /work/project/<slug>/<case>; older links used /work/project.html?p=<slug>&v=<case> */
  const query = new URLSearchParams(location.search), path = location.pathname.replace(/\.html$/, '').split('/').slice(3).filter(x => x && x !== 'index');
  const slug = path[0] || query.get('p') || S.projects[0].slug;
  const idx = S.projects.findIndex(p => p.slug === slug);
  const p = S.projects[idx]; let c = C[slug];
  let vs = null, vcur = null;
  if (c && c.variants) { vs = c.variants; const vq = path[1] || query.get('v'); vcur = vs.find(x => x.id === vq) || vs[0]; }
  if (!p || !c) { location.replace('/#work'); return; }
  const url = (s, v) => `/work/project/${s}${v ? '/' + v : ''}`;
  query.delete('p'); query.delete('v');
  const clean = url(slug, vs && vs.some(x => x.id === (path[1] || new URLSearchParams(location.search).get('v'))) ? vcur.id : '');
  if (location.pathname !== clean || location.search) history.replaceState(history.state, '', clean + (String(query) ? '?' + query : '') + location.hash);
  /* tiêu đề nằm sẵn trong từng tệp HTML; link kiểu cũ (?p=) dùng chung một tệp nên phải viết lại */
  const canon = document.querySelector('link[rel=canonical]');
  if (canon && new URL(canon.href).pathname !== clean) { canon.href = 'https://tungduc.cv' + clean; Lang.on(() => { document.title = `${p.short} · ${S.fullName}`; }, true); }
  const IMG = '/assets/projects/';
  const next = S.projects[(idx + 1) % S.projects.length];

  /* media đầu trang: video dự án, hoặc ảnh đầu tiên, hoặc ghi chú riêng tư cho dự án nội bộ */
  /* cả trang dựng từ một khuôn: đổi ngôn ngữ thì Lang (js/content.js) dựng lại khuôn này rồi thay đúng những chữ khác nhau */
  const page = () => {
  c = vcur ? Object.assign({}, C[slug], vcur) : C[slug];
  let media;
  if (!p.locked && p.video) media = `<video autoplay muted loop playsinline preload="metadata" poster="${IMG}video/${p.video}.webp" src="${IMG}video/${p.video}${innerWidth < 760 || (navigator.connection && navigator.connection.saveData) ? '-m' : ''}.mp4" aria-label="${esc(p.sub)}"></video>`;
  else if (!p.locked && p.shots) media = `<img src="${IMG}${p.shots[0][0]}.jpg" alt="${esc(p.shots[0][2])}">`;
  if (c.heroImgs) media = c.heroImgs.map(x => `<img src="${IMG}${x}.jpg" alt="" loading="eager">`).join('');
  if (c.heroDeck) {
    const g = c.heroDeck, n = g.scenes.length, sp = t => esc(t).split('').map((ch, k) => `<span style="--i:${k}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
    const webs = g.scenes.filter(s => s.web), apps = (g.scenes.find(s => s.apps) || {}).apps || [];
    media = g.scenes.map((s, k) => `<div class="dk-t" data-k="${k}" data-w="${s.web || ''}"><i class="dk-n">0${k + 1} / 0${n}</i><h3 class="dk-h">${sp(s.title)}</h3><p class="dk-s">${esc(s.sub)}</p></div>`).join('')
      + `<div class="dk-win">${webs.map(s => `<img src="${IMG}${s.web}.jpg" alt="" data-w="${s.web}" loading="eager">`).join('')}<i class="dk-spot"></i></div>`
      + (apps.length ? `<div class="dk-ph">${apps.map(x => `<img src="${IMG}${x}.jpg" alt="" loading="eager">`).join('')}</div>` : '')
      + `<div class="dk-bars">${g.scenes.map(() => '<i></i>').join('')}</div>`
      + `<div class="dk-fin"><div class="dk-logo"><img src="${IMG}atx-logo-3d.png" alt="ATX"></div><p>${esc(g.final.title)}</p><em>${esc(g.final.tag)}</em></div>`;
  }
  if (c.heroCollage) {
    const g = c.heroCollage, im = x => `<img src="${IMG}${x}.jpg" alt="" loading="eager">`;
    media = `<div class="cl-ground"></div><div class="cl-i ci-tall" data-d="1.2"><div class="cl-in">${im(g.tall)}</div></div><div class="cl-i ci-wide" data-d="2"><div class="cl-in"><div class="bbar"><i></i><i></i><i></i></div>${im(g.wide)}</div></div><div class="cl-i ci-tilt" data-d="2.8"><div class="cl-in"><div class="bbar"><i></i><i></i><i></i></div>${im(g.tilt)}</div></div><div class="cl-i ci-mon" data-d="1.6"><div class="cl-in"><div class="mon"><div class="mscr">${im(g.mon)}</div></div><div class="mstand"></div></div></div><div class="cl-i ci-p1" data-d="3.6"><div class="cl-in">${im(g.p1)}</div></div><div class="cl-i ci-p2" data-d="3"><div class="cl-in">${im(g.p2)}</div></div>`;
  }
  if (c.heroReel) {
    const sp = t => esc(t).split(' ').map((w, k) => `<span style="--i:${k}">${w}</span>`).join(' ');
    media = c.heroReel.map((r, k) => `<div class="rs ${r.tpl}${k === 0 ? ' on' : ''}"><i class="bl b1"></i><i class="bl b2"></i><div class="rt">${r.num ? `<div class="rnum" data-t="${esc(r.num)}">${esc(r.num)}</div>` : ''}<h3 class="rh">${sp(r.hl)}</h3><p class="rsub">${esc(r.sub)}</p></div><div class="rw"><div class="bbar"><i></i><i></i><i></i></div><img src="${IMG}${r.web}.jpg" alt="" loading="eager"></div><div class="rp"><img src="${IMG}${r.app}.jpg" alt="" loading="eager"></div>${(r.chips || []).map((t, n) => `<b class="rc c${n + 1}">${esc(t)}</b>`).join('')}</div>`).join('') + `<div class="rd">${c.heroReel.map((r, k) => `<i class="${k === 0 ? 'on' : ''}"></i>`).join('')}</div>`;
  }
  const flowMap = c.heroFlow && ((h) => `<div class="fmap"><ol>${h.steps.map((x, k) => `<li><i>${k + 1}</i><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ol><div class="fpin"><small>${esc(h.pin)}</small><p>${h.chips.map((x, k) => `<em${k === 0 ? ' class="al"' : ''}>${esc(x)}</em>`).join('')}</p></div><p class="fnote">${esc(h.note)}</p></div>`)(c.heroFlow);
  const film = p.wf && window.EMRReel ? `<div class="hero"><div class="scr">${EMRReel.html()}</div></div>` : '';      // phim ngắn, nằm trên thẻ 5 bước
  const hero = flowMap ? '' : (media ? `<div class="scr${c.heroImgs ? ' hp' : ''}${c.heroReel ? ' reel' : ''}${c.heroCollage ? ' collage' : ''}${c.heroDeck ? ' deck' : ''}">${media}</div>` : `<div class="priv">${T('Hệ thống nội bộ của Vinmec, hình ảnh UI thật không công khai. Sơ đồ wireframe bên dưới minh họa cấu trúc luồng.', 'Internal Vinmec system, real UI screens are not public. Architectural wireframes below illustrate the flow structure.')}</div>`);

  const label = [T('Vai trò', 'Role'), T('Đội ngũ', 'Team'), T('Thời gian', 'Timeline'), T('Nền tảng', 'Platform')];
  const sections = c.sections;
  const grid = (n, html, cls = '') => `<div class="grid c${n} ${cls}">${html}</div>`;
  const cols = (len, max) => Math.min(max, len >= 4 ? 4 : len);

  const NAV = { problem: T('Bài toán', 'Problem'), research: T('Nghiên cứu & Tính năng', 'Research & Scope'), insights: T('Phát hiện', 'Insights'), decisions: T('User Flow & Quyết định', 'Flow & Decisions'), system: T('Hệ thống', 'System'), impact: T('Tác động', 'Impact'), approach: T('Hướng tiếp cận', 'Approach'), procedure: T('Quy trình', 'Procedure'), screens: T('Màn hình', 'Screens'), results: T('Kết quả', 'Results'), ai: T('Quy trình AI', 'AI workflow') };
  const ul = (arr, cls = 'tl') => `<ul class="${cls}">${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const JPG = /^(atx-fut-web-(calc|margin|share|tpsl)|atx-(cp|ft|ftw|vd|vdw)-.*|vcbs-.*|med-.*)$/;
  const SVG = /^(emr-wf-|atx-flow)/;
  /* kích thước thật của ảnh Medlatec: trình duyệt giữ chỗ trước, bấm nhảy tới phần dưới không bị lệch khi ảnh tải chậm */
  const SZ = {'med-abnormal': [1600, 1640], 'med-booking': [1600, 897], 'med-booking-error': [1600, 998], 'med-booking-time': [1600, 998], 'med-hero': [1600, 897], 'med-tools': [1600, 620], 'med-home': [820, 5020], 'med-journey': [1700, 850], 'med-lookup': [1600, 930], 'med-m-home': [600, 1299], 'med-m-lookup': [600, 1299], 'med-m-sampling': [600, 1299], 'med-partner': [1200, 780], 'med-sampling-ok': [1200, 750], 'med-sampling': [1200, 750], 'med-card': [1200, 780], 'med-states': [1560, 900]};
  const ZI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h5v5M9 20H4v-5M20 4l-6.5 6.5M4 20l6.5-6.5"/></svg>';
  const fig = (src, pins, cap, extra = '') => {
    const isSvg = SVG.test(src);
    const mediaEl = isSvg ? `<div class="svg-slot" data-svg="${IMG}${src}.svg" role="img" aria-label="${esc(cap)}"></div>` : `<img src="${IMG}${src}.${JPG.test(src) ? 'jpg' : 'png'}${SZ[src] ? '?v=1799136000' : ''}" alt="${esc(cap)}"${SZ[src] ? ` width="${SZ[src][0]}" height="${SZ[src][1]}"` : ''} loading="lazy">`;
    const hint = isSvg ? `<p class="scroll-hint" aria-hidden="true">${T('← Vuốt ngang để xem chi tiết sơ đồ →', '← Swipe horizontally to view wireframe →')}</p>` : '';
    const body = mediaEl + (pins || []).map(q => `<i class="pin" style="left:${q[0]}%;top:${q[1]}%">${q[2]}</i>`).join('');
    /* sơ đồ rộng hơn khung trên điện thoại: bọc chung để số chú thích trượt theo sơ đồ, không bám vào khung nhìn */
    return `<figure class="${extra}"><div class="imgw ${extra === 'tall' ? 'tall' : ''}">${isSvg ? `<div class="pinbox">${body}</div>` : body}</div>${hint}<figcaption>${esc(cap)} <button type="button" class="zb" aria-label="${T('Phóng to', 'Enlarge')}: ${esc(cap)}">${ZI}<span>${T('Phóng to', 'Enlarge')}</span></button></figcaption></figure>`;
  };
  /* khung graphic: thiết bị đặt trên nền gradient, hiện dần theo ô, chuyển App/Web và Sáng/Tối */
  const ACC = c.accent || ['#6d4bff', '#2a1b78'];
  const cells = () => Array.from({ length: 24 }, (_, i) => `<i style="transition-delay:${(i * 7 % 24) * 55 + 120}ms"></i>`).join('');
  const dsrc = (m) => `${IMG}${m.src}.${JPG.test(m.src) ? 'jpg' : 'png'}`;
  const ddark = (m) => m.dark ? `${IMG}${m.dark}.${JPG.test(m.dark) ? 'jpg' : 'png'}` : '';
  const dev = (plat, m) => plat === 'plain' ? `<div class="dev plain"><img src="${dsrc(m)}" alt="${esc(m.cap)}" loading="lazy"></div>` : plat === 'app'
    ? `<div class="dev phone"><img src="${dsrc(m)}" data-l="${dsrc(m)}" data-d="${ddark(m)}" alt="${esc(m.cap)}" loading="lazy"></div>`
    : `<div class="dev browser"><div class="bbar"><i></i><i></i><i></i></div><img src="${dsrc(m)}" data-l="${dsrc(m)}" data-d="${ddark(m)}" alt="${esc(m.cap)}" loading="lazy"></div>`;
  const scene = (plat, items, cap) => `<figure class="scene" data-plat="${plat}"><div class="fr ${plat}" style="--a:${ACC[0]};--b:${ACC[1]}"><div class="devs">${items.map(m => dev(plat, m)).join('')}</div><div class="mos" aria-hidden="true">${cells()}</div></div><figcaption>${esc(cap)}</figcaption></figure>`;
  const words = t => esc(t).split(' ').map((w, k) => `<span style="--i:${k}">${w}</span>`).join(' ');
  const stageMedia = f => {
    const tpl = f.tpl || 'dark', app = ((f.media && f.media.app) || []).slice(0, tpl === 'center' ? 3 : 2);
    const im = (m, k) => `<div class="p${k} dev phone"><img src="${dsrc(m)}" alt="${esc(m.cap)}" loading="lazy"></div>`;
    const calls = (f.calls || []).map((t, k) => `<b class="call c${k + 1}" style="--k:${k}"><i>${k + 1}</i>${esc(t)}</b>`).join('');
    const tag = f.tag ? `<span class="tagp"><u></u>${esc(f.tag)}</span>` : '';
    const bar = f.bar ? `<span class="barp"><u></u>${esc(f.bar)}</span>` : '';
    const PAL = { mint: ['#7ee8c8', '#8fd3ff', '#b9a6ff', '#fff3a6', '#f6fbf9'], sunset: ['#ffb08a', '#ff7fa0', '#c9a6ff', '#ffe0a0', '#fff8f4'], sand: ['#ffd9a8', '#ffb27a', '#ff8d8d', '#ffe9c2', '#fffaf3'] }[f.pal];
    const pv = PAL ? `--c1:${PAL[0]};--c2:${PAL[1]};--c3:${PAL[2]};--c4:${PAL[3]};--bg0:${PAL[4]};` : '';
    const cyc = f.cycle ? `<div class="cyc" data-v="${esc(f.cycle.join(','))}"><b>${esc(f.cycle[1] || f.cycle[0])}</b><span class="trk"><i></i><i></i><i></i><i></i><i></i><u></u></span></div>` : '';
    const stp = f.steps ? `<ol class="stp">${f.steps.map((t, k) => `<li style="--k:${k}"><i>${k + 1}</i><span>${esc(t)}</span></li>`).join('')}</ol>` : '';
    const num = f.num ? `<div class="cnt" data-t="${esc(f.num)}">${esc(f.num)}</div>` : '';
    return `<figure class="scene2"><div class="fr2 ${tpl}" style="--a:${ACC[0]};--b:${ACC[1]};${pv}"><i class="band"></i><i class="wedge"></i><div class="cp">${tag}${num}${cyc}<h4 class="big">${words(f.hl || f.title)}</h4>${f.sub ? `<p class="sub2">${esc(f.sub)}</p>` : ''}${stp}${bar}</div><div class="ph">${(f.labels || []).map((t, k) => `<b class="lab lb${k + 1}">${esc(t)}</b>`).join('')}${app.map((m, k) => im(m, k + 1)).join('')}</div>${calls}</div><figcaption>${esc(app.map(m => m.cap).join(' · '))}</figcaption></figure>`;
  };
  const webDuo = items => `<figure class="scene2"><div class="fr2 webduo" style="--a:${ACC[0]};--b:${ACC[1]};--c1:#7ee8c8;--c2:#8fd3ff;--c3:#b9a6ff;--c4:#fff3a6;--bg0:#f6fbf9"><i class="band"></i><div class="wbs">${items.map((m, k) => `<div class="wb wb${k + 1}"><b class="lab lb${k + 1} wl">${esc(m.label)}</b>${dev('web', { src: m.src, cap: m.label })}</div>`).join('')}</div></div></figure>`;
  const showcase = s => `<figure class="show"><div class="sc" style="--a:${ACC[0]}"><div class="bd1"><div class="bx"><img src="${IMG}${s.light}.jpg" alt="" loading="lazy"></div></div><div class="bd2"><div class="bx"><img src="${IMG}${s.dark}.jpg" alt="" loading="lazy"></div></div></div><figcaption>${esc(s.cap)}</figcaption></figure>`;
  const flow = f => {
    const app = (f.media && f.media.app) || [], web = (f.media && f.media.web) || [];
    const first = app.length ? 'app' : 'web';
    const seg = app.length && web.length ? `<div class="seg2" role="tablist" data-flow="${f.id}"><button type="button" data-pane="app" class="${first === 'app' ? 'on' : ''}">${T('App', 'App')}</button><button type="button" data-pane="web" class="${first === 'web' ? 'on' : ''}">${T('Web', 'Web')}</button></div>` : '';
    /* số chú thích: có cả App lẫn Web thì mỗi tab chỉ liệt kê số đang có trên màn hình của tab đó */
    const legend = (items, own) => {
      const on = items.flatMap(m => (m.pins || []).map(q => q[2])), both = app.length && web.length;
      const ls = own || (f.notes || []).filter(n => !both || on.includes(n[0]));
      return ls.length ? `<ol class="legend">${ls.map(n => `<li><i>${n[0]}</i><span>${esc(n[1])}</span></li>`).join('')}</ol>` : '';
    };
    const appHtml = app.length ? `<div class="pane ${first === 'app' ? 'on' : ''}" data-pane="app">${f.both ? stageMedia(f) : `<div class="phones${/^atx-(ft|vd)-/.test(app[0].src) ? ' uni' : ''}">${app.map(m => `<div class="phone">${fig(m.src, m.pins, m.cap, /calc|feed/.test(m.src) ? 'tall' : '')}</div>`).join('')}</div>`}${legend(app, f.notesApp)}</div>` : '';
    const webHtml = web.length ? `<div class="pane ${first === 'web' ? 'on' : ''}" data-pane="web"><div class="webs">${web.map(m => `<div class="web">${fig(m.src, m.pins, m.cap)}</div>`).join('')}</div>${legend(web)}</div>` : '';
    const mediaHtml = f.both && !web.length ? stageMedia(f) : seg + appHtml + webHtml;
    return `<article class="flow" id="flow-${f.id}"><div class="fh"><span class="fn">${T('Luồng', 'Flow')} ${f.n}</span><h3>${esc(f.title)}</h3></div>
      <div class="fgrid"><div class="card"><h4>${T('Vấn đề', 'Problem')}</h4><p>${esc(f.problem)}</p>${c.tight ? `<h4 class="wh">${T('Vì sao chọn cách này', 'Why this way')}</h4><p>${esc(f.why)}</p>` : ''}</div><div class="card"><h4>${T('Đánh đổi', 'Trade-offs')}</h4>${ul(f.tradeoffs)}</div></div>
      ${c.tight ? '' : `<div class="card why"><h4>${T('Vì sao chọn cách này', 'Why this way')}</h4>${Array.isArray(f.why) ? ul(f.why) : `<p>${esc(f.why)}</p>`}</div>`}
      ${f.edge ? `<div class="edge"><h4 class="sub" style="margin-top:28px">${T('Trạng thái ngoại lệ đã xử lý', 'Edge cases handled')}</h4>${ul(f.edge, 'chips')}</div>` : ''}
      ${mediaHtml}${f.webduo ? webDuo(f.webduo) : ''}${f.copy ? `<div class="copyrow"><h4 class="sub">${T('Lời nhắn trong sản phẩm', 'In-product copy')}</h4><div class="copyg">${f.copy.map(x => `<blockquote class="copyc"><b>${esc(x[0])}</b><p>${esc(x[1])}</p></blockquote>`).join('')}</div></div>` : ''}</article>`;
  };
  const sec = s => {
    let h = `<section class="sec reveal" id="${s.id}"><div class="rule"><i></i><i></i></div><h2>${esc(s.label)}</h2>`;
    if (s.h) h += `<p class="st">${esc(s.h)}</p>`;
    if (s.p) h += `<div class="bd">${s.p.map(x => `<p>${esc(x)}</p>`).join('')}</div>`;
    if (s.ev) h += `<p class="ev"><b>${T('Bằng chứng', 'Evidence')}:</b> ${esc(s.ev)}</p>`;
    if (s.quote) h += `<blockquote class="pq">${esc(s.quote)}</blockquote>`;
    if (s.phases) h += `<ol class="phases">${s.phases.map(x => `<li class="phase"><h3>${esc(x[0])}<small>${esc(x[1])}</small></h3>${ul(x[2], '')}</li>`).join('')}</ol>`;
    if (s.split) h += `<div class="split">${s.split.map(x => `<div class="card"><h4>${esc(x[0])}</h4>${ul(x[1])}</div>`).join('')}</div>`;
    if (s.insights) h += `<div class="insights">${s.insights.map(x => `<div class="card ins"><span class="ik">Insight</span><p class="it">${esc(x[0])}</p><p class="ia"><b>${T('Hành động', 'Action')}:</b> ${esc(x[1])}</p></div>`).join('')}</div>`;
    if (s.life) h += `<h4 class="sub">${esc(s.life.title)}</h4><div class="life"><ol>${s.life.steps.map((x, k) => `<li><i>${k + 1}</i><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ol><p class="off"><em>${esc(s.life.off[0])}</em>${esc(s.life.off[1])}</p></div>`;
    if (s.tables) h += s.tables.map(t => `${t.title ? `<h4 class="sub">${esc(t.title)}</h4>` : ''}<div class="tbl ${t.cls || ''}"><table><thead><tr>${t.head.map((x, i) => `<th class="${t.hl === i ? 'chl' : ''}">${esc(x)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((x, i) => `<td class="${t.hl === i ? 'chl' : ''}" data-l="${esc(t.head[i] || '')}">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="scroll-hint" aria-hidden="true">${T('← Vuốt ngang để xem đầy đủ bảng →', '← Swipe horizontally to view full table →')}</p>${t.cap ? `<p class="tcap">${esc(t.cap)}</p>` : ''}`).join('');
    if (s.cards) h += (s.cardsTitle ? `<h4 class="sub">${esc(s.cardsTitle)}</h4>` : s.split ? `<h4 class="sub">${T('Ràng buộc thực tế', 'Real constraints')}</h4>` : '') + grid(cols(s.cards.length, 4), s.cards.map(x => `<div class="card"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></div>`).join(''));
    if (s.steps) h += grid(3, s.steps.map(x => `<div class="card"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></div>`).join(''));
    if (s.duo) h += stageMedia({ tpl: 'duo', hl: s.duo.hl, sub: s.duo.sub, labels: s.duo.labels, media: { app: s.duo.app } });
    if (s.diagram && c.variants) h += scene('plain', [s.diagram], '');
    else if (s.diagram) h += `<div class="webs nocap" style="margin-top:32px"><div class="web">${fig(s.diagram.src, s.diagram.pins, s.diagram.cap)}</div></div>`;
    if (s.showcase) h += showcase(s.showcase);
    if (s.flows) {
      const all = s.flows.flatMap(f => [...((f.media && f.media.app) || []), ...((f.media && f.media.web) || [])]);
      const hasWeb = s.flows.some(f => f.both && f.media && f.media.web && f.media.web.length), hasDark = all.some(m => m.dark);
      if (false) h += `<div class="dctl" data-plat="all" data-theme="light">${hasWeb ? `<div class="seg3" data-k="plat"><button type="button" data-v="all" class="on">${T('Tất cả', 'All')}</button><button type="button" data-v="app">App</button><button type="button" data-v="web">Web</button></div>` : ''}${hasDark ? `<div class="seg3" data-k="theme"><button type="button" data-v="light" class="on">${T('Sáng', 'Light')}</button><button type="button" data-v="dark">${T('Tối', 'Dark')}</button></div>` : ''}</div>`;
      h += s.flows.map(flow).join('');
    }
    if (s.links) h += `<p class="lnks">${s.links.map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])} ↗</a>`).join('')}</p>`;
    if (s.phones) h += `<h4 class="sub">${esc(s.phones.title)}</h4><div class="bd"><p>${esc(s.phones.note)}</p></div><div class="phones row">${s.phones.items.map(m => `<div class="phone">${fig(m.src, m.pins, m.cap)}</div>`).join('')}</div>`;
    if (s.stats) h += grid(Math.min(3, s.stats.length), s.stats.map(x => `<div class="card stat"><div class="n">${esc(x[0])}</div><div class="l">${esc(x[1])}</div></div>`).join(''), 'st-row');
    if (s.shots && p.shots) h += `<div class="shots">${p.shots.map(x => `<figure class="shot ${x[1]}" style="--bgd:${p.bd}"><img src="${IMG}${x[0]}.jpg" alt="${esc(x[2])}" loading="lazy"><figcaption>${esc(x[2])}</figcaption></figure>`).join('')}</div>`;
    if (s.note) h += `<p class="todo">${esc(s.note)}<b>${T('[điền vào]', '[to fill in]')}</b></p>`;
    return h + '</section>';
  };

  return `
    <a class="back" href="/#work">← ${T('Tất cả dự án', 'All work')}</a>
    ${vs ? `<div class="vsw" role="tablist" aria-label="${T('Chọn case study', 'Choose case study')}">${vs.map(x => `<a role="tab" aria-selected="${x === vcur}" class="${x === vcur ? 'on' : ''}" href="${url(slug, x.id)}"><small>0${vs.indexOf(x) + 1}</small>${esc(x.tab)}</a>`).join('')}</div>` : ''}
    <p class="eyebrow">${esc(p.short)}${c.focus ? ' · ' + esc(c.focus) : ''}</p>
    <h1>${c.title ? esc(c.title) : esc(p.title[0]) + ' ' + esc(p.title[1])}</h1>${c.value ? `<p class="value">${esc(c.value)}</p>` : ''}${p.note ? `<p class="nda">(${esc(p.note)})</p>` : ''}
    <ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <nav class="pills" aria-label="${T('Các phần của trang', 'Page sections')}">${sections.map(s => `<a href="#${s.id}">${esc(s.nav || NAV[s.id] || s.label)}</a>`).join('')}</nav>
    ${film}${flowMap ? `<div class="card fcard">${flowMap}</div>` : `<div class="hero" style="--bgd:${p.bd}">${hero}</div>`}
    <div class="sumrow">
      <div class="card sum"><p>${esc(c.summary)}</p>${c.highlights ? `<ul class="hl">${c.highlights.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
      <div class="meta">${c.meta.map((m, i) => `<div class="card"><span class="k">${label[i]}</span><span class="v">${esc(m)}</span></div>`).join('')}</div>
    </div>
    <div class="keys">${c.keys.map(k => `<div class="card"><div class="n">${esc(k[0])}</div><div class="l">${esc(k[1])}</div></div>`).join('')}<a class="go" href="#impact">${T('Xem tất cả kết quả ↓', 'See all results ↓')}</a></div>
    ${c.tldr ? `<div class="tldr"><h4 class="sub">${T('Tóm tắt 30 giây', '30-second summary')}</h4><dl>${c.tldr.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl></div>` : ''}
    ${sections.map(sec).join('')}
    <a class="next" href="${url(next.slug)}"><div><div class="k">${T('Dự án tiếp theo', 'Next project')}</div><b>${esc(next.short)}</b></div><span class="ar">→</span></a>
    <div class="all-wrap"><a class="metal-btn" href="/#work"><span class="m-grad"></span><span class="m-glare"></span><span class="m-in"></span><span class="m-hi"></span><span class="m-t">${T('Tất cả dự án', 'All projects')}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></span></a></div>`;
  };
  Lang.html(document.getElementById('top'), page);

  document.querySelectorAll('.hero [data-er]').forEach(el => EMRReel.init(el));
  /* sơ đồ có bản riêng cho từng tiếng (tên tệp đuôi -vi). Chạm vào nút EN | VI là tải sẵn bản kia, bấm xong có ngay */
  const sheets = {}, sheet = u => sheets[u] || (sheets[u] = fetch(u + '?v=1799135000').then(r => r.ok ? r.text() : '').catch(() => '').then(s => { if (!s) delete sheets[u]; return s; }));
  const lay = () => document.querySelectorAll('[data-svg]').forEach(el => { const u = el.dataset.svg; if (el._u === u) return; sheet(u).then(s => { if (s && el.dataset.svg === u && el._u !== u) { el._u = u; el.innerHTML = s; } }); }); lay(); Lang.on(lay);
  const warm = e => { if (e.target.closest && e.target.closest('[data-lang]')) document.querySelectorAll('[data-svg*="emr-wf-"]').forEach(el => { const u = el.dataset.svg; sheet(/-vi\.svg$/.test(u) ? u.replace('-vi.svg', '.svg') : u.replace('.svg', '-vi.svg')); }); };
  ['pointerover', 'pointerdown', 'focusin'].forEach(t => document.addEventListener(t, warm, { passive: true }));
  document.addEventListener('click', e => {
    const g = e.target.closest('.seg3 button'); if (!g) return;
    const sec_ = g.closest('.sec'), ctl = g.closest('.dctl'), k = g.parentNode.dataset.k;
    g.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === g)); ctl.dataset[k] = g.dataset.v;
    sec_.dataset[k] = g.dataset.v;
    if (k === 'theme') sec_.querySelectorAll('.dev img').forEach(im => { const s = g.dataset.v === 'dark' && im.dataset.d ? im.dataset.d : im.dataset.l; if (im.getAttribute('src') !== s) im.setAttribute('src', s); });
  });
  document.addEventListener('click', e => { const b = e.target.closest('.seg2 button'); if (!b) return; const f = b.closest('.flow'); f.querySelectorAll('.seg2 button').forEach(x => x.classList.toggle('on', x === b)); f.querySelectorAll('.pane').forEach(x => x.classList.toggle('on', x.dataset.pane === b.dataset.pane)); });

  /* bấm vào ảnh hoặc nút Phóng to: mở bản lớn. Trên điện thoại hình ngang rộng hơn màn hình, vuốt để xem */
  let zd;
  const zoom = f => {
    const w = f && f.querySelector('.imgw'), m = w && w.querySelector('svg, img'); if (!m) return;
    if (m.tagName === 'IMG' && !m.naturalWidth) { m.addEventListener('load', () => zoom(f), { once: true }); m.loading = 'eager'; return; }   // ảnh chưa tải xong thì đợi
    if (!zd) {
      zd = document.createElement('dialog'); zd.className = 'zoom';
      zd.innerHTML = `<div class="zh"><p id="zcap"></p><button type="button" class="zx"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="zs" tabindex="0"><div class="zi"></div></div>`;
      zd.setAttribute('aria-labelledby', 'zcap'); document.querySelector('main').append(zd);
      zd.addEventListener('click', e => { if (e.target.closest('.zx') || !e.target.closest('.zh, .zi')) zd.close(); });
      zd.addEventListener('close', () => { if (zd.open) return; document.documentElement.style.overflow = ''; zd.querySelector('.zi').innerHTML = ''; });
    }
    const svg = m.tagName !== 'IMG', vb = svg ? m.viewBox.baseVal : 0, nw = svg ? vb.width : m.naturalWidth, nh = svg ? vb.height : m.naturalHeight, r = nw / nh, vw = innerWidth, sm = vw < 700;
    let W = r > 1.15 ? (sm ? 1300 : Math.min(vw - 64, 1680)) : r > .7 ? (sm ? 600 : Math.min(vw - 64, 880)) : Math.min(vw - 24, 520);
    if (!svg) W = Math.min(W, nw);
    const i = zd.querySelector('.zi'); i.style.width = Math.round(W) + 'px'; i.innerHTML = (w.querySelector('.pinbox') || w).innerHTML;
    i.querySelectorAll('img').forEach(x => { x.loading = 'eager'; });
    zd.querySelector('#zcap').textContent = f.querySelector('figcaption').firstChild.textContent.trim();
    document.documentElement.style.overflow = 'hidden'; zd.querySelector('.zx').setAttribute('aria-label', T('Đóng', 'Close')); zd.showModal(); zd.querySelector('.zs').scrollTo(0, 0); zd.querySelector('.zx').focus();
  };
  document.addEventListener('click', e => { const b = e.target.closest('.zb, figure > .imgw'); if (b) zoom(b.closest('figure')); });

  document.querySelectorAll('.sc').forEach(sc => { sc.addEventListener('pointermove', e => { const r = sc.getBoundingClientRect(); sc.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); sc.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }); sc.addEventListener('pointerleave', () => { sc.style.setProperty('--mx', 0); sc.style.setProperty('--my', 0); }); });
  document.querySelectorAll('.reel').forEach(r => { const s = [...r.querySelectorAll('.rs')], d = [...r.querySelectorAll('.rd i')]; let i = 0; setInterval(() => { s[i].classList.remove('on'); d[i].classList.remove('on'); i = (i + 1) % s.length; s[i].classList.add('on'); d[i].classList.remove('on'); void d[i].offsetWidth; d[i].classList.add('on'); }, 4600); r.querySelectorAll('.rnum').forEach(el => { const t = el.dataset.t.split(':'); let sec = (+t[0]) * 60 + (+t[1] || 0); const tot = sec; setInterval(() => { if (!el.closest('.rs').classList.contains('on')) return; sec = sec <= 0 ? tot : sec - 1; el.textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }, 1000); }); });
  document.querySelectorAll('.collage').forEach(cl => { const its = [...cl.querySelectorAll('.cl-i')]; cl.addEventListener('pointermove', e => { const r = cl.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5; its.forEach(i => { const d = +i.dataset.d; i.style.setProperty('--px', (mx * d * 1.4).toFixed(2) + 'cqw'); i.style.setProperty('--py', (my * d * 1.4).toFixed(2) + 'cqw'); }); }); cl.addEventListener('pointerleave', () => its.forEach(i => { i.style.setProperty('--px', '0cqw'); i.style.setProperty('--py', '0cqw'); })); });
  document.querySelectorAll('.scr.deck').forEach(d => {
    const ts = [...d.querySelectorAll('.dk-t')], bars = [...d.querySelectorAll('.dk-bars i')], imgs = [...d.querySelectorAll('.dk-win img')];
    const webOf = ts.map(t => imgs.findIndex(im => im.dataset.w === t.dataset.w));
    const D = 4200, F = 3200; let k = -1, last = 0, timer = 0, started = false;
    const step = () => {
      const N = ts.length; k = (k + 1) % (N + 1); const fin = k === N;
      d.classList.toggle('fin', fin); d.dataset.s = fin ? 'fin' : k;
      ts.forEach((t, i) => { t.classList.remove('out'); if (i === last && t.classList.contains('on') && i !== k) { t.classList.remove('on'); t.classList.add('out'); } else if (i !== k) t.classList.remove('on'); });
      if (!fin) { const t = ts[k]; t.classList.remove('out'); void t.offsetWidth; t.classList.add('on'); last = k;
        const w = webOf[k]; if (w >= 0) imgs.forEach((im, i) => im.classList.toggle('on', i === w));
        bars.forEach((b, i) => { b.classList.remove('on', 'done'); if (i < k) b.classList.add('done'); }); void bars[k].offsetWidth; bars[k].style.setProperty('--d', D + 'ms'); bars[k].classList.add('on'); }
      else { ts.forEach(t => t.classList.remove('on', 'out')); bars.forEach(b => b.classList.remove('on', 'done')); }
      timer = setTimeout(step, fin ? F : D);
    };
    const start = () => { if (started) return; started = true; d.classList.add('go'); step(); };
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { start(); io.disconnect(); } }, { threshold: .25 }); io.observe(d); } else start();
  });
  document.querySelectorAll('.cnt').forEach(el => { const t0 = el.dataset.t.split(':'); let s = (+t0[0]) * 60 + (+t0[1] || 0); const tot = s; setInterval(() => { if (!el.closest('.scene2').classList.contains('in')) return; s = s <= 0 ? tot : s - 1; el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000); });
  document.querySelectorAll('.cyc').forEach(el => { const v = el.dataset.v.split(','), b = el.querySelector('b'), u = el.querySelector('u'); let i = 0; const pos = t => ({ '5x': 25, '10x': 50, '15x': 75, '20x': 100 }[t] ?? 50); const set = () => { b.textContent = v[i % v.length]; u.style.setProperty('--p', pos(v[i % v.length]) + '%'); }; set(); setInterval(() => { if (!el.closest('.scene2').classList.contains('in')) return; i++; set(); }, 1500); });
  document.querySelectorAll('.stp').forEach(ol => { const li = [...ol.children]; let i = 0; setInterval(() => { if (!ol.closest('.scene2').classList.contains('in')) return; li.forEach((x, k) => x.classList.toggle('on', k <= i)); i = (i + 1) % (li.length + 1); if (i === 0) li.forEach(x => x.classList.remove('on')); }, 1100); });
  /* hiện dần khi cuộn tới; thanh liên kết các phần tô sáng phần đang đọc */
  const revEls = [...document.querySelectorAll('.reveal, .scene, .scene2, .show')];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '80px 0px 25% 0px' });
  revEls.forEach(el => io.observe(el));
  const revealNear = () => revEls.forEach(el => { if (el.classList.contains('in')) return; const r = el.getBoundingClientRect(); if (r.top < innerHeight * 1.15 && r.bottom > -80) { el.classList.add('in'); io.unobserve(el); } });
  addEventListener('scroll', revealNear, { passive: true }); revealNear();
  const links = [...document.querySelectorAll('.pills a')];
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-35% 0px -55% 0px' });
  document.querySelectorAll('.sec').forEach(el => spy.observe(el));
})();
