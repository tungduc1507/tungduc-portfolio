/* Song ngữ VI/EN cho các trang trong "Tung Duc's Lab".
   - Ngôn ngữ lưu chung với site (localStorage "lang"), mặc định EN; nút EN | VI nằm ở lab-nav.js.
   - Chữ gốc viết bằng tiếng Việt. Gọi LabI18n.add({ "chữ Việt": "English" }) để khai báo bản dịch:
     mọi đoạn chữ hoặc nhãn (aria-label, title, placeholder) khớp đúng một khoá sẽ được thay khi chọn EN.
   - Chuỗi có số liệu ghép trong JS thì dùng T("tiếng Việt", "English"). */
(function () {
  var lang = 'en';
  try { var s = localStorage.getItem('lang'); if (s === 'en' || s === 'vi') lang = s; } catch (e) { }
  window.LANG = lang;
  document.documentElement.lang = lang;
  window.T = function (vi, en) { return lang === 'en' ? en : vi; };
  var EN = {}, started = false, SKIP = 'script,style', ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];

  function tr(s) { if (lang !== 'en' || !s) return s; var t = s.trim(), h = EN[t]; return h === undefined ? s : s.replace(t, h); }
  window.tr = tr;
  function text(n) { var p = n.parentElement; if (!p || p.closest(SKIP)) return; var v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  function attrs(e) { if (!e.getAttribute) return; for (var i = 0; i < ATTRS.length; i++) { var v = e.getAttribute(ATTRS[i]); if (v) { var t = tr(v); if (t !== v) e.setAttribute(ATTRS[i], t); } } }
  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    attrs(root); if (root.closest(SKIP)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ALL, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else if (n.nodeType === 1) attrs(n); }
  }
  function title() { var t = tr(document.title); if (t !== document.title) document.title = t; }
  function apply() {
    if (lang !== 'en') return;
    if (document.body) { walk(document.body); title(); }
    if (started || !document.body) return; started = true;
    new MutationObserver(function (list) {
      list.forEach(function (m) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attrs(m.target); else m.addedNodes.forEach(walk); });
      title();
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  window.LabI18n = { add: function (d) { for (var k in d) EN[k] = d[k]; apply(); } };

  /* nút EN | VI nằm ở lab-nav.js */
  LabI18n.add({ 'Đổi ngôn ngữ': 'Switch language', 'Đổi giao diện sáng tối': 'Switch light / dark theme', 'Về portfolio': 'Back to portfolio' });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
