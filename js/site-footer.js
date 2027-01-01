/* Footer for sub-pages (project / labs): same footer as the home page, self-contained. */
(function () {
  const S = window.SITE || {}, en = () => window.LANG === 'en', T = (vi, e) => (en() ? e : vi);
  const root = '/';
  const css = `
.sf{position:relative;z-index:1;background:var(--bg);overflow:clip;padding:40px 24px 0;margin-top:0;color:var(--fg)}@media(min-width:768px){.sf{padding:0 40px}}
.sf-in{margin:0 auto;display:flex;width:100%;max-width:1200px;flex-direction:column;align-items:center;gap:64px;padding-top:96px}
.sf-quote{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;max-width:560px;text-align:center;font-family:"Reenie Beanie",Caveat,cursive;font-size:clamp(26px,2.8vw,32px);line-height:1.18;letter-spacing:-.01em;color:var(--fg)}
.sf-quote blockquote{margin:0}.sf-quote p{margin:0}
.sf-quote figcaption.cap{font-family:inherit!important;font-size:clamp(26px,2.8vw,32px)!important;line-height:1.18!important;font-style:normal!important;color:var(--fg)!important;opacity:1;margin:0!important;padding:0!important;display:flex;align-items:center;justify-content:center;gap:8px}.sf-quote .rule2{display:block;height:1.5px;width:14px;background:currentColor}
.sf-bottom{display:flex;width:100%;flex-direction:column;align-items:center;gap:28px}
.sf-row{display:flex;width:100%;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:40px;padding:16px 0}
.sf-logo{width:32px;height:32px;display:block;color:var(--fg)}.sf-logo svg{width:100%;height:100%;display:block}
.sf-cols{display:flex;gap:48px}.sf-cols nav{display:flex;flex-direction:column;gap:24px}.sf-cols p{font-size:16px;font-weight:500;line-height:23px;color:var(--mut)}
.sf-cols ul{display:flex;flex-direction:column;gap:12px;list-style:none;padding:0}
.sf-cols a{display:block;width:120px;overflow:hidden;border-bottom:1px solid rgb(var(--ln)/.15);font-size:16px;line-height:23px;color:var(--mut);text-decoration:none;transition:color .2s}.sf-cols a:hover{color:var(--fg)}
.sf-credit{font-size:16px;line-height:16px;color:var(--mut);text-align:center}
.sf-giant{pointer-events:none;user-select:none;white-space:nowrap;text-align:center;font-size:min(800px,41.9vw);font-weight:800;line-height:.645;letter-spacing:-.0575em;color:#9b9b9b;opacity:.07;margin:0 0 -.02em;padding:0}
@media(max-width:700px){.sf{padding-bottom:84px}}
@media(max-width:639px){.sf-in{gap:56px;padding-top:72px}.sf-row{gap:28px}.sf-cols{gap:32px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  if (!document.querySelector('link[href*="Reenie"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Reenie+Beanie&display=swap'; document.head.append(l); }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const q = S.quote || {};
  const f = document.createElement('footer'); f.className = 'sf';
  const page = () => `<div class="sf-in">
    ${q.text ? (() => { const qt = q.text.trim(), i = qt.search(/[.!?]\s/), a = i < 0 ? qt : qt.slice(0, i + 1), b = i < 0 ? '' : qt.slice(i + 2); return `<figure class="sf-quote"><blockquote><p>“\u2009${esc(a)}${b ? '<br>' + esc(b) : ''}”</p></blockquote><figcaption class="cap"><span class="rule2"></span><span>${esc(q.by)}</span></figcaption></figure>`; })() : ''}
    <div class="sf-bottom">
      <div class="sf-row">
        <span class="sf-logo" aria-hidden="true"><svg viewBox="15 15 50 50"><path fill="currentColor" fill-rule="evenodd" d="M40 15a25 25 0 1 0 0 50a25 25 0 1 0 0-50ZM43.4 17.1a19.5 19.5 0 1 1 0 39a19.5 19.5 0 1 1 0-39Z"/></svg></span>
        <div class="sf-cols">
          <nav aria-label="Menu"><p>Menu</p><ul>
            <li><a href="${root}#home">${T('Trang chủ', 'Home')}</a></li><li><a href="${root}#work">${T('Dự án', 'Work')}</a></li><li><a href="${root}#about">${T('Giới thiệu', 'About')}</a></li><li><a href="${root}#stack">${T('Công cụ', 'Tools')}</a></li></ul></nav>
          <nav aria-label="${T('Liên hệ', 'Contact')}"><p>${T('Liên hệ', 'Contact')}</p><ul>
            <li><a href="mailto:${esc(S.email || '')}">Email</a></li><li><a href="${esc(S.linkedin || '#')}" target="_blank" rel="noopener noreferrer">LinkedIn</a></li><li><a href="${root}assets/cv/TranTungDuc-CV-${en() ? 'EN' : 'VI'}.pdf" target="_blank" rel="noopener noreferrer">${T('CV của tôi', 'My Resume')}</a></li></ul></nav>
        </div>
      </div>
      <p class="sf-credit">${T('Thiết kế và code bởi', 'Designed and built by')} ${esc(S.fullName || 'Tung Duc')}</p>
      <p class="sf-giant" aria-hidden="true">${esc(S.brand || 'tungduc')}</p>
    </div></div>`;
  window.Lang ? Lang.html(f, page) : f.innerHTML = page(); document.body.append(f);
  const gi = f.querySelector('.sf-giant');
  if (gi) {
    const fitG = () => { gi.style.fontSize = ''; gi.style.display = 'inline-block'; const base = parseFloat(getComputedStyle(gi).fontSize), w = gi.scrollWidth; gi.style.display = ''; if (w > 0) gi.style.fontSize = Math.min(base * innerWidth * .98 / w, innerWidth * .72) + 'px'; };
    fitG(); document.fonts && document.fonts.ready.then(fitG); addEventListener('resize', fitG);
  }
})();
