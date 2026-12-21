# Chat Worker (miễn phí)

Bộ não AI cho khung chat của tungduc.cv. Chạy trên Cloudflare Workers gói **Free**.
Thứ tự: Google Gemini (gói miễn phí, `gemini-3.5-flash-lite`) → Cloudflare Workers AI (không cần khóa) → cách trả lời bằng từ khóa có sẵn trên trang.
Cả hai gói đều miễn phí và không thể tự tính tiền: hết hạn mức thì chuyển sang lựa chọn kế tiếp.

## Triển khai (một lần)
1. Tạo khóa Gemini miễn phí tại https://aistudio.google.com/apikey (đăng nhập Google, bấm Create API key).
2. Có tài khoản Cloudflare (miễn phí).
3. Trong thư mục này chạy:
   - `npx wrangler login`            (mở trình duyệt, bạn bấm Allow)
   - `npx wrangler secret put GEMINI_API_KEY`   (bạn tự dán khóa vào khi được hỏi; khóa chỉ nằm trên Cloudflare)
   - `npx wrangler deploy`           (in ra địa chỉ dạng `https://tungduc-chat.<tên>.workers.dev`)
4. Dán địa chỉ đó vào `chatApi` trong `js/content.js`, rồi đẩy lên GitHub.

## Lưu ý quyền riêng tư
Ở gói miễn phí, Google có thể dùng nội dung câu hỏi và câu trả lời để cải thiện sản phẩm của họ. Khi bật chat thật, nên ghi rõ dưới khung chat: "Câu hỏi được gửi tới Google Gemini để xử lý".

## Tùy chỉnh
- Kiến thức về Đức và luật trả lời: `FACTS` và `SYSTEM` trong `worker.js`.
- Mô hình: `GEMINI_MODELS` và `CF_MODELS` trong `worker.js`.
- Chỉ nhận yêu cầu từ các trang trong `ALLOWED_ORIGINS` (`wrangler.toml`).
- Mỗi IP tối đa 10 câu/phút và 60 câu/giờ.
