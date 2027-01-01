/* Song ngữ VI/EN cho các trang dự án cá nhân.
   - Ngôn ngữ lưu chung với site (localStorage "lang"), mặc định EN; nút EN | VI nằm ở lab-nav.js.
   - Chữ gốc viết bằng tiếng Việt. Gọi LabI18n.add({ "chữ Việt": "English" }) để khai báo bản dịch:
     mọi đoạn chữ hoặc nhãn (aria-label, title, placeholder) khớp đúng một khoá sẽ được thay khi chọn EN.
   - Chỗ nào có translate="no" thì chữ bên trong được giữ nguyên (tên bài nhạc của người nghe).
   - Chuỗi có số liệu ghép trong JS thì dùng T("tiếng Việt", "English").
   - LabI18n.set('vi' | 'en') đổi ngôn ngữ ngay, không tải lại trang: chữ gốc của từng chỗ được nhớ lại lúc dịch để trả về đúng.
     Chữ dựng bằng T() thì trang tự viết lại: trong Lang.on(...) nếu có js/content.js, không thì khi nghe sự kiện "lablang". */
(function () {
  var lang = 'en';
  try { var s = localStorage.getItem('lang'); if (s === 'en' || s === 'vi') lang = s; } catch (e) { }
  window.LANG = lang;
  document.documentElement.lang = lang; head();
  window.T = function (vi, en) { return lang === 'en' ? en : vi; };
  var EN = {}, SRC = new WeakMap(), started = false, SKIP = 'script,style,[translate=no]', ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];

  function tr(s) { if (lang !== 'en' || !s) return s; var t = s.trim(), h = EN[t]; return h === undefined ? s : s.replace(t, h); }
  window.tr = tr;
  function text(n) { var p = n.parentElement; if (!p || p.closest(SKIP)) return; var v = tr(n.nodeValue); if (v !== n.nodeValue) { SRC.set(n, [n.nodeValue, v]); n.nodeValue = v; } }
  function attrs(e) { if (!e.getAttribute) return; for (var i = 0; i < ATTRS.length; i++) { var v = e.getAttribute(ATTRS[i]); if (v) { var t = tr(v); if (t !== v) { var r = SRC.get(e) || {}; r[ATTRS[i]] = [v, t]; SRC.set(e, r); e.setAttribute(ATTRS[i], t); } } } }
  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    attrs(root); if (root.closest(SKIP)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ALL, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else if (n.nodeType === 1) attrs(n); }
  }
  /* tiêu đề và mô tả: HTML để sẵn tiếng Anh, bản tiếng Việt ở data-vi */
  function head() { document.querySelectorAll('title[data-vi],meta[data-vi]').forEach(function (e) { var t = e.tagName === 'TITLE'; if (!e.dataset.en) e.dataset.en = t ? document.title : e.content; var v = lang === 'vi' ? e.dataset.vi : e.dataset.en; if (t) document.title = v; else e.content = v; }); }
  function back() {   // trả chữ gốc, trừ chỗ đã bị viết đè bằng chữ khác từ lúc dịch
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_ALL, null), n = document.body;
    do { var r = SRC.get(n); if (!r) continue; if (n.nodeType === 3) { if (n.nodeValue === r[1]) n.nodeValue = r[0]; } else for (var k in r) if (n.getAttribute(k) === r[k][1]) n.setAttribute(k, r[k][0]); } while ((n = w.nextNode()));
  }
  function apply() {
    if (lang !== 'en') return;
    if (document.body) { walk(document.body); }
    if (started || !document.body) return; started = true;
    new MutationObserver(function (list) {
      list.forEach(function (m) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attrs(m.target); else m.addedNodes.forEach(walk); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  window.LabI18n = {
    add: function (d) { for (var k in d) EN[k] = d[k]; apply(); },
    set: function (l) { if (l === lang) return; lang = window.LANG = l; if (!window.Lang) document.documentElement.lang = l; head(); if (l === 'en') apply(); else back(); }
  };

  /* nút EN | VI nằm ở lab-nav.js */
  LabI18n.add({ 'Đổi ngôn ngữ': 'Switch language', 'Đổi giao diện sáng tối': 'Switch light / dark theme', 'Về portfolio': 'Back to portfolio' });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
