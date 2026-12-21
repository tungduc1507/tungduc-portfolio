/* Footer for sub-pages (project / labs): same footer as the home page, self-contained. */
(function () {
  const S = window.SITE || {}, en = window.LANG === 'en', T = (vi, e) => (en ? e : vi);
  const root = location.pathname.includes('/work/') || location.pathname.includes('/labs/') ? '../' : '';
  const css = `
.sf{position:relative;z-index:1;background:var(--bg);overflow:clip;padding:40px 24px 0;margin-top:0;color:var(--fg)}@media(min-width:768px){.sf{padding:0 40px}}
.sf-in{margin:0 auto;display:flex;width:100%;max-width:1200px;flex-direction:column;align-items:center;gap:64px;padding-top:96px}
.sf-quote{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;max-width:560px;text-align:center;font-family:"Reenie Beanie",Caveat,cursive;font-size:clamp(26px,2.8vw,32px);line-height:1.18;letter-spacing:-.01em;color:var(--fg)}
.sf-quote blockquote{margin:0}.sf-quote p{margin:0}
.sf-quote figcaption.cap{font-family:inherit!important;font-size:clamp(26px,2.8vw,32px)!important;line-height:1.18!important;font-style:normal!important;color:var(--fg)!important;opacity:1;margin:0!important;padding:0!important;display:flex;align-items:center;justify-content:center;gap:8px}.sf-quote .rule2{display:block;height:1.5px;width:14px;background:currentColor}
.sf-bottom{display:flex;width:100%;flex-direction:column;align-items:center;gap:28px}
.sf-row{display:flex;width:100%;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:40px;padding:16px 0}
.sf-logo{--foreground:var(--fg);--background:var(--bg);width:32px;height:32px;display:block}.sf-logo svg{width:100%;height:100%;display:block}
.sf-cols{display:flex;gap:48px}.sf-cols nav{display:flex;flex-direction:column;gap:24px}.sf-cols p{font-size:16px;font-weight:500;line-height:23px;color:var(--mut)}
.sf-cols ul{display:flex;flex-direction:column;gap:12px;list-style:none;padding:0}
.sf-cols a{display:block;width:120px;overflow:hidden;border-bottom:1px solid rgb(var(--ln)/.15);font-size:16px;line-height:23px;color:var(--mut);text-decoration:none;transition:color .2s}.sf-cols a:hover{color:var(--fg)}
.sf-credit{font-size:16px;line-height:16px;color:var(--mut);text-align:center}
.sf-giant{pointer-events:none;user-select:none;white-space:nowrap;text-align:center;font-size:min(800px,41.9vw);font-weight:800;line-height:.645;letter-spacing:-.0575em;color:#9b9b9b;opacity:.07;margin:0 0 -.02em;padding:0}
@media(max-width:639px){.sf{padding-bottom:20px}.sf-in{gap:56px;padding-top:72px}.sf-row{gap:28px}.sf-cols{gap:32px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  if (!document.querySelector('link[href*="Reenie"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Reenie+Beanie&display=swap'; document.head.append(l); }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const q = S.quote || {};
  const f = document.createElement('footer'); f.className = 'sf';
  f.innerHTML = `<div class="sf-in">
    ${q.text ? (() => { const qt = q.text.trim(), i = qt.search(/[.!?]\s/), a = i < 0 ? qt : qt.slice(0, i + 1), b = i < 0 ? '' : qt.slice(i + 2); return `<figure class="sf-quote"><blockquote><p>“\u2009${esc(a)}${b ? '<br>' + esc(b) : ''}”</p></blockquote><figcaption class="cap"><span class="rule2"></span><span>${esc(q.by)}</span></figcaption></figure>`; })() : ''}
    <div class="sf-bottom">
      <div class="sf-row">
        <span class="sf-logo" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="var(--foreground)"/><path fill="var(--background)" d="M21.2739 57.972C21.2179 58 21.1619 58 21.1059 58C20.8539 58 20.6579 57.776 20.6579 57.244V57.132C20.7139 55.648 22.5899 48.34 24.5219 41.144C23.2899 32.1 15.5339 28.516 15.5339 26.836C15.5339 25.24 17.0179 25.1 19.2299 25.1H21.0499C23.6259 25.1 26.2579 25.24 28.9179 25.352C29.0019 25.24 29.1139 25.184 29.2259 25.184C29.3379 25.184 29.4499 25.24 29.5059 25.352C32.3059 25.436 35.1339 25.604 37.9899 25.604C39.8659 25.604 41.7419 25.548 43.6179 25.408H43.7579C44.2619 25.408 44.5139 25.66 44.5139 25.912C44.5139 26.192 44.2339 26.472 43.6179 26.472C42.3019 26.5 41.0139 26.5 39.7819 26.5C35.8339 26.5 32.3899 26.388 29.4499 26.192C28.8059 27.564 26.8459 34.536 25.0259 41.592C25.1099 42.264 25.1379 42.992 25.1379 43.748C25.1379 47.416 24.2139 51.868 21.8059 57.244C21.7499 57.468 21.6659 57.692 21.4979 57.832L21.4699 57.888C21.4419 57.972 21.3859 58 21.3299 58C21.3019 58 21.2739 58 21.2739 57.972ZM24.8019 39.996C26.4819 33.696 28.1619 27.704 28.5539 26.136C24.2139 25.828 21.1059 25.548 19.0339 25.548C17.2139 25.548 16.2619 25.8 16.2619 26.64C16.2619 28.068 23.1779 31.372 24.8019 39.996ZM22.1979 54.136C23.9899 49.992 24.6619 46.464 24.6619 43.44V43.076C23.6259 47.22 22.7299 51.252 22.1979 54.136ZM45.3972 30.98C45.6212 30.98 45.7892 31.204 45.7892 31.568C45.7892 31.708 45.7612 31.876 45.7052 32.072C44.8092 33.724 43.5772 38.512 42.6812 43.16C47.3292 41.48 53.1532 40.36 59.7052 40.192C60.1532 38.428 60.4052 36.552 60.4052 34.564V34.34C60.2932 27.62 55.5612 24.764 50.2972 24.764C44.8932 24.764 38.2852 28.068 38.2852 34.34C38.2852 37.448 40.0772 37.98 40.8052 37.98C41.1412 37.98 41.3372 38.092 41.3372 38.204C41.3372 38.316 41.1412 38.428 40.7492 38.428C38.9852 38.428 36.8572 36.44 36.8572 33.724C36.8572 29.58 42.1492 24.064 50.1852 24.064C59.2572 24.064 61.9452 29.776 61.9452 34.62C61.9452 36.44 61.5812 38.316 61.0492 40.164C61.9452 40.164 62.8692 40.164 63.8212 40.192C64.5492 40.22 65.1092 40.472 65.1092 40.668C65.1092 40.808 64.8012 40.948 63.9892 40.948H63.7652C63.2892 40.92 62.7852 40.892 62.2812 40.892C61.7772 40.892 61.2732 40.92 60.7972 40.948C57.4932 50.272 47.6092 58.616 37.9492 58.616C33.6092 58.616 31.2292 56.656 31.2292 53.94C31.2292 49.936 35.2332 46.072 41.7852 43.524C42.8772 38.876 44.2492 33.584 44.8092 31.708C44.9492 31.176 45.2012 30.98 45.3972 30.98ZM32.0132 53.772C32.0132 56.656 34.0852 57.692 38.0052 57.692C46.0412 57.692 56.3452 51.252 59.4532 40.948C52.9012 41.144 47.1332 42.124 42.5692 43.748C42.0932 46.464 41.7012 49.152 41.5892 51.056C41.5332 51.504 41.1972 51.896 40.9172 51.896C40.6652 51.896 40.4132 51.644 40.4132 51.056V50.916C40.4132 49.824 40.9732 47.164 41.7012 44.112C35.6252 46.38 32.0132 49.824 32.0132 53.772Z"/></svg></span>
        <div class="sf-cols">
          <nav aria-label="Menu"><p>Menu</p><ul>
            <li><a href="${root}index.html#home">${T('Trang chủ', 'Home')}</a></li><li><a href="${root}index.html#work">${T('Dự án', 'Work')}</a></li><li><a href="${root}index.html#about">${T('Giới thiệu', 'About')}</a></li><li><a href="${root}index.html#stack">${T('Công cụ', 'Tools')}</a></li></ul></nav>
          <nav aria-label="${T('Liên hệ', 'Contact')}"><p>${T('Liên hệ', 'Contact')}</p><ul>
            <li><a href="mailto:${esc(S.email || '')}">Email</a></li><li><a href="${esc(S.linkedin || '#')}" target="_blank" rel="noopener noreferrer">LinkedIn</a></li><li><a href="${root}assets/cv/TranTungDuc-CV-${en ? 'EN' : 'VI'}.pdf" target="_blank" rel="noopener noreferrer">${T('CV của tôi', 'My Resume')}</a></li></ul></nav>
        </div>
      </div>
      <p class="sf-credit">${T('Thiết kế và code bởi', 'Designed and built by')} ${esc(S.fullName || 'Tung Duc')}</p>
      <p class="sf-giant" aria-hidden="true">${esc(S.brand || 'tungduc')}</p>
    </div></div>`;
  document.body.append(f);
  const gi = f.querySelector('.sf-giant');
  if (gi) {
    const fitG = () => { gi.style.fontSize = ''; gi.style.display = 'inline-block'; const base = parseFloat(getComputedStyle(gi).fontSize), w = gi.scrollWidth; gi.style.display = ''; if (w > 0) gi.style.fontSize = Math.min(base * innerWidth * .98 / w, innerWidth * .72) + 'px'; };
    fitG(); document.fonts && document.fonts.ready.then(fitG); addEventListener('resize', fitG);
  }
})();
