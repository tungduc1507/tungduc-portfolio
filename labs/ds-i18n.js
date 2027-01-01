/* Song ngữ VI/EN cho trang Design System.
   Ngôn ngữ lưu chung với site (localStorage "lang"). Chữ gốc viết bằng tiếng Việt;
   khi chọn EN, mỗi đoạn chữ khớp đúng một khoá trong bảng dưới sẽ được thay bằng bản tiếng Anh. */
(function () {
  var lang = 'en';
  try { var s = localStorage.getItem('lang'); if (s === 'en' || s === 'vi') lang = s; } catch (e) { }
  window.DS_LANG = lang;
  document.documentElement.lang = lang;
  /* tiêu đề và mô tả: HTML để sẵn tiếng Anh, bản tiếng Việt ở data-vi */
  if (lang === 'vi') document.querySelectorAll('title[data-vi],meta[data-vi]').forEach(function (e) { if (e.tagName === 'TITLE') document.title = e.dataset.vi; else e.content = e.dataset.vi; });
  var EN = {
    /* khớp với trang thật: ô nhập có tuyết, quả cầu kính, nút và thanh chọn của site */
    'một ô nhập đổi được theo bốn mùa và đại dương, hàng tin nhắn dẫn đầu bởi quả cầu kính có dải sáng chạy bên trong, rồi lan sang các nền biểu cảm như thời tiết, cực quang, mưa và tuyết, và vài hiệu ứng chữ.': 'an input that changes with the four seasons and the ocean, message rows led by a glass orb with a ribbon of light inside, then on to expressive backgrounds such as weather, aurora, rain and snow, and a few text effects.',
    'Tab Code của mỗi trang đọc thẳng từ các tệp CSS và JavaScript của site, nên những gì bạn thấy ở đây chính là những gì đang chạy ở trang chủ. Riêng Todo List, Image Generation, Text Scramble, Field, Toggle, Accordion, Toast, Dialog, Card và Consent Card chỉ có trong thư viện.': 'The Code tab of each page reads straight from the site’s CSS and JavaScript files, so what you see here is exactly what runs on the home page. Todo List, Image Generation, Text Scramble, Field, Toggle, Accordion, Toast, Dialog, Card and Consent Card exist only in this library.',
    'Đặt phần tử vào trang': 'Place the element',
    'Mã tự tìm phần tử theo class khi trang tải xong. Thành phần nào cần gọi hàm thì có ví dụ ở tab Usage.': 'The script finds elements by class once the page has loaded. If a component needs a function call, the Usage tab shows an example.',
    'Ô nhập câu hỏi có năm cảnh để chọn: hoa đào mùa Xuân, cây cỏ mùa Hạ, lá phong mùa Thu, tuyết mùa Đông và đại dương có cá voi sát thủ. Cảnh nào cũng phản ứng khi rê con trỏ hoặc chạm. Đang dùng ở phần Giới thiệu và trong khung chat.': 'A prompt field with five scenes to choose from: spring peach blossom, summer greenery, autumn maple leaves, winter snow and an ocean with an orca. Every scene reacts to the pointer and to touch. Used in the About section and in the chat panel.',
    'Gắn vào thẻ form. Mã tìm mọi form có class này khi trang tải xong, vẽ cảnh và thêm nút đổi mùa.': 'Goes on the form tag. The script finds every form with this class once the page has loaded, draws the scene and adds the season switch.',
    'Nút dấu cộng. Trên site, nút này mở danh sách câu hỏi gợi ý.': 'The plus button. On the site it opens a list of suggested questions.',
    'Nút gửi. Thêm class ready để sáng lên khi ô đã có chữ.': 'The send button. Add the ready class to light it up once the field has text.',
    'Đổi màu ô và cảnh theo giao diện sáng hoặc tối.': 'Switches the field and the scene between the light and dark palettes.',
    'Khi người xem bật giảm chuyển động, cảnh đứng yên.': 'When the visitor asks for reduced motion, the scene stays still.',
    'Các nút cơ bản của site: nút viên thuốc nền mềm, nút tròn trong ô nhập, nút gửi sáng lên khi có chữ, và nút kính nổi trên nền trang. Nhấn xuống đều thu nhẹ.': 'The site’s basic buttons: a soft pill, the round button in the prompt field, a send button that lights up once there is text, and a glass button floating over the page. All of them shrink slightly when pressed.',
    'Nút viên thuốc cao 44px, dùng cho Xem thử ở phần Thử nghiệm AI.': 'A 44px pill, used for Give it a try in AI Experiments.',
    'Nút tròn viền mảnh, dùng trong ô nhập.': 'A round button with a thin border, used in the prompt field.',
    'Nút kính nổi: đổi giao diện, mở menu trên điện thoại và mở khung chat.': 'A floating glass button: switches the theme, opens the menu on phones and opens the chat panel.',
    'Thanh chọn dạng viên thuốc: mỗi mục có biểu tượng, nhãn và số lượng, viên sáng trượt mượt sang mục được chọn. Đang dùng để lọc và đổi bố cục ở phần Dự án.': 'A pill-shaped selector: each item has an icon, a label and a count, and a bright thumb glides to the selected one. Used to filter projects and switch the layout in the Work section.',
    'Đánh dấu mục đang chọn.': 'Marks the selected item.',
    'Nhãn của mục. Trên màn hình hẹp chỉ mục đang chọn hiện nhãn.': 'The item’s label. On narrow screens only the selected item shows it.',
    'Số lượng cạnh nhãn, ẩn trên điện thoại.': 'The count beside the label, hidden on phones.',
    'Dòng báo trợ lý đang làm việc: quả cầu kính chạy nhanh hơn, các bước hiện dần bên cạnh. Khi có câu trả lời, dòng này biến mất và nhường chỗ cho tin nhắn.': 'The row that says the assistant is working: the glass orb speeds up and the steps appear beside it one by one. When the answer arrives, the row goes away and the message takes its place.',
    'Thêm một bước vào danh sách.': 'Adds a step to the list.',
    'Gỡ dòng hoạt động khi câu trả lời tới.': 'Removes the activity row when the answer arrives.',
    'Gỡ dòng hoạt động khi người dùng bấm dừng hoặc có lỗi.': 'Removes the activity row when the user presses stop or something fails.',
    'Quả cầu chạy nhanh và sáng hơn khi trợ lý đang làm việc.': 'The orb runs faster and brighter while the assistant works.',
    'Các dòng hội thoại trong khung chat: lượt của trợ lý mở đầu bằng quả cầu kính có dải sáng chạy bên trong, chữ đặt thẳng trên nền; lượt của người dùng là bong bóng nằm bên phải.': 'The conversation rows in the chat panel: assistant turns open with a glass orb that has a ribbon of light inside, with text set straight on the background; user turns are bubbles on the right.',
    'Bầu trời luân phiên năm kiểu thời tiết: mưa gom thành vũng gợn sóng, tuyết chất thành đống, trời quang có mây trôi, nắng với tia sáng vàng, và cực quang đơn sắc. Chỉ vào để giữ cảnh, bấm để sang cảnh kế.': 'A sky that cycles through five kinds of weather: rain gathering into rippling puddles, snow piling into drifts, clear sky with drifting clouds, sun with golden rays, and a monochrome aurora. Point to hold a scene, click for the next.',
    'Những chấm trôi chậm qua khung, mỗi chấm tự mờ hiện theo nhịp riêng, cả đám nghiêng theo con trỏ và chấm gần dịch nhiều hơn. Đang nằm sau sơ đồ kỹ năng ở phần Công cụ.': 'Dots drifting slowly across the frame, each fading in and out at its own pace; the whole field leans with the pointer and nearer dots move more. It sits behind the skills map in the Tools section.',
    'Di con trỏ: các chấm nghiêng theo nó.': 'Move the pointer: the dots lean with it.',
    'Khung chứa một canvas. Số chấm tính theo diện tích khung, từ 120 đến 520.': 'A frame holding one canvas. The number of dots follows its area, from 120 to 520.',
    'Chấm trắng trên nền tối, chấm đen trên nền sáng.': 'White dots on dark, black dots on light.',
    'Khi người xem bật giảm chuyển động, các chấm đứng yên.': 'When the visitor asks for reduced motion, the dots stay still.',
    'Kế hoạch có thể gập của trợ lý, nằm trong thẻ kính mờ cùng kiểu với ô nhập: quả cầu kính dẫn đầu khi việc đang chạy, và các dấu đơn sắc biến từ vòng chấm sang cung tiến độ rồi thành dấu tích.': 'A collapsible plan for the assistant, in a frosted card that matches the prompt field: a glass orb leads while work runs, and the monochrome marks turn from a dotted ring into a progress arc, then a tick.',
    'Minh hoạ người ngồi làm việc bên bàn. Chỉ vào thì hình cử động, mỗi lớp nghiêng theo con trỏ một khoảng khác nhau nên có chiều sâu. Trên điện thoại, chạm để xem. Một SVG, đứng yên khi con trỏ rời đi.': 'An illustration of a person working at a desk. Point at it and it comes to life, each layer leaning with the pointer by a different amount for depth. On phones, tap to see it. One SVG that rests when the pointer leaves.',
    'Con trỏ phải cách tâm bao xa, pixel, để các lớp nghiêng hết cỡ.': 'How far from the centre, in pixels, the pointer must be for the layers to lean fully.',
    /* khung trang */
    '← Về portfolio': '← Back to portfolio', '← Thử nghiệm AI': '← AI Experiments', 'ban@congty.com': 'you@company.com', 'Trang chủ': 'Home', 'Dự án': 'Projects', 'Dự án cá nhân': 'Personal projects', 'Về tôi': 'About me', 'Giới thiệu': 'Introduction', 'Công cụ': 'Tools',
    'Đổi giao diện sáng tối': 'Switch light / dark theme', 'Đổi ngôn ngữ': 'Switch language', 'Tìm thành phần': 'Search components',
    'Bắt đầu': 'Get Started', 'Cài đặt': 'Installation', 'Cơ bản': 'Basics',
    'Chế độ xem': 'View', 'Xem trước trực tiếp': 'Live preview', 'Sao chép mã': 'Copy code', 'Đã chép': 'Copied',
    /* Giới thiệu */
    'Design System. Thành phần cho giao diện AI và hiệu ứng biểu cảm.': 'Design System. Components for AI interfaces and expressive effects.',
    'Rút ra từ chính portfolio này. Mỗi thành phần có bản xem trước chạy thật, cách dùng, bảng thuộc tính và mã nguồn đang chạy trên site.': 'Extracted from this very portfolio. Every component has a live preview, usage, a props table and the source code running on the site.',
    'Bắt đầu từ giao diện của trợ lý AI:': 'Start with the AI assistant interface:',
    'Mã nguồn là mã thật.': 'The source is the real source.',
    'Cột "Trên site"': 'The “On site” column',
    'trong bảng thuộc tính cho biết thuộc tính nào site đã hỗ trợ (Có), hỗ trợ một phần, hay chưa có, so với chuẩn của thư viện.': 'in each props table shows which props the site already supports (Yes), supports partly, or does not have yet, compared with the library standard.',
    'Bên trong có gì': 'What’s inside',
    /* Cài đặt */
    'Ba bước để đưa một thành phần vào trang của bạn, không cần bước build.': 'Three steps to bring a component into your page, no build step needed.',
    'Sao chép hai tệp': 'Copy two files', 'Mỗi thành phần gồm một tệp CSS và một tệp JavaScript. Mở tab Code của thành phần để lấy.': 'Each component is one CSS file and one JavaScript file. Open the component’s Code tab to get them.',
    'Nhúng vào trang': 'Add to the page', 'Thêm vào thẻ head và trước thẻ đóng body.': 'Add to the head and just before the closing body tag.',
    /* khung chung của trang thành phần */
    'Các bước cho HTML thuần.': 'Steps for plain HTML.', 'Sao chép mã nguồn': 'Copy the source', 'Lấy CSS và JavaScript ở tab Code, lưu thành tệp trong dự án của bạn.': 'Take the CSS and JavaScript from the Code tab and save them as files in your project.',
    'Thêm thẻ link và script như trong trang Cài đặt.': 'Add the link and script tags as shown on the Installation page.', 'Dùng': 'Use', 'Xem ví dụ ở tab Usage, mọi tuỳ chọn nằm trong bảng bên dưới.': 'See the example in the Usage tab; every option is in the table below.',
    'Thuộc tính': 'Props', 'Tên': 'Name', 'Kiểu': 'Type', 'Mặc định': 'Default', 'Mô tả': 'Description', 'Trên site': 'On site', '✓ Có': '✓ Yes', '◐ Một phần': '◐ Partial', '○ Chưa': '○ Not yet', 'Có': 'Yes', 'Một phần': 'Partial', 'Chưa': 'Not yet',
    /* Prompt Input */
    'Nội dung ô nhập khi bạn điều khiển hoặc giá trị ban đầu.': 'Field value when controlled, or its initial value.', 'Gọi mỗi lần chỉnh sửa.': 'Called on every edit.',
    'Gọi với nội dung đã cắt khoảng trắng khi bấm Enter hoặc nút gửi.': 'Called with the trimmed text on Enter or the send button.', 
     'Đổi nút gửi thành nút dừng. Đi kèm onStop.': 'Turns the send button into a stop button. Pair with onStop.',
     'Giới hạn của ô nhập tự giãn.': 'Limits of the auto-growing field.',
     'Yêu cầu': 'Prompt', 'Thêm': 'Add', 'Gửi': 'Send',
    /* Agent Activity */
          'Đang nghe…': 'Listening…',
    'Đang gửi': 'Sending', 'Đã gửi thành công': 'Sent', 'Email hợp lệ ✓': 'Valid email ✓', 'Email chưa đúng định dạng.': 'This email address is not valid.',
    'Đã lưu thay đổi': 'Changes saved', 'Không lưu được, thử lại nhé': 'Could not save. Please try again', 'Đã xoá bản nháp': 'Draft deleted', 'Đã sao chép mã': 'Code copied',
    'Đọc câu hỏi': 'Reading the question', 'Tìm trong nội dung site': 'Searching the site content', 'Soạn câu trả lời': 'Writing the answer', 'Liên hệ': 'Contact',
    'Đang đọc mã nguồn thật của site…': 'Reading the real source of this site…', '/* không tìm thấy đoạn mã */': '/* source snippet not found */',
    'Dự án nổi bật: ATX Trading, Finpath AI, VCBS Trading Web, EMR Vinmec, Medlatec.': 'Featured projects: ATX Trading, Finpath AI, VCBS Trading Web, EMR Vinmec, Medlatec.',
    'Đang xử lý…': 'Working…', 'Chạy lại': 'Replay', 'Các mục theo trình tự: step, text, search, tool hoặc trace.': 'Entries in order: step, text, search, tool or trace.',
    'Pha chạy. Đang chạy thì orb chuyển động.': 'Run phase. The orb moves while running.', 'Cỡ quả cầu.': 'Orb size.', 'Hiện thời gian đã chạy.': 'Show elapsed time.', 'Dòng tóm tắt khi xong.': 'Summary line when finished.',
    'Gập danh sách bước khi hoàn tất.': 'Collapse the step list when finished.', 'Chiều cao hiển thị trước khi cuộn.': 'Visible height before scrolling.', 'Mở lại danh sách bước sau khi xong.': 'Reopen the step list after finishing.',
    /* Message */
    'Chào bạn, tôi trả lời dựa trên nội dung có trên site này.': 'Hi, I answer from what is on this site.', 'Cho tôi xem dự án': 'Show me your projects', 'Dự án nổi bật:': 'Featured projects:',
    'Người gửi. Quyết định bên trái hay phải và có quả cầu hay không.': 'Sender. Decides left or right, and whether there is an orb.', 'Nội dung tin nhắn.': 'Message content.',
    'Chỉ cho trợ lý. Streaming thì orb chuyển động, complete thì nghỉ.': 'Assistant only. The orb moves while streaming and rests when complete.', 'Kiểu chuyển động của orb khi streaming.': 'Orb motion style while streaming.',
     'Tên, giờ và nút hành động quanh bong bóng.': 'Name, time and action buttons around the bubble.',
    'Thay avatar mặc định.': 'Replace the default avatar.', 'Hiệu ứng hiện lên khi dòng mới xuất hiện.': 'Entrance effect when a new row appears.',
    /* Todo List */
    'Kế hoạch triển khai': 'Implementation plan', 'Kiểm tra luồng dữ liệu hiện tại': 'Review the current data flow', 'Cập nhật cấu trúc phản hồi': 'Update the response structure',
    'Bổ sung kiểm thử cho trường hợp biên': 'Add tests for edge cases', 'Chạy kiểm tra và chuẩn bị kết quả': 'Run checks and prepare the result', '↻ Chạy lại': '↻ Replay',
    'Các việc có id, title, status, kèm progress (0–100) và detail nếu cần.': 'Tasks with id, title and status, plus progress (0–100) and detail if needed.', 'Tiêu đề cạnh quả cầu.': 'Title beside the orb.',
     'Trạng thái mở khi điều khiển hoặc ban đầu.': 'Open state when controlled, or initially.',
    'Gọi khi mở hoặc gập danh sách.': 'Called when the list opens or collapses.', 'Gập danh sách khi mọi việc xong.': 'Collapse the list when every task is done.',
    /* Message Scroller */
    'Bảng hội thoại biết người đọc đang ở đâu: bám theo mép dưới khi trợ lý đang trả lời, buông ra khi người đọc cuộn đi, và hiện một viên thuốc có quả cầu để quay lại.': 'A conversation panel that knows where the reader is: it sticks to the bottom while the assistant replies, lets go when the reader scrolls away, and shows a pill with an orb to jump back.',
    'Tin nhắn số 1. Cuộn lên để thử viên thuốc quay lại.': 'Message 1. Scroll up to try the jump pill.', 'Tin nhắn số 2. Cuộn lên để thử viên thuốc quay lại.': 'Message 2. Scroll up to try the jump pill.',
    'Tin nhắn số 3. Cuộn lên để thử viên thuốc quay lại.': 'Message 3. Scroll up to try the jump pill.', 'Tin nhắn số 4. Cuộn lên để thử viên thuốc quay lại.': 'Message 4. Scroll up to try the jump pill.',
    'Tin nhắn số 5. Cuộn lên để thử viên thuốc quay lại.': 'Message 5. Scroll up to try the jump pill.', 'Tin nhắn số 6. Cuộn lên để thử viên thuốc quay lại.': 'Message 6. Scroll up to try the jump pill.',
    'Tin mới nhất': 'Latest message', 'Thêm tin nhắn': 'Add message', 'Đánh dấu đang streaming. Viên thuốc hiện orb và nhãn streaming.': 'Mark as streaming. The pill shows the orb and the streaming label.',
    'Thêm thanh nhỏ để nhảy giữa các tin.': 'Add a small rail to jump between messages.', 'Nhãn viên thuốc khi không streaming.': 'Pill label when not streaming.', 'Nhãn khi đang streaming.': 'Label while streaming.',
     'Làm mờ mép trên và dưới.': 'Fade the top and bottom edges.',
    'Giữ nội dung mới ở mép dưới khi người đọc đang ở gần cuối.': 'Keep new content at the bottom while the reader is near the end.', 'Khoảng cách tới cuối mà vẫn tính là đang theo.': 'Distance from the bottom that still counts as following.',
    'Cuộn mượt khi theo và khi quay lại.': 'Smooth scrolling when following and when jumping back.', 'Báo khi người đọc rời hoặc quay lại mép dưới.': 'Fires when the reader leaves or returns to the bottom.', 'Nhãn truy cập cho vùng cuộn.': 'Accessible label for the scroll region.',
    /* Image Generation */
    'Khung cho một bức ảnh AI đang được tạo: trường chấm dither xáo trộn khi xếp hàng và đang tạo, mịn dần khi tinh chỉnh, rồi nhường chỗ cho ảnh hoàn tất; có dòng trạng thái và nút thử lại khi lỗi. Chấm theo con trỏ ở thiết bị có chuột.': 'A frame for an AI image being made: a dither dot field that shuffles while queued and generating, smooths out while refining, then gives way to the finished image; with a status line and a retry button on error. Dots follow the pointer on devices with a mouse.',
    '1024 × 1024': '1024 × 1024', 'Đang tạo ảnh': 'Generating image', '“Một chiếc máy quay đĩa dưới ánh sáng studio”': '“A turntable under studio light”', 'Thử lại': 'Retry',
    'Đang chờ': 'Queued', 'Đang tạo': 'Generating', 'Tinh chỉnh': 'Refining', 'Hoàn tất': 'Complete', 'Lỗi': 'Error', 'Đang tinh chỉnh': 'Refining image', 'Không tạo được ảnh': 'Could not generate the image',
    'Tiến trình tạo ảnh đang ở đâu.': 'Where the generation is.', 'Ảnh hoàn chỉnh: img, canvas hoặc video.': 'The finished image: img, canvas or video.', 'Yêu cầu đã gửi; cũng là mô tả truy cập mặc định.': 'The prompt that was sent; also the default accessible description.',
    'Mô tả truy cập nếu khác prompt.': 'Accessible description if different from the prompt.', 'Hiện trên huy hiệu và dòng trạng thái.': 'Shown on the badge and the status line.', 'Chỗ giữ trước khi ảnh đến.': 'Placeholder space before the image arrives.',
    'Cỡ cố định hoặc lấp đầy khung chứa.': 'Fixed size, or fill the container.', 'Cho chấm dither theo con trỏ.': 'Let the dither dots follow the pointer.', 'Thay chữ của dòng trạng thái.': 'Replace the status line text.',
    'Hiện dòng trạng thái.': 'Show the status line.', 'Hiện nút thử lại khi lỗi.': 'Show a retry button on error.', 'Class cho khung ảnh và phần tử gốc.': 'Class for the image frame and the root element.',
    /* Chat Alert / Widget */
    'Một thông báo trong bảng hội thoại, đặt thay cho câu trả lời khi câu hỏi nằm ngoài phạm vi hoặc không có câu trả lời. Giữ cột dẫn đầu và bo góc của Message nên thẳng hàng với nó.': 'A notice inside the conversation, used instead of an answer when the question is out of scope or unanswerable. It keeps Message’s leading column and corner radius, so it lines up with it.',
    'Hôm nay trời có mưa không?': 'Will it rain today?', 'Ngoài phạm vi': 'Out of scope', 'Tôi chỉ trả lời về công việc và dự án trên site này.': 'I can only answer about the work and projects on this site.',
    'Không trả lời được lúc này. Bạn thử lại nhé.': 'I can’t answer right now. Please try again.', 'Dòng đầu của thông báo.': 'First line of the notice.', 'Điều đã xảy ra.': 'What happened.', 'Class cho phần tử gốc.': 'Class for the root element.',
    'Khung chat nổi: một nút kính ở góc mở ra bảng có lời chào, các câu hỏi gợi ý, hội thoại và ô nhập. Bạn đưa vào một hàm trả lời; khung lo phần streaming, dừng, lỗi và focus.': 'A floating chat: a glass button in the corner opens a panel with a greeting, suggested questions, the conversation and an input. You supply an answer function; the widget handles streaming, stop, errors and focus.',
    'Bản chạy thật của site: bấm nút chat ở góc phải dưới.': 'The site’s real build: press the chat button at the bottom right.',
    'Trả lời một câu hỏi: văn bản hoặc từng mảnh để streaming. Signal huỷ khi dừng hoặc đóng.': 'Answers one question: text, or chunks for streaming. The signal aborts on stop or close.',
    'Tiêu đề bảng và tên nút.': 'Panel title and button name.', 'Dòng nhỏ dưới tiêu đề.': 'Small line under the title.', 'Tin đầu tiên của trợ lý.': 'The assistant’s first message.',
    'Câu hỏi gợi ý dạng nút cho tới khi hỏi câu đầu tiên.': 'Suggested questions as buttons until the first question is asked.', 'Gợi ý trong ô nhập.': 'Placeholder in the input.',
    'Dòng dưới ô nhập, ví dụ ai viết câu trả lời.': 'Line under the input, for example who writes the answers.', 'Độ dài tối đa của câu hỏi.': 'Maximum length of a question.', 'Mở khi bạn tự điều khiển.': 'Open state when you control it.',
    'Gọi khi mở hoặc đóng.': 'Called on open or close.', 'Cố định ở góc màn hình hoặc đặt trong khung có position.': 'Fixed to the screen corner, or placed inside a positioned container.',
    /* Weather Sky */
    'Chỉ vào bầu trời để giữ cảnh. Bấm để sang cảnh kế.': 'Point at the sky to hold it. Click it for the next weather.', 'Tự động': 'Auto', 'Cực quang': 'Aurora', 'Mưa': 'Rain', 'Tuyết': 'Snow', 'Mây': 'Clouds', 'Nắng': 'Sun',
    'Các cảnh sẽ lần lượt chạy.': 'Scenes that run in turn.', 'Hiện đúng cảnh này và dừng vòng lặp.': 'Show exactly this scene and stop the loop.', 'Cảnh bắt đầu khi không điều khiển.': 'Scene to start with when uncontrolled.',
    'Gọi mỗi khi đổi cảnh (sự kiện scenechange).': 'Called on every scene change (scenechange event).', 'Mỗi cảnh giữ bao lâu, tính bằng mili giây.': 'How long each scene lasts, in milliseconds.', 'Một cảnh mờ sang cảnh kế mất bao lâu.': 'How long one scene takes to fade into the next.',
    'Chỉ vào bầu trời để giữ cảnh; bấm hoặc chạm ở chỗ không phải liên kết, nút, ô nhập thì sang cảnh kế.': 'Point at the sky to hold the scene; click or tap anywhere that is not a link, button or input to go to the next.',
    /* Aurora */
    'Cực quang mềm treo từ mép trên của khung và trôi chậm, gấu rèm gợn sóng. Một shader WebGL với ba điểm màu; tạm dừng khi ra khỏi màn hình.': 'A soft aurora hanging from the top edge of the frame, drifting slowly with a rippling hem. One WebGL shader with three colour stops; pauses when off-screen.',
    'Rủ cao': 'Hangs high', 'Rủ thấp': 'Hangs low', 'Ba màu hex từ trái sang phải. Trên nền sáng chọn xám đậm hơn nền.': 'Three hex colours, left to right. On a light background choose greys darker than the background.',
    'Rèm rủ xuống bao xa, từ 0 đến 1 chiều cao.': 'How far the curtain hangs, from 0 to 1 of the height.', 'Gấu rèm gợn mạnh cỡ nào.': 'How strongly the hem ripples.', 'Tốc độ chuyển động. 0 là đứng yên.': 'Motion speed. 0 is still.',
    'Độ sáng.': 'Brightness.', 'Từ 0 đến 1. Làm mờ bằng thuộc tính này, không dùng CSS opacity.': 'From 0 to 1. Fade with this prop, not with CSS opacity.', 'Kéo rèm về phía con trỏ.': 'Pull the curtain toward the pointer.',
    'Giữ khung hình cuối.': 'Hold the final frame.', 'Đứng yên khi WebGL chạy bằng phần mềm.': 'Stay still when WebGL runs in software.', 'Mật độ điểm ảnh theo tỉ lệ của thiết bị.': 'Pixel density relative to the device ratio.',
    /* Light Rays */
    'Những chùm sáng mềm toả ra từ một góc, kèm hạt bụi trôi trong ánh sáng. Cánh quạt nghiêng theo con trỏ và mờ dần về phía dưới: nắng vàng trên nền sáng, ánh trăng trên nền tối.': 'Soft beams of light fanning out from a corner, with dust drifting through them. The fan tilts with the pointer and fades toward the bottom: golden sun on a light background, moonlight on a dark one.',
    'Ánh sáng đến từ đâu.': 'Where the light comes from.', 'Hai màu hex pha trộn qua cánh quạt.': 'Two hex colours blended across the fan.', 'Độ sáng của chùm tia.': 'Brightness of the beams.', 'Cánh quạt mở rộng bao nhiêu, tính bằng radian.': 'How wide the fan opens, in radians.',
    'Số chùm tia trong cánh quạt.': 'Number of beams in the fan.', 'Tốc độ trôi. 0 là đứng yên.': 'Drift speed. 0 is still.', 'Ánh sáng với tới bao xa trước khi tắt, theo tỉ lệ chiều cao.': 'How far the light reaches before it dies out, as a fraction of the height.',
    'Lượng hạt bụi trong ánh sáng, từ 0 đến 1.': 'Amount of dust in the light, from 0 to 1.', 'Làm mềm ánh sáng từ giữa xuống đáy.': 'Soften the light from the middle down to the bottom.', 'Nghiêng cánh quạt về phía con trỏ.': 'Tilt the fan toward the pointer.', 'Từ 0 đến 1.': 'From 0 to 1.',
    /* Precipitation */
    'Mưa hoặc tuyết rơi xuống đáy khung và đọng lại: mưa thành vũng gợn sóng có tia nước bắn, tuyết thành đống sụp xuống mềm. Con trỏ là chiếc ô, bàn tay khuấy vũng nước, hoặc hơi thở thổi bông tuyết.': 'Rain or snow falls to the bottom of the frame and settles: rain into rippling puddles with splashes, snow into soft collapsing drifts. The pointer is an umbrella, a hand stirring the puddle, or a breath blowing the flakes.',
    'Đưa con trỏ vào để cầm ô; quét dọc vũng nước để tạo sóng.': 'Move the pointer to hold an umbrella; sweep it along the puddle to make waves.', 'Thứ rơi xuống.': 'What falls.',
    'Rơi khi true; khi chuyển false vẫn rơi thêm một lúc để mờ dần rồi dừng.': 'Falls while true; when set to false it keeps falling a little longer to fade out, then stops.', 'Bảng màu. Theo class dark trên thẻ html nếu không đặt.': 'Palette. Follows the dark class on the html tag if unset.',
    /* Particles */
       'Số chấm.': 'Number of dots.', 'Màu hex của chấm. Dùng màu mực của trang.': 'Hex colour of the dots. Use the page’s ink colour.',
    'Cỡ chấm.': 'Dot size.', 'Chấm ít bám theo con trỏ cỡ nào; càng cao càng yên.': 'How little the dots follow the pointer; higher is calmer.', 'Chấm ổn định lại chậm cỡ nào sau khi con trỏ di chuyển.': 'How slowly the dots settle after the pointer moves.',
    'Trôi đều theo chiều ngang hoặc dọc.': 'Steady drift horizontally or vertically.', 'Đổi giá trị để rải lại các chấm.': 'Change the value to scatter the dots again.',
    /* Network Graph */
    'Các nhóm mục dưới dạng mạng lưới trên một quả cầu xoay chậm: mỗi nhóm là một trục, các mục quanh nó, mục thuộc nhiều nhóm được nối tới từng nhóm. Kéo để xoay, chỉ vào một nút để sáng các liên kết; hạt trôi phía sau.': 'Groups of items as a network on a slowly turning sphere: each group is a hub with its items around it, and an item in several groups connects to each. Drag to turn it, point at a node to light its links; particles drift behind.',
    'Kéo để xoay; chỉ vào một nút để sáng các liên kết.': 'Drag to turn it; point at a node to light its links.', 'Các trục và mục của chúng. Mục có tên ở nhiều nhóm là một nút duy nhất, nối tới từng nhóm.': 'The hubs and their items. An item named in several groups is a single node connected to each group.', 'Hạt trôi phía sau mạng lưới.': 'Particles drifting behind the network.',
    /* Progressive Blur */
    'Nội dung trôi qua mép sẽ mềm dần vào lớp mờ tăng về phía cạnh, từ các lớp backdrop-filter xếp chồng, mỗi lớp phủ một dải. Cố định theo màn hình cho cả trang, hoặc nằm trong một khung cuộn bất kỳ.': 'Content passing an edge softens into a blur that grows toward the edge, built from stacked backdrop-filter layers that each cover a strip. Fixed to the screen for a whole page, or inside any scroll container.',
    'Cả hai mép': 'Both edges', 'Mép trên': 'Top', 'Mép dưới': 'Bottom', 'Mép nào mờ dần.': 'Which edge fades.', 'Độ sâu của dải, tính bằng pixel.': 'Depth of the band, in pixels.', 'Nhân độ mờ của mọi lớp.': 'Multiplies the blur of every layer.',
    'Cố định theo màn hình cho cuộn trang; nếu không thì lấp hai mép của khung chứa.': 'Fixed to the screen for page scrolling; otherwise fills the container’s edges.',
    /* Vapor Text */
    'Các cụm từ lần lượt: mỗi cụm ngưng tụ từng chữ ra khỏi làn hơi, giữ lại, rồi bay đi như hơi nước trong khi cụm kế ngưng tụ. Chỉ vào để giữ cụm và xáo chữ vào chỗ lần nữa.': 'Phrases in turn: each condenses letter by letter out of vapour, holds, then drifts away like steam while the next one condenses. Point at it to hold the phrase and scramble the letters into place again.',
    'Chỉ vào chữ để giữ lại và xáo nó vào chỗ.': 'Point at the text to hold it and scramble it.', 'Hai dòng': 'Two lines', 'Một dòng': 'One line', 'Các cụm từ lần lượt, mỗi cụm là các dòng của nó. Một cụm thì đứng yên.': 'Phrases in turn, each one being its lines. A single phrase stays still.',
    'Phần tử được dựng.': 'The element to render.', 'Mỗi cụm giữ bao lâu sau khi ngưng tụ, mili giây.': 'How long each phrase holds after condensing, in milliseconds.', 'Chỉ vào để giữ cụm và xáo chữ vào chỗ lần nữa.': 'Point to hold the phrase and scramble the letters into place again.', 'Class cho phần tử, ví dụ cỡ chữ.': 'Class for the element, for example the font size.',
    /* Text Scramble */
    'Các ký tự xáo qua những glyph ngẫu nhiên rồi lần lượt, từ trái sang phải, hiện thành đúng chữ. Chạy khi văn bản đổi, hoặc khi nạp, và hiện ngay chữ nếu bật giảm chuyển động.': 'Characters shuffle through random glyphs, then resolve one by one, left to right, into the real text. Runs when the text changes or on load, and shows the text immediately if reduced motion is on.',
    'Xáo vào chỗ': 'Scramble into place', 'Chữ kế tiếp': 'Next text', 'Chữ mà nó giải ra. Đổi chữ thì chạy lại.': 'The text it resolves into. Runs again when it changes.', 'Thời gian tối đa của hiệu ứng, mili giây.': 'Maximum duration of the effect, in milliseconds.',
    'Các ký tự nó xáo qua.': 'The characters it shuffles through.', 'Chạy cả lần dựng đầu tiên, không chỉ khi chữ đổi.': 'Also run on the first render, not only when the text changes.', 'Kiểu cho phần chữ.': 'Styles for the text.',
    'Thiết kế có hệ thống': 'Design with a system', 'Từ ý tưởng đến bàn giao': 'From idea to handoff', 'Mỗi pixel đều có lý do': 'Every pixel has a reason', 'Gọn, nhanh, chỉn chu': 'Lean, fast, polished',
    /* Scramble Link */
    'Một liên kết có nhãn xáo vào chỗ mỗi lần được chỉ vào hoặc focus. Nó là một thẻ a bình thường, nhận mọi thuộc tính của thẻ a. Đang dùng ở các liên kết chân trang của site.': 'A link whose label scrambles into place each time it is pointed at or focused. It is a normal a tag and accepts every a attribute. Used on the site’s footer links.',
    'Di chuột hoặc Tab vào từng liên kết': 'Hover or Tab onto each link', 'Liên kết dẫn đi đâu.': 'Where the link goes.', 'Chữ của liên kết sẽ xáo.': 'The link text that will scramble.', 'Mở ở thẻ mới, cho liên kết ra ngoài site.': 'Opens in a new tab, for links leaving the site.', 'Mọi thuộc tính khác của thẻ a, kể cả className.': 'Every other a attribute, including className.',
    /* Button */
    'Chính': 'Primary', 'Phụ': 'Secondary', 'Viền': 'Outline', 'Trơn': 'Ghost', 'Nhỏ': 'Small', 'Vừa': 'Medium', 'Lớn': 'Large', 'Gửi đi': 'Submit', 'Vô hiệu': 'Disabled',
      'Làm mờ và chặn mọi thao tác.': 'Dims it and blocks all interaction.', 'Thêm vòng quay vào nội dung nút khi đang xử lý.': 'Adds a spinner to the button content while working.',
    /* Field */
    'Ô nhập có nhãn, gợi ý và thông báo lỗi cập nhật ngay khi gõ.': 'An input with a label, hint and error message that update as you type.', 'Tôi chỉ dùng để trả lời bạn.': 'I only use this to reply to you.', 'Nhãn phía trên ô nhập.': 'Label above the input.', 'Dòng gợi ý nhỏ bên dưới.': 'Small hint line below.',
    'Thông báo lỗi. Có giá trị thì viền và dòng gợi ý đổi sang màu đỏ.': 'Error message. When set, the border and hint line turn red.',
    /* Toggle & Checkbox */
    'Công tắc bật tắt, ô chọn và nút chọn một, cùng một ngôn ngữ chuyển động.': 'A switch, a checkbox and a radio button, all in one motion language.', 'Nhớ tôi': 'Remember me', 'Nhận bản tin': 'Get the newsletter', 'Hằng tháng': 'Monthly', 'Hằng năm': 'Yearly',
    'Trạng thái của công tắc. Đổi giá trị này là đủ để chạy chuyển động.': 'State of the switch. Changing this value is enough to run the motion.', 'Trạng thái của ô chọn hoặc nút chọn một.': 'State of the checkbox or radio.', 'Thông báo': 'Notifications', 'Chế độ tối': 'Dark mode',
    /* Segmented Tabs */
     'Tổng quan': 'Overview', 'Hoạt động': 'Activity', 'Đánh dấu tab đang chọn.': 'Marks the selected tab.', 'Viên sáng trượt phía sau, đặt width và translateX bằng JavaScript.': 'The bright thumb sliding behind; width and translateX are set with JavaScript.',
    /* Accordion */
    'Danh sách câu hỏi mở một mục, đóng các mục còn lại, chiều cao chuyển động bằng CSS grid.': 'A list of questions that opens one item and closes the rest, with the height animated through CSS grid.', 'Có dùng chung với dev không?': 'Can it be shared with developers?',
    'Có. Token được đặt tên giống nhau giữa Figma và CSS.': 'Yes. Tokens are named the same in Figma and CSS.', 'Có hỗ trợ giao diện tối không?': 'Does it support dark mode?', 'Có, đổi bằng nút ở góc trên cùng trang này.': 'Yes, switch it with the button at the top of this page.',
    'Cần cài thêm thư viện nào?': 'Do I need to install any library?', 'Không. Chỉ HTML, CSS và JavaScript thuần.': 'No. Just plain HTML, CSS and JavaScript.', 'Thêm vào .pn để mở panel. Chiều cao tự tính, không cần đo.': 'Add to .pn to open the panel. Height is computed automatically, no measuring needed.',
    /* Toast */
    'Thông báo nhỏ trượt vào góc dưới, tự biến mất sau vài giây.': 'A small notice that slides into the bottom corner and disappears by itself after a few seconds.', 'Hiện toast': 'Show toast', 'Toast lỗi': 'Error toast', 'Nội dung thông báo.': 'Notice content.', 'Màu chấm: xanh cho thành công, đỏ cho lỗi.': 'Dot colour: green for success, red for error.',
    /* Dialog */
    'Hộp thoại xác nhận có nền mờ, đóng bằng nút, bấm ra ngoài hoặc phím Esc.': 'A confirmation dialog with a dimmed backdrop, closed by a button, a click outside or the Esc key.', 'Mở hộp thoại': 'Open dialog', 'Xoá bản nháp?': 'Delete draft?',
    'Hành động này không thể hoàn tác. Bản nháp sẽ biến mất khỏi mọi thiết bị.': 'This can’t be undone. The draft will disappear from every device.', 'Huỷ': 'Cancel', 'Xoá': 'Delete', 'Thêm vào .dlg để hiện hộp thoại.': 'Add to .dlg to show the dialog.',
    'Gắn vào nút để đóng hộp thoại khi bấm.': 'Attach to a button to close the dialog on click.', 'phím': 'key', 'Đóng hộp thoại.': 'Closes the dialog.',
    /* Card */
    'Khối nội dung có ảnh đầu, bo góc lớn và viền mảnh.': 'A content block with a header image, large radius and a thin border.', 'Thiết kế hệ thống': 'Systems design', 'Token, thành phần, tài liệu': 'Tokens, components, documentation', 'Vùng ảnh hoặc gradient phía trên.': 'Image or gradient area on top.', 'Phần chữ bên dưới ảnh.': 'Text area under the image.',
    "Nút nhấn giữ: chất lỏng dâng lên trong nút, mép sóng lăn, và hành động chạy khi đầy. Thả sớm thì chất lỏng rút xuống. Chất lỏng nhận bất kỳ màu nào, như thời tiết phía sau, và dùng được bằng bàn phím.": "A button you press and hold: liquid rises through it, its wave edge rolling, and the action fires when it is full. Let go early and it drains. The liquid takes any colour, such as the weather behind it, and works with the keyboard too.",
    "Nhãn lúc nghỉ.": "The resting label.",
    "Gọi một lần khi chất lỏng đầy nút.": "Called once the liquid fills the button.",
    "Phải giữ bao lâu, mili giây.": "How long to hold, in milliseconds.",
    "Chất lỏng dâng từ đáy hay chảy vào từ bên.": "Whether the liquid rises from the bottom or flows in from the side.",
    "Hiện khi đang giữ.": "Shown while held.",
    "Hiện khi xong.": "Shown once complete.",
    "Tô màu chất lỏng. Đặt màu nền và màu chữ cùng nhau: mép sóng vẽ bằng màu chữ.": "Colours the liquid. Set the background and the text colour together: the wave edge is drawn in the text colour.",
    "Class cho nhãn.": "Classes for the label.",
    "Một liên kết dạng nút trung tính trong viền chrome, với ánh phản chiếu chạy quanh và vệt sáng khi rê chuột. Ánh phản chiếu chỉ trôi khi liên kết đang trên màn hình.": "A link styled as a neutral button inside a chrome rim, with a reflection that travels around it and a sheen on hover. The reflection drifts only while the link is on screen.",
    "Dừng ánh phản chiếu chạy quanh, giữ viền chrome.": "Stops the travelling reflection, keeping the chrome rim.",
    "Thu nhỏ bao nhiêu khi nhấn.": "How far it shrinks when pressed.",
    "Mặt nút màu mực với chữ sáng: tối ở nền sáng, sáng ở nền tối.": "A face in the ink colour with light text: dark in light mode, light in dark mode.",
    "Một nút kêu gọi hành động rộng với mũi tên chấm trong chip nhấn màu; chỉ vào hoặc focus thì chip mở ra khắp nút khi các mũi tên chạy. Là nút, hoặc là liên kết cho đích đến là một trang.": "A wide call to action with a dotted chevron in an accent chip; pointing at it or focusing it opens the chip across the button as the chevrons run. As a button, or as a link for a destination that is a page.",
    "Nhãn.": "The label.",
    "Chỉ có ở ExpandingArrowLink: đích đến.": "ExpandingArrowLink only: where it goes.",
    "Class cho chip nhấn.": "Classes for the accent chip.",
    "Bề rộng lúc nghỉ của chip nhấn, pixel.": "Resting width of the accent chip, in pixels.",
    "Bo góc của chip nhấn, pixel. Bản thân nút luôn là hình viên thuốc.": "Corner radius of the accent chip, in pixels. The button itself is a full pill.",
    "Một nút kính tròn đổi giữa chế độ sáng và tối, giao diện mới lan ra từ nút như một vòng tròn mép mềm. Nó có thể tự giữ giao diện qua class dark trên trang, hoặc đi theo giao diện của bạn.": "A round glass button that flips between light and dark mode, the new theme spreading from the button as a circle with a soft edge. It can own the theme itself, through the dark class on the page, or follow yours.",
    "Giao diện hiện tại, khi ứng dụng của bạn giữ nó. Bỏ trống để nút tự giữ.": "The current theme, when your app owns it. Leave unset to let the button own it.",
    "Gọi với giao diện cần chuyển sang. Nếu không đặt theme, nút cũng bật tắt class dark trên html và nhớ lựa chọn.": "Called with the theme to switch to. Unset theme, the button also toggles the dark class on <html> and remembers the choice.",
    "Thanh điều hướng kính nổi. Các biểu tượng mở thành nhãn khi rê hoặc focus, mục của phần đang trên màn hình được tô sáng, và một mục có thể mở menu mà mỗi dòng xem trước một đoạn clip hoặc ảnh bên cạnh. Trên điện thoại chỉ còn biểu tượng, và nhận các hành động như nút đổi giao diện bên cạnh.": "A floating glass navigation bar. Its icons open into labels on hover or focus, the item for the section on screen is highlighted, and an item can open a menu whose entries preview a clip or a still beside it. It stays icon-only on a phone and takes your actions, such as a theme toggle, beside it.",
    "id, label, icon, cùng href và menu tuỳ chọn. id cũng là phần trang mà nó cuộn tới.": "id, label, icon, and an optional href and menu. The id is also the page section it scrolls to.",
    "Mục được tô sáng. Bỏ trống thì theo phần nằm dưới một phần ba đầu màn hình.": "The highlighted item. Unset, it follows the section under the top third of the screen.",
    "Gọi khi chọn một mục. Trả về true để tự xử lý.": "Called when an item is chosen. Return true to handle it yourself.",
    "Bên cạnh thanh: nút đổi giao diện, lời kêu gọi hành động.": "Beside the bar: a theme toggle, a call to action.",
    "Cố định ở đầu màn hình, hoặc đặt trong khung có position.": "Fixed to the top of the screen, or placed in a positioned container.",
    "Một dòng menu. preview là { video, poster? } hoặc { image }; caption là hai ghi chú ngắn bên dưới.": "A menu line. preview is { video, poster? } or { image }; caption is two short notes under it.",
    "Một hàng biểu tượng gọn mở thành các hành động có nhãn khi con trỏ dừng lên hoặc khi nhận focus, chuyển động kiểu lò xo. Trên cảm ứng, chạm đầu tiên mở ra và chạm thứ hai thực hiện. Là nền của Floating Nav.": "A compact row of icons that opens into labelled actions when a pointer rests on it or it takes focus, with spring motion. On touch, the first tap opens it and the second acts. The base of Floating Nav.",
    "id, label và icon, cùng onClick, disabled, active, badge và shortcut tuỳ chọn.": "id, label and icon, with optional onClick, disabled, active, badge and shortcut.",
    "Gọi khi chọn một mục.": "Called when an item is chosen.",
    "Mục được tô sáng.": "The highlighted item.",
    "Giữ nó mở hoặc đóng. Bỏ trống để theo rê và focus.": "Holds it open or closed. Leave unset to let it follow hover and focus.",
    "Trạng thái ban đầu khi không điều khiển.": "Its starting state, when uncontrolled.",
    "Gọi khi nó mở hoặc đóng.": "Called when it opens or closes.",
    "Cỡ.": "Its size.",
    "Mở khi con trỏ rê dừng lên; trên cảm ứng, chạm đầu tiên mở.": "Opens when a hovering pointer rests on it; on touch, the first tap opens it.",
    "Mở khi nhận focus bàn phím.": "Opens when it takes keyboard focus.",
    "Chờ bao lâu rồi mới đóng, mili giây.": "How long it waits before closing, in milliseconds.",
    "Class cho từng phần.": "Classes for each part.",
    "Tự vẽ một mục.": "Draws an item yourself.",
    "Một thanh dọc các vạch ở mép trái trang, mỗi phần một vạch. Vạch của phần đang đọc sáng lên; chỉ vào một vạch thì hiện tên phần, bấm thì nhảy tới đó. Xây trên Preview Rail, cũng được xuất ra, cho các thanh có xem trước phong phú hơn.": "A vertical rail of ticks at the left edge of the page, one per section. The tick for the section being read lights up; pointing at a tick names its section and clicking jumps there. Built on Preview Rail, which is exported too, for rails with richer previews.",
    "Một vạch cho mỗi phần, theo id của phần tử trên trang.": "One tick per section, by the id of its element on the page.",
    "Cố định ở mép trái màn hình, chỉ hiện khi còn chỗ bên cạnh một cột 1280px; hoặc đặt trong khung có position.": "Fixed to the screen’s left edge, shown only where there is room beside a 1280px column; or placed in a positioned container.",
    "Chân trang: một câu trích tự viết bằng chữ viết tay, các cột liên kết có nhãn xáo khi rê, dòng ghi công và một chữ khổng lồ mờ có phần đuôi chạy ra khỏi trang.": "A page footer: a quote that writes itself in handwriting, columns of links whose labels scramble on hover, a credit line and an oversized faint wordmark whose descenders run off the page.",
    "Các cột liên kết.": "The link columns.",
    "Câu trích viết tay ở trên cùng. Xuống dòng trong chữ được giữ nguyên.": "A handwritten quote at the top. A line break in the text is kept.",
    "Dấu hiệu ở đầu hàng liên kết.": "The mark at the start of the link row.",
    "Dòng nhỏ dưới các liên kết, có chỗ cho nút như Agent View.": "The small line under the links, with room for buttons such as Agent View.",
    "Một chữ khổng lồ, mờ, dọc phía dưới.": "An oversized, faint word along the bottom.",
    "Một nút nhỏ cho thấy trang hiện tại như một AI agent đọc nó: Markdown thuần với chữ, liên kết và mô tả media, bỏ hết bố cục và hoạt ảnh. Có thể sao chép Markdown.": "A small button that shows the current page as an AI agent reads it: plain Markdown with the text, links and media descriptions, and the layout and animation stripped away. The Markdown can be copied.",
    "Chữ hiện ra mềm mại khi cuộn tới. Bản của site làm bằng độ mờ từng từ nhẹ dần cùng chuyển động nâng lên, chạy một lần, cho đoạn chữ dài bất kỳ.": "Text that morphs into place when it scrolls into view. The site’s version tightens a blur word by word with a small lift, and plays once, into text of any length.",
    "Đoạn chữ. Dựng lại với key mới để chạy lần nữa.": "The text. Remount it with a new key to morph again.",
    "Một câu trích tự viết bằng chữ viết tay, từng nét và từng từ, với đầu bút chạy theo mép, rồi ký tên tác giả dưới một đường kẻ. Bắt đầu khi cuộn vào màn hình.": "A quote that writes itself in a handwriting font, stroke by stroke and word by word, with a pen tip riding the edge, then signs the attribution under a rule. It starts when it scrolls into view.",
    "Câu trích. Xuống dòng được giữ thành xuống dòng trong chữ viết tay.": "The quote. A line break is kept as a line break in the handwriting.",
    "Người nói, ký dưới đường kẻ.": "Who said it, signed under the rule.",
    "Tốc độ viết: mỗi ký tự mất bao lâu.": "Writing speed: how long each character takes.",
    "Một chấm nhỏ chạy theo mép từ đang được viết.": "A small dot that rides the edge of the word being written.",
    "Các mục lăn quanh một hình trụ: ở bên trong, mục giữa nhỏ nhất và trũng xuống như các đĩa logo trong một thung lũng; hoặc ở bên ngoài, mục giữa lớn nhất và nâng lên như màn hình trên trống. Kéo, vuốt hoặc dùng phím mũi tên; có thể tự lăn và dừng khi con trỏ ở trên.": "Items rolling around a cylinder: inside it, the centre item smallest and dipped, like logo discs in a valley; or outside it, the centre item largest and raised, like screens on a drum. Drag, swipe or use the arrow keys; it can roll on its own and pauses under the pointer.",
    "Các mục, mỗi con một mục.": "The items, one child each.",
    "Bên trong hình trụ, mục giữa nhỏ nhất; hoặc bên ngoài, mục giữa lớn nhất.": "Inside the cylinder, centre smallest; or outside it, centre largest.",
    "Cỡ lớn nhất của một mục, pixel. Mục co lại trong khung hẹp.": "The largest an item gets, in pixels. Items shrink in narrow containers.",
    "Bao nhiêu chỗ mục trải rộng khắp bề ngang.": "How many item slots span the width.",
    "Tỉ lệ của mục nhỏ nhất; mục lớn nhất đạt 1.": "The smallest item’s scale; the biggest reaches 1.",
    "Độ sâu đường cong, pixel. 0 là đường thẳng.": "Curve depth in pixels. 0 is a flat line.",
    "Số mục lăn qua mỗi bề rộng một mục kéo.": "Items rolled per item-width dragged.",
    "Hít vào mục gần nhất khi hết lăn.": "Snaps to the nearest item when the roll settles.",
    "Tự lăn cho tới khi có tương tác.": "Rolls on its own until interacted with.",
    "Số mục mỗi giây.": "Items per second.",
    "Mục nằm giữa lúc đầu.": "The item at the centre at first.",
    "Gọi khi một mục khác vào giữa.": "Called when another item reaches the centre.",
    "Chiều cao sân khấu, pixel; hoặc dùng heightRatio, bội số của cỡ mục đã vừa khung.": "Stage height in pixels; or use heightRatio, a multiple of the fitted item size.",
    "Tên truy cập của carousel.": "The carousel’s accessible name.",
    "Một bức tường cuộn được gồm các ô xếp theo một bản thiết kế: từ màn hình nhỏ trở lên, mỗi ô nằm đúng chỗ bản thiết kế đặt, co theo khung; trên điện thoại chúng chảy thành hai cột và giữ tỉ lệ.": "A scrollable wall of tiles laid out from a design: from small screens up, each tile sits where the design puts it, scaled with the box; on phones they flow into two columns and keep their proportions.",
    "Dữ liệu của các ô.": "The tiles’ data.",
    "Một key ổn định cho mỗi ô.": "A stable key per tile.",
    "Chỗ ô nằm trên khung thiết kế, theo pixel thiết kế.": "Where the tile sits on the design canvas, in design pixels.",
    "Vẽ một ô.": "Draws a tile.",
    "Bề rộng của khung thiết kế mà các rect được đo trên đó.": "The width of the design canvas the rects are measured on.",
    "Khung cuộn khi bức tường cao hơn mức này.": "The box scrolls once the wall is taller than this.",
    "Tên truy cập của bức tường.": "The wall’s accessible name.",
    "Một bức ảnh hiện ra từ trường chấm dither lần đầu cuộn vào màn hình, rồi ráp từng ô thành màu. Trong một nhóm ảnh, chỉ vào một ảnh thì kéo nó vào nét còn các ảnh khác mềm đi. Xây từ Image Generation và Pixel Reveal. Site hiện mới có phần nhóm ảnh nét và mờ.": "A photo that resolves out of a dither field the first time it scrolls into view, then assembles tile by tile into colour. In a group of photos, pointing at one pulls it into focus while the others soften. Built from Image Generation and Pixel Reveal. The site has only the group focus part so far.",
    "Bức ảnh.": "The photo.",
    "Ảnh thể hiện gì.": "What it shows.",
    "Rộng chia cao. Bỏ trống thì khung lấy chiều cao từ className.": "Width over height. Unset, the frame takes its height from className.",
    "contain hiện cả ảnh, cho màn hình và sơ đồ.": "contain shows the whole image, for screens and diagrams.",
    "Thuộc tính sizes của ảnh.": "The image’s sizes attribute.",
    "Một clip lặp, tắt tiếng, không tải gì cho tới khi gần màn hình và chỉ chạy khi đang trong tầm nhìn. Với chế độ giảm chuyển động thì không tự chạy và hiện nút điều khiển.": "A muted, looping clip that fetches nothing until it nears the screen and plays only while it is in view. With reduced motion it does not autoplay and shows its controls instead.",
    "Clip.": "The clip.",
    "Một ảnh tĩnh hiện cho tới khi chạy.": "A still shown until it plays.",
    "Clip thể hiện gì, cho trình đọc màn hình.": "What the clip shows, for screen readers.",
    "Khi nào được bắt đầu tải. Bỏ trống thì tự quyết khi gần màn hình; đặt nó cho clip trong một vùng cuộn riêng.": "When it may start fetching. Unset, it decides as it nears the screen; set it for a clip inside its own scrolling area.",
    "Một dự án trong khung: tiêu đề kèm thẻ; một thẻ sân khấu với clip hoặc ảnh của sản phẩm và một câu lệnh mẫu; một bản tóm tắt với vai trò, kết quả và liên kết Xem thêm; và các thẻ điểm nhấn nâng lên khi rê.": "One project, framed: a headline with tags; a stage card with the product’s clip or photo and a sample prompt; a brief with the role, the outcome and a Learn more link; and highlight cards that lift on hover.",
    "id, các dòng tiêu đề, thẻ, media ({ kind: \"video\", src, poster } | { kind: \"image\", src } | { kind: \"none\" }), backdrop, prompt, product, market, year, summary, role, outcome, href và highlights ({ icon, title, body }).": "id, title lines, tags, media ({ kind: 'video', src, poster } | { kind: 'image', src } | { kind: 'none' }), backdrop, prompt, product, market, year, summary, role, outcome, href and highlights ({ icon, title, body }).",
    "Một danh sách mỗi lần mở một hàng: chỉ vào, focus hoặc chạm một hàng thì mở nó, chi tiết trượt ra bên dưới trong khi các hàng khác đóng. Mỗi hàng là một nút cho biết nó đang mở hay đóng.": "A list where one row is open at a time: pointing at, focusing or tapping a row opens it, and its detail slides out beneath while the others close. Each row is a button that says whether it is open.",
    "Các hàng.": "The rows.",
    "Hàng mở lúc đầu.": "The row open at first.",
    "Đường kẻ ngang của một phần có khung: một sợi mảnh chạy quá hai bên khung với một chấm ở mỗi chỗ giao. FRAME_CLASS là chính cái khung: một cột 1200px ở giữa với hai bên là sợi mảnh.": "The horizontal rule of a framed section: a hairline that runs past the frame’s sides with a dot at each crossing. FRAME_CLASS gives the frame itself, a centred column with hairline sides.",
    "Class cho khung: một cột 1200px ở giữa với hai bên là sợi mảnh.": "Classes for the frame: a centred 1200px column with hairline sides.",
    "Một thẻ kính ở góc hỏi một lần xem công cụ thống kê có được đặt cookie không, với Từ chối và Đồng ý. Câu trả lời được nhớ và gửi cho bạn để nạp hoặc bỏ công cụ; mở lại từ nút Cookie.": "A glass card in the corner that asks once whether analytics may set cookies, with Decline and Accept. The answer is remembered and passed to you to load or drop your analytics; open it again from a Cookies button.",
    "Gọi với câu trả lời của người xem.": "Called with the visitor’s answer.",
    "Hiện thẻ, khi bạn điều khiển. Bỏ trống thì hiện cho tới khi người xem trả lời một lần.": "Shows the card, when you control it. Unset, it shows until the visitor has answered once.",
    "Tiêu đề của thẻ.": "The card’s heading.",
    "Điều bạn hỏi.": "What you ask.",
    "Nút đồng ý.": "The accept button.",
    "Nút từ chối.": "The decline button.",
    "Nơi câu trả lời được nhớ trong localStorage.": "Where the answer is remembered in localStorage.",
    "Cố định ở góc màn hình, hoặc đặt trong khung có position.": "Fixed to the screen’s corner, or placed in a positioned container.",
    "Tên truy cập của chân dung.": "The portrait’s accessible name.",
    "Con trỏ phải cách tâm bao xa, pixel, để gương mặt quay hết cỡ.": "How far the pointer must be from the centre, in pixels, for the face to turn fully.",
    'Thẻ chia thành các phần (đầu, tiêu đề, mô tả, hành động, nội dung, chân), có viền hoặc nền mờ, hai cỡ. Thẻ tương tác có phản hồi khi rê và nhấn, có thể được chọn, với một điều khiển bên trong kéo giãn ra phủ cả thẻ. Promo Card là thẻ làm sẵn cho một ưu đãi: biểu ngữ kim loại xước, tiêu đề, giá và một liên kết kim loại, cả sáng lẫn tối.': 'A card in parts (header, title, description, action, content, footer), outlined or muted, at two sizes. Interactive cards give hover and press feedback and can be selected, with one control inside stretched over the whole card. Promo Card is a ready-made one for an offer: a brushed-metal banner, a title, a price and a Metallic Link, in light and dark.',
    'Có viền': 'Outlined', 'Thẻ mặc định.': 'The default card.', 'Các phần tự đệm, nên phần nào cũng có thể bỏ.': 'Parts pad themselves, so any can be left out.', 'Khoảng cách chặt hơn.': 'Tighter spacing.', 'Một chân thẻ': 'A footer',
    'Cho dự án đầu tiên. Tương tác và chọn được: cả thẻ là một lựa chọn.': 'For a first project. Interactive and selectable: the whole card picks it.', 'Cho một studio. Tương tác và chọn được: cả thẻ là một lựa chọn.': 'For a studio. Interactive and selectable: the whole card picks it.',
    'Các phần của thẻ': 'Card parts', 'Thẻ khuyến mãi': 'Promo card', 'Mới': 'New', 'Gói Studio': 'Studio plan', 'Toàn bộ thành phần và hiệu ứng, cập nhật trọn đời.': 'Every component and effect, with lifetime updates.', '29 $ / tháng': '$29 / month', 'Bắt đầu →': 'Get started →',
    'Bề mặt của thẻ.': 'Its surface.', 'Khoảng cách của mọi phần.': 'Spacing for every part.', 'Phản hồi khi rê và nhấn, cho thẻ là một mục tiêu duy nhất. Đặt điều khiển bên trong với CARD_TARGET_CLASS.': 'Hover and press feedback, for a card that is one target. Put its control inside with CARD_TARGET_CLASS.',
    'Đánh dấu thẻ chọn được là đã chọn.': 'Marks a selectable card as chosen.', 'Gắn vào điều khiển duy nhất của thẻ để vùng bấm phủ cả thẻ.': 'Spread onto the card’s one control to stretch its hit area over the whole card.',
    'Thẻ ưu đãi: tên và nhãn trên biểu ngữ, tiêu đề, mô tả, ghi chú như giá, và lời kêu gọi dưới dạng Metallic Link.': 'The offer card: a name and tag in the banner, a title, a description, a note such as a price, and the call to action as a Metallic Link.'
  };
  function tr(s) {
    if (lang !== 'en' || !s) return s;
    var t = s.trim();
    if (!t) return s;
    var hit = EN[t];
    if (hit === undefined && t.indexOf(' · ') > 0) { hit = t.split(' · ').map(function (p) { return EN[p] !== undefined ? EN[p] : p; }).join(' · '); if (hit === t) hit = undefined; }
    if (hit === undefined) { var m = /^(\d+)\s+(Có|Một phần|Chưa)$/.exec(t); if (m) hit = m[1] + ' ' + EN[m[2]]; }
    /* câu ghép có số hoặc chữ người dùng gõ */
    if (hit === undefined) { var g = /^Đã gửi \((.+?)\): ([\s\S]*)$/.exec(t); if (g) hit = 'Sent (' + (EN[g[1]] || g[1]) + '): ' + g[2]; }
    if (hit === undefined) { var x = /^Đã xử lý trong (.+)$/.exec(t); if (x) hit = 'Done in ' + x[1]; }
    if (hit === undefined) { var c = /^Tin nhắn số (\d+)\. Cuộn lên để thử viên thuốc quay lại\.$/.exec(t); if (c) hit = 'Message ' + c[1] + (EN['Tin nhắn số 1. Cuộn lên để thử viên thuốc quay lại.'] || '').replace(/^Message 1/, ''); }
    return hit === undefined ? s : s.replace(t, function () { return hit; });
  }
  window.dsT = tr;
  var SKIP = 'pre,script,style,iframe,textarea';
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'data-h'];
  var SRC = new WeakMap();   // chữ gốc của từng chỗ đã dịch, để đổi về tiếng Việt ngay mà không tải lại trang
  function text(n) { var p = n.parentElement; if (!p || p.closest(SKIP)) return; var v = tr(n.nodeValue); if (v !== n.nodeValue) { SRC.set(n, [n.nodeValue, v]); n.nodeValue = v; } }
  function attrs(e) { for (var i = 0; i < ATTRS.length; i++) { var v = e.getAttribute && e.getAttribute(ATTRS[i]); if (v) { var t = tr(v); if (t !== v) { var r = SRC.get(e) || {}; r[ATTRS[i]] = [v, t]; SRC.set(e, r); e.setAttribute(ATTRS[i], t); } } } }
  function back() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n = document.body;
    do { var r = SRC.get(n); if (!r) continue; if (n.nodeType === 3) { if (n.nodeValue === r[1]) n.nodeValue = r[0]; } else for (var k in r) if (n.getAttribute(k) === r[k][1]) n.setAttribute(k, r[k][0]); } while ((n = w.nextNode()));
  }
  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    attrs(root);
    if (root.closest(SKIP)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ALL, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else if (n.nodeType === 1) attrs(n); }
  }
  function title() { var t = tr(document.title); if (t !== document.title) document.title = t; }
  window.UiI18n = { set: function (l) { lang = window.DS_LANG = l; if (l === 'en') { walk(document.body); title(); } else back(); } };
  function start() {
    if (lang === 'en') { walk(document.body); title(); }
    new MutationObserver(function (list) {
      if (lang !== 'en') return;
      list.forEach(function (m) {
        if (m.type === 'characterData') text(m.target);
        else if (m.type === 'attributes') attrs(m.target);
        else m.addedNodes.forEach(walk);
      });
      title();
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    var t = document.querySelector('title');
    if (t) new MutationObserver(title).observe(t, { childList: true, characterData: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
