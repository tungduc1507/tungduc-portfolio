/* ==========================================================================
   Chuyển ngôn ngữ Việt / Anh cho các chữ giao diện (menu, nút, demo component...).
   Chữ nội dung (dự án, giới thiệu...) nằm trong content.js.
   Khi LANG === "en": dịch chữ tiếng Việt trong DOM bằng bảng dưới đây (cả phần thêm vào sau).
   Thêm chữ giao diện mới: viết tiếng Việt ở HTML/JS, rồi thêm một dòng vào bảng này.
   ========================================================================== */
(function () {
  const D = {
    // nav + chung
    'Minh họa: người ngồi làm việc bên bàn': 'Illustration: a person working at a desk',
    'Trang chủ': 'Home', 'Dự án.': 'Works.', 'Dự án nổi bật': 'Selected work', 'Dự án cá nhân': 'Personal projects', 'Dự án': 'Work', 'Thử nghiệm AI': 'AI Experiments', 'Thử nghiệm': 'Experiments',
    'Giới thiệu': 'About me', 'Công cụ': 'Tools', 'CV của tôi': 'My Resume', '(PDF, mở trong tab mới)': '(PDF, opens in a new tab)', '(mở trong tab mới)': '(opens in a new tab)',
    'Chuyển giao diện sáng/tối': 'Switch between light and dark mode', 'Đổi ngôn ngữ': 'Switch language', 'Các phần trong trang': 'Sections on this page',
    'Hỏi tôi bất cứ điều gì...': 'Ask me anything...', 'Hỏi tôi bất cứ điều gì': 'Ask me anything', 'Hỏi tôi': 'Ask me', 'Hỏi về tôi': 'Ask about me', 'Trợ lý của Tùng Đức': 'Tung Duc’s assistant', 'Hỏi trợ lý bất cứ điều gì...': 'Ask the assistant anything...', 'Hỏi trợ lý của Tùng Đức': 'Ask Tung Duc’s assistant', 'Hỏi về dự án, kinh nghiệm hoặc bất cứ điều gì': 'Ask about his work, his experience, or anything else', 'Trò chuyện với trợ lý của Tùng Đức': 'Chat with Tung Duc’s assistant',
    'Hỏi về dự án hoặc kinh nghiệm của tôi...': 'Ask about my work or experience...', 'Hỏi về dự án hoặc kinh nghiệm': 'Ask about my work or experience',
    'Câu trả lời do AI viết dựa trên nội dung có trên site này.': 'Answers are written by AI from what is on this site.', 'Câu trả lời do AI viết và có thể có sai sót.': 'Answers are written by AI and can make mistakes.', 'Trả lời từ nội dung có trên site': 'Answers come from what is on this site',
    'Giữ chuột': 'Keep holding', 'Xem dự án': 'View project', 'Hành trình': 'Journey', 'Liên hệ': 'Contact', 'Lọc dự án': 'Filter works', 'Kiểu hiển thị': 'Layout',
    'Sơ đồ tương tác các kỹ năng': 'Interactive map of skills', 'Thiết kế và code bởi': 'Designed and built by', 'Xem dưới dạng AI agent': 'View as AI agent',
    'Trang này dưới dạng Markdown, cách một AI agent đọc nó.': 'This page as plain Markdown, the way an AI agent reads it.', 'Sao chép Markdown': 'Copy Markdown',
    'Đóng': 'Close', 'Gửi': 'Send', 'Thêm': 'Add', 'Cuộc trò chuyện': 'Conversation', 'Câu hỏi gợi ý': 'Suggested questions', 'Nhập câu hỏi…': 'Type a question…', 'Nhập câu hỏi': 'Type a question',
    'Minh họa người ngồi làm việc bên bàn': 'Illustration of a designer working at a desk',
    'Từng làm việc cùng': 'Worked on products at', 'Từng làm việc tại': 'Worked on products at', 'Tổng': 'Total',
    // main.js
    'Thiết kế được bảo mật': 'Design kept private', 'Đóng': 'Close', 'Thiết kế của dự án này được giữ kín theo thỏa thuận bảo mật, nên tôi không đăng hình ảnh. Tôi có thể kể về bài toán, quy trình và cách làm khi trao đổi trực tiếp.': 'The design of this project is kept private under a confidentiality agreement, so I do not publish images. I am happy to talk about the problem, the process and the approach in person.', 'Xem thêm': 'Learn more', 'Năm: ': 'Year: ', 'Vai trò: ': 'Role: ', 'Hiển thị ': 'Showing ', ' trong ': ' of ', ' dự án': ' projects',
    'Mặt trước · chạm để lật': 'Front · tap to flip', 'Mặt sau · chạm để lật': 'Back · tap to flip', 'Lật': 'Flip', 'Vuốt thẻ trên cùng sang bên, hoặc chạm để lật.': 'Throw the top card aside, or tap it to flip.',
    'Bộ thẻ dự án. Phím mũi tên để chuyển, Enter để lật thẻ trên cùng.': 'Projects deck. Arrow keys move through it, Enter flips the top card.',
    'Dự án trước': 'Previous project', 'Dự án sau': 'Next project', 'Xem thử': 'Give it a try', 'Thử nghiệm cùng AI.': 'Built with AI.', 'ảnh của bạn': 'your photo', 'về ': 'about ',
    '(mở ': '(opens ', ' trong tab mới)': ' in a new tab)',
    // tiles (demo components)
    'Quán Góc Phố': 'Corner Coffee', 'QUÁN GÓC PHỐ': 'CORNER COFFEE', 'Kéo xuống để xé': 'Pull down to tear', 'Số 14 · 22/04': '14 Elm Street · 04-22', 'Đơn #4812': 'Order #4812',
    '1 × Cà phê sữa': '1 × Flat white', '1 × Bánh sừng bò': '1 × Almond croissant', '2 × Sữa yến mạch': '2 × Oat milk', '1 × Bánh chuối': '1 × Banana bread',
    'Tạm tính': 'Subtotal', 'Thuế 8%': 'Tax 8%', 'Cảm ơn, hẹn gặp lại!': 'Thank you, come again!', 'Xé hóa đơn': 'Tear receipt',
    'Bộ nhớ': 'Storage', 'Ổn định': 'Healthy', ' GB trống': ' GB free', 'Quản lý bộ nhớ': 'Manage storage', 'Đã dùng': 'Used',
    'Nhập mã': 'Enter the code', 'Mã đã gửi tới email của bạn. Nhập mã để xác minh.': 'We sent a code to your email. Enter it to verify your address.', 'Gửi lại sau 0:30': 'Resend in 0:30', 'Dán mã': 'Paste code',
    'Với tốc độ này sẽ chạm ngân sách vào': 'At this pace you reach the budget on', '24/09': 'Sep 24', 'Thực tế': 'Actual', 'Dự báo': 'Forecast', 'Vượt ngân sách': 'Over budget by', 'Ngân sách': 'Budget', 'Khoảng có thể': 'Likely range',
    '30 phiên gần nhất': 'Last 30 sessions', 'agent đang chạy · ': 'agents working · ', 'Trực tiếp': 'Live', 'Nên mở cơ sở tiếp theo ở đâu?': 'Where should our next studio open?',
    'Nghiên cứu': 'Research', 'Phân tích': 'Analysis', 'Soạn thảo': 'Writer', 'Nên mở ở': 'Open in', 'Quận 7': 'Riverside',
    ': nhiều hội viên trong bán kính 10 phút đi bộ, giá thuê thấp, chưa có cơ sở nào trong 2 km. Đã soạn bản tóm tắt một trang.': ': highest density of members within a 10-minute walk, lowest rent, and no studio within 2 km. I drafted a one-page brief.',
    'Thông báo': 'Notifications', 'Nhắc đến': 'Mentions', 'Phản hồi': 'Replies', 'Tóm tắt tuần': 'Weekly digest', 'Tin sản phẩm': 'Product news', 'Cảnh báo bảo mật': 'Security alerts',
    'Chuyến đêm': 'Night Drive', 'Nhạc nền': 'Background music', 'Gõ một lệnh…': 'Type a command…', 'Tạo dự án mới': 'Create new project', 'Tìm component': 'Search components', 'Đổi giao diện': 'Switch theme', 'Mời đồng đội': 'Invite teammate', 'Mở cài đặt': 'Open settings',
    'Âm lượng': 'Volume', 'Bảng công việc': 'Sprint board', 'Cần làm': 'Todo', 'Đang làm': 'Doing', 'Xong': 'Done',
    'Tháng': 'Monthly', 'Năm': 'Yearly', '/ tháng': '/ month', 'Không giới hạn dự án': 'Unlimited projects', 'Hỗ trợ ưu tiên': 'Priority support', 'Tên miền riêng': 'Custom domains', 'Thống kê nhóm': 'Team analytics', 'Dùng thử tính năng sớm': 'Early access to features', 'Nâng cấp': 'Upgrade',
    'Đã lưu vào bản nháp': 'Saved to drafts', 'Vừa xong': 'Just now', 'Triển khai xong': 'Deployment finished', '3 đồng đội đã tham gia': '3 teammates joined', 'Nhóm thiết kế': 'Design team',
    'Đang tải': 'Loading', 'Máy ảnh Nikon Z, phản ứng theo con trỏ': 'A Nikon Z camera that reacts to the pointer',
  };
  // text của riêng nút (data-en) ưu tiên hơn bảng
  const keys = Object.keys(D).sort((a, b) => b.length - a.length);
  const tr = s => { if (!s) return s; for (const k of keys) if (s.includes(k)) s = s.split(k).join(D[k]); return s; };
  window.tr = s => LANG === 'en' ? tr(s) : s;

  const ATTRS = ['aria-label', 'placeholder', 'alt', 'title'];
  // khung chat giữ nguyên chữ: câu hỏi và câu trả lời là của người dùng và trợ lý, không phải chữ giao diện
  const inChat = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !!(e && e.closest('#chatLog, #askLog')); };
  // nhớ chữ Việt gốc của từng chỗ đã dịch, để đổi về tiếng Việt ngay mà không tải lại trang
  const was = new WeakMap(), word = (n, t) => { const r = was.get(n); was.set(n, [r && r[1] === n.data ? r[0] : n.data, t]); n.data = t; };
  const back = () => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n = document.body;
    do { const r = was.get(n); if (!r) continue; if (n.nodeType === 3) { if (n.data === r[1]) n.data = r[0]; } else for (const a in r) if (n.getAttribute(a) === r[a][1]) n.setAttribute(a, r[a][0]); } while ((n = w.nextNode()));
  };
  const fix = root => {
    if (inChat(root)) return;
    if (root.nodeType === 3) { const t = tr(root.data); if (t !== root.data) word(root, t); return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(root.tagName)) return;
    ATTRS.forEach(a => { if (root.hasAttribute && root.hasAttribute(a)) { const v = root.getAttribute(a), t = tr(v); if (t !== v) { const r = was.get(root) || {}; r[a] = [r[a] && r[a][1] === v ? r[a][0] : v, t]; was.set(root, r); root.setAttribute(a, t); } } });
    for (const c of root.childNodes) fix(c);
  };
  const all = () => {
    // data-en: ghi đè nguyên văn bản (nút/nhãn cần câu khác bảng chung)
    document.querySelectorAll('body [data-en]').forEach(el => { const n = [...el.childNodes].find(x => x.nodeType === 3 && x.data.trim()); if (n) word(n, el.dataset.en + (/\s$/.test(n.data) ? ' ' : '')); });
    fix(document.body);
  };
  const run = () => {
    if (LANG === 'en') all();
    new MutationObserver(ms => LANG === 'en' && ms.forEach(m => { m.addedNodes.forEach(n => { fix(n); }); if (m.type === 'characterData') fix(m.target); })).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  window.UiI18n = { set: l => l === 'en' ? all() : back() };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();
})();
