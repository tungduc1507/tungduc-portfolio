/* ==========================================================================
   Nội dung trang CHI TIẾT DỰ ÁN (work/project.html?p=<slug>).
   Mỗi dự án = một object trong CASES. Chỉnh chữ ngay tại đây, mỗi câu có hai bản: L("tiếng Việt", "English").
   Số liệu lấy từ CV. Chỗ nào còn thiếu dữ liệu thì để "[điền vào]" để bạn bổ sung, không tự bịa số.

   Cấu trúc một dự án:
     summary      đoạn tóm tắt lớn dưới tiêu đề
     meta         [Vai trò, Đội, Thời gian, Nền tảng]
     keys         3 con số nổi bật đặt ngay đầu trang (người xem chỉ đọc 30 giây vẫn thấy kết quả)
     sections[]   các phần của trang. Mỗi phần có thể có: h (câu dẫn lớn), p[], cards[[tiêu đề, mô tả]],
                  steps[[tiêu đề, mô tả]], stats[[số, nhãn]], shots (true = hiện màn hình dự án), note
   ========================================================================== */
(function () {
  let lang = 'en'; try { const s = localStorage.getItem('lang'); if (s === 'en' || s === 'vi') lang = s; } catch (e) { }
  const L = (vi, en) => ({ __l: 1, vi, en });
  const TODO = L('[điền vào]', '[to fill in]');

  const AI_SECTION = {
    id: 'ai', label: L('Quy trình AI', 'AI workflow'),
    h: L('AI rút ngắn đường từ ý tưởng đến bản demo đầu tiên, bản final vẫn thiết kế trên Figma', 'AI shortens the road from idea to first demo, while final designs stay in Figma'),
    cards: [
      ['Perplexity', L('Nghiên cứu thị trường có dẫn nguồn.', 'Sourced market research.')],
      ['NotebookLM', L('Tổng hợp nội dung họp và phỏng vấn.', 'Synthesising meetings and interviews.')],
      ['Claude Projects', L('Phác ý tưởng và bản nháp layout.', 'Drafting ideas and layouts.')],
      ['Cursor', L('Dựng prototype chạy được để thử nhanh.', 'Building working prototypes to test fast.')]
    ],
    stats: [['0.5-1', L('ngày để có bản demo 2-3 màn hình đầu', 'days to the first 2-3-screen demo')], ['2-3', L('ngày trước khi dùng quy trình này', 'days before using this workflow')], ['~70%', L('thời gian tiết kiệm', 'time saved')]]
  };

  const CASES = {
    /* ---------------------------------------------------------------- ATX · Futures Pro */
    'atx-trading': {
      v: 2,
      focus: L('Luồng Futures Pro', 'Futures Pro flow'),
      value: L('Futures Pro giúp nhà giao dịch hợp đồng tương lai hiểu rủi ro ngay trước khi bấm lệnh, trên cả app và web.', 'Futures Pro helps futures traders understand the risk right before they place an order, on both app and web.'),
      summary: L('Futures Pro là luồng giao dịch hợp đồng tương lai của ATX Trading. Tôi thiết kế trọn vẹn luồng này trên app và web: chọn chế độ ký quỹ và đòn bẩy, đặt lệnh, công cụ tính toán, quản lý vị thế, rồi bàn giao cho dev cùng PM, Ops và Data.', 'Futures Pro is the futures-trading flow of ATX Trading. I designed it end to end on app and web: choosing margin mode and leverage, placing orders, calculation tools and position management, then handed it to dev together with PM, Ops and Data.'),
      meta: [L('Product Designer (ATX Trading · Finpath AI)', 'Product Designer (ATX Trading · Finpath AI)'), L('PM, Ops, Data, Dev', 'PM, Ops, Data, Dev'), L('2024–2026', '2024–2026'), L('App (375px) và Web (1920px)', 'App (375px) and Web (1920px)')],
      highlights: [
        L('Giải thích rủi ro (chế độ ký quỹ, giá thanh lý, khối lượng tối đa) ngay tại nơi người dùng ra quyết định.', 'Risk is explained (margin mode, liquidation price, max volume) right where users decide.'),
        L('Bốn công cụ tính toán để lên kế hoạch trước khi vào lệnh: Lãi/Lỗ, Giá thanh lý, Giá thoát lệnh, Giá trung bình.', 'Four calculators to plan before entering: PnL, Liquidation price, Exit price, Average price.'),
        L('Một hệ thống thiết kế và một giọng viết chung cho app và web.', 'One design system and one voice across app and web.')
      ],
      keys: [['+35%', L('Retention (toàn sản phẩm ATX)', 'Retention (all of ATX)')], ['4.8/5', L('CSAT (toàn sản phẩm ATX)', 'CSAT (all of ATX)')], ['+15%', L('NPS (toàn sản phẩm ATX)', 'NPS (all of ATX)')]],
      sections: [
        { id: 'problem', label: L('Bài toán và ràng buộc', 'Problem and constraints'),
          h: L('Đòn bẩy cao nghĩa là một lựa chọn sai có thể làm mất ký quỹ, và người dùng phải hiểu điều đó trong vài giây', 'High leverage means one wrong choice can wipe out the margin, and users have to understand that in seconds'),
          split: [
            [L('Nỗi đau người dùng', 'User pain'), [L('Khái niệm khó: ký quỹ Isolate hay Cross, giá thanh lý, ROE khác PNL.', 'Hard concepts: Isolate vs Cross margin, liquidation price, ROE vs PNL.'), L('Không biết trước lãi lỗ và giá thanh lý trước khi vào lệnh.', 'No way to know PnL and liquidation price before entering.'), L('Phải quản lý nhiều vị thế cùng lúc: chốt lời, cắt lỗ, thêm hoặc rút ký quỹ, đóng vị thế.', 'Managing several positions at once: take profit, stop loss, add or withdraw margin, close.')]],
            [L('Mục tiêu kinh doanh và vận hành', 'Business and operations goals'), [L('Giúp nhiều người dùng hiểu và dùng được Futures một cách an toàn.', 'Help more users understand and use Futures safely.'), L('Giảm câu hỏi lặp lại về thanh lý và ký quỹ cho đội chăm sóc khách hàng.', 'Cut repeated questions about liquidation and margin for customer support.'), L('Một trải nghiệm nhất quán giữa app và web.', 'One consistent experience between app and web.')]]
          ],
          cards: [
            [L('Con số chỉ mang tính tham khảo', 'Numbers are indicative only'), L('Mọi kết quả tính toán phải nói rõ là ước tính, vì giá thị trường thay đổi liên tục.', 'Every calculation must say it is an estimate, because market prices keep moving.')],
            [L('Hai nền tảng, hai mật độ', 'Two platforms, two densities'), L('Điện thoại 375px cần từng bước một; terminal web 1920px cần thấy biểu đồ, sổ lệnh, đặt lệnh và vị thế cùng lúc.', 'A 375px phone needs one step at a time; a 1920px web terminal needs chart, order book, ticket and positions at once.')],
            [L('Dùng chung Design System', 'One shared Design System'), L('Futures Pro phải khớp với Spot và các tính năng khác của ATX.', 'Futures Pro has to match Spot and the other ATX features.')],
            [L('Trạng thái hệ thống', 'System states'), L('Bảo trì, cảnh báo biến động lớn và thiếu số dư đều phải có màn hình riêng.', 'Maintenance, high-volatility warnings and low balance all need their own screens.')]
          ] },
        { id: 'insights', label: L('Phát hiện chính', 'Key insights'),
          h: L('Bốn phát hiện dẫn đến bốn quyết định thiết kế', 'Four insights, four design decisions'),
          insights: [
            [L('Người dùng sợ thanh lý nhưng không biết giá thanh lý nằm ở đâu.', 'Users fear liquidation but cannot tell where the liquidation price is.'), L('Đưa Giá thanh lý lên bảng vị thế và có công cụ tính trước khi vào lệnh.', 'Put Liquidation price on the positions table and give a calculator before entering.')],
            [L('Isolate và Cross khác nhau ở hậu quả, không phải ở cái tên.', 'Isolate and Cross differ in consequences, not in name.'), L('Giải thích bằng hậu quả thanh lý, ngay trong bottom sheet khi chọn.', 'Explain with the liquidation consequence, in a bottom sheet right when choosing.')],
            [L('Người dùng nghĩ theo ROE nhưng đặt lệnh theo giá.', 'Users think in ROE but order in price.'), L('Cho đặt Chốt lời/Cắt lỗ theo giá, PNL hoặc ROE.', 'Let Take-profit/Stop-loss be set by price, PNL or ROE.')],
            [L('Lệnh thắng là thứ người dùng muốn chia sẻ.', 'A winning trade is something users want to share.'), L('Thẻ chia sẻ PnL, có bản dương và bản âm.', 'A PnL share card, with positive and negative versions.')]
          ] },
        { id: 'decisions', label: L('Quyết định thiết kế', 'Key decisions'),
          h: L('Ba luồng phức tạp nhất, mỗi luồng có đánh đổi và lý do chọn', 'The three most complex flows, each with its trade-offs and rationale'),
          flows: [
            { id: 'margin', n: 1,
              title: L('Chọn ký quỹ và đòn bẩy: giải thích bằng hậu quả, không bằng thuật ngữ', 'Choosing margin and leverage: explain by consequence, not by jargon'),
              problem: L('Isolate và Cross đều là thuật ngữ. Chọn nhầm nghĩa là rủi ro thanh lý khác hẳn, nhưng người dùng chỉ thấy hai chữ trên một ô chọn.', 'Isolate and Cross are both jargon. Picking the wrong one changes the liquidation risk entirely, yet users only see two words in a selector.'),
              tradeoffs: [L('Thêm một lớp giải thích có thể làm chậm người đã quen. Tôi để nó ở bottom sheet mở khi chạm, không chặn luồng đặt lệnh.', 'An explanation layer can slow down experienced users. I kept it in a bottom sheet opened on tap, never blocking the order flow.'), L('Màn hình nhỏ không chứa được nhiều chữ. Tôi chỉ giữ hai thẻ chọn, mỗi thẻ 2-3 dòng, phần còn lại đẩy ra đường dẫn "Chi tiết hơn".', 'A small screen cannot hold much text. I kept two option cards of 2-3 lines each and pushed the rest behind a "More details" link.')],
              why: L('Người dùng quyết định đúng ngay tại thời điểm chọn, còn người đã hiểu thì đi thẳng, không bị chặn.', 'Users decide correctly at the moment of choice, and those who already know can go straight through.'),
              edge: [L('Đòn bẩy tùy chỉnh (nút chỉnh sửa cạnh 5x-20x)', 'Custom leverage (edit button next to 5x-20x)'), L('Cài đặt nâng cao riêng cho chế độ Isolate', 'Separate advanced settings for Isolate'), L('Hệ thống bảo trì: khóa đặt lệnh và nói rõ lý do', 'System maintenance: ordering locked with a clear reason'), L('Cảnh báo giá biến động lớn', 'High-volatility warning')],
              media: { app: [{ src: 'atx-fut-margin', cap: L('Chế độ ký quỹ', 'Margin mode'), pins: [[50, 61, 1], [50, 77, 2], [50, 91, 3]] }, { src: 'atx-fut-leverage', cap: L('Điều chỉnh đòn bẩy', 'Adjust leverage') }], web: [{ src: 'atx-fut-web-margin', cap: L('Chế độ ký quỹ trên web', 'Margin mode on web') }] },
              notes: [[1, L('Mỗi lựa chọn được giải thích bằng hậu quả thanh lý của nó.', 'Each option is explained through its liquidation consequence.')], [2, L('Trạng thái đang chọn là viền màu chính, không dùng thêm biểu tượng.', 'The selected state is the primary-colour outline, with no extra icon.')], [3, L('Chi tiết nằm sau một đường dẫn, người đã hiểu không phải đọc.', 'Details sit behind a link, so people who know do not have to read.')]] },
            { id: 'calc', n: 2,
              title: L('Công cụ tính toán: biết lãi lỗ và giá thanh lý trước khi vào lệnh', 'Calculators: know PnL and liquidation price before entering'),
              problem: L('Người dùng phải tự tính trong đầu hoặc vào lệnh rồi mới thấy kết quả, trong khi một con số sai có thể rất đắt.', 'Users had to calculate in their heads or enter first and see the result later, while one wrong number can be very expensive.'),
              tradeoffs: [L('Bốn máy tính gom trong một màn hình có tab, thay vì bốn màn riêng, để người dùng chuyển qua lại mà không mất dữ liệu đã nhập.', 'Four calculators grouped in one tabbed screen instead of four separate ones, so users can switch without losing what they typed.'), L('Form dài trên điện thoại. Tôi chỉ hiện các trường cần cho tab đang chọn.', 'Long forms on a phone. I only show the fields the active tab needs.'), L('Kết quả luôn kèm dòng "chỉ mang tính tham khảo", chấp nhận thêm chữ để tránh hiểu nhầm.', 'Results always carry an "indicative only" line, accepting extra text to avoid misreading.')],
              why: L('Biến một khái niệm trừu tượng (giá thanh lý) thành con số cụ thể mà người dùng tự thử được.', 'It turns an abstract idea (liquidation price) into a concrete number users can try for themselves.'),
              edge: [L('Giá thoát lệnh tính theo PNL hoặc ROE', 'Exit price calculated by PNL or ROE'), L('Giá trung bình cho phép thêm vị thế', 'Average price lets users add positions'), L('Chú thích Giá thanh lý: đây là giá ước tính', 'Liquidation price note: this is an estimate'), L('Mua/Long và Bán/Short có kết quả khác nhau', 'Buy/Long and Sell/Short give different results')],
              media: { app: [{ src: 'atx-fut-calc', cap: L('Công cụ tính toán', 'Calculator') }, { src: 'atx-fut-liq', cap: L('Chú thích Giá thanh lý', 'Liquidation price note') }], web: [{ src: 'atx-fut-web-calc', cap: L('Công cụ tính toán trên web', 'Calculator on web') }] },
              notes: [] },
            { id: 'positions', n: 3,
              title: L('Quản lý vị thế: chốt lời, cắt lỗ, đóng và chia sẻ trong vài chạm', 'Managing positions: take profit, stop loss, close and share in a few taps'),
              problem: L('Một người có thể giữ nhiều vị thế, mỗi vị thế có ký quỹ, giá thanh lý và mức chốt lời/cắt lỗ riêng. Người dùng cần thấy tất cả và sửa nhanh.', 'A person can hold several positions, each with its own margin, liquidation price and take-profit/stop-loss levels. Users need to see them all and edit fast.'),
              tradeoffs: [L('Web có chỗ cho một bảng đủ cột (giá vào, giá gần nhất, giá thanh lý, ký quỹ, TP/SL). App dùng thẻ cuộn dọc để giữ chữ đọc được.', 'Web has room for a full table (entry, last price, liquidation, margin, TP/SL). App uses vertically scrolling cards to keep text readable.'), L('Đóng vị thế có nhiều cách (toàn bộ, một phần, theo giá thị trường). Tôi gom vào một màn thay vì nhiều nút trên danh sách.', 'Closing has several ways (all, partial, at market price). I grouped them in one screen instead of many buttons on the list.')],
              why: L('Người dùng nhìn một chỗ là biết rủi ro của mọi vị thế, và mọi thao tác chỉnh sửa đều cách một chạm.', 'One look tells the risk of every position, and every edit is one tap away.'),
              edge: [L('Chưa có vị thế: màn hình trống kèm hướng dẫn', 'No positions: an empty state with guidance'), L('Thêm hoặc rút ký quỹ', 'Add or withdraw margin'), L('Chốt lời/Cắt lỗ cho vị thế đang mở và lệnh chờ', 'Take-profit/Stop-loss for open positions and pending orders'), L('Thẻ chia sẻ PnL dương và âm khác nhau', 'Different share cards for positive and negative PnL')],
              media: { app: [{ src: 'atx-fut-close', cap: L('Đóng vị thế', 'Close position') }, { src: 'atx-fut-share', cap: L('Thẻ chia sẻ PnL', 'PnL share card') }], web: [{ src: 'atx-fut-web-positions', cap: L('Bảng vị thế trên web', 'Positions table on web'), pins: [[88, 27, 1], [92, 60, 2], [46, 79, 3], [88, 85, 4]] }, { src: 'atx-fut-web-tpsl', cap: L('Chốt lời và Cắt lỗ', 'Take profit and Stop loss') }, { src: 'atx-fut-web-share', cap: L('Chia sẻ lãi lỗ', 'Share PnL') }, { src: 'atx-fut-web-empty', cap: L('Chưa có vị thế', 'No positions yet') }] },
              notes: [[1, L('Chế độ ký quỹ và đòn bẩy luôn nằm cạnh nút Mua/Bán.', 'Margin mode and leverage always sit next to Buy/Sell.')], [2, L('Chốt lời/Cắt lỗ hiện thẳng mức lãi lỗ kỳ vọng.', 'Take-profit/Stop-loss shows the expected gain or loss directly.')], [3, L('Giá thanh lý có cột riêng trong bảng vị thế.', 'Liquidation price has its own column in the positions table.')], [4, L('Tỷ lệ an toàn gom ở bảng thống kê bên phải.', 'Safety ratio is gathered in the stats panel on the right.')]] }
          ] },
        { id: 'system', label: L('Hệ thống, bàn giao và kiểm soát chất lượng', 'System, handoff and quality control'),
          h: L('Một hệ thống dùng chung giúp dev làm nhanh hơn 30% và giữ app, web không lệch nhau', 'One shared system made dev 30% faster and kept app and web from drifting apart'),
          cards: [
            [L('Component dùng chung', 'Shared components'), L('Bottom sheet, tab, ô chọn đòn bẩy, thẻ vị thế và các trạng thái của chúng dùng cho cả Spot lẫn Futures.', 'Bottom sheets, tabs, leverage selector, position card and their states are shared by Spot and Futures.')],
            [L('Microcopy chung', 'Shared microcopy'), L('Cùng một cách giải thích thuật ngữ và cảnh báo trên app và web.', 'One way to explain terms and warnings on app and web.')],
            [L('Đủ trạng thái', 'Every state'), L('Bảo trì, trống, cảnh báo, lỗi nhập liệu đều có màn hình, không để dev tự đoán.', 'Maintenance, empty, warning and input-error states all have screens, so dev never has to guess.')],
            [L('UAT bằng checklist', 'UAT with checklists'), L('Kiểm thử chấp nhận bằng checklist nhất quán trước khi phát hành.', 'User acceptance testing with a consistent checklist before release.')]
          ],
          stats: [['-30%', L('thời gian dev nhờ Design System và microcopy', 'dev time thanks to the Design System and microcopy')], ['375 / 1920', L('px, hai khung thiết kế chính (app và web)', 'px, the two main design frames (app and web)')]] },
        { id: 'impact', label: L('Tác động', 'Impact'),
          h: L('Người dùng ở lại nhiều hơn, hài lòng hơn, và đội vận hành xử lý nhanh hơn', 'Users stay more, are happier, and operations handle requests faster'),
          stats: [['+35%', L('Retention, toàn sản phẩm ATX', 'Retention, all of ATX')], ['4.8/5', L('CSAT, toàn sản phẩm ATX', 'CSAT, all of ATX')], ['+15%', L('NPS, toàn sản phẩm ATX', 'NPS, all of ATX')], ['-30%', L('thời gian dev', 'dev time')], ['-20%', L('thời gian xử lý SLA chăm sóc khách hàng', 'customer-service SLA processing time')], ['2M+', L('người dùng ATX', 'ATX users')]] }
      ]
    },

    /* ------------------------------------------------------------ Finpath · Cộng đồng */
    'finpath-ai': {
      v: 2,
      focus: L('Luồng Cộng đồng', 'Community flow'),
      value: L('Cộng đồng giúp nhà đầu tư cá nhân học từ chuyên gia và biến khuyến nghị thành hành động ngay trong Finpath.', 'Community helps retail investors learn from experts and turn recommendations into action inside Finpath.'),
      summary: L('Finpath là app và web đầu tư chứng khoán có AI (Tình báo chứng khoán 247, tín hiệu AI Bot, kết nối chuyên gia). Cộng đồng là nơi chuyên gia tạo Room VIP, nhóm tín hiệu và nhóm chat, đăng khuyến nghị có cấu trúc để nhà đầu tư theo dõi. Tôi thiết kế trải nghiệm cho cả hai phía, người dùng và chuyên gia, trên app và web.', 'Finpath is an AI-powered stock-investing app and web (247 stock intelligence, AI Bot signals, expert connections). Community is where experts run VIP rooms, signal groups and chat groups and post structured recommendations for investors to follow. I designed the experience for both sides, users and experts, on app and web.'),
      meta: [L('Product Designer', 'Product Designer'), L('PM, Ops, Data, Marketing, Dev', 'PM, Ops, Data, Marketing, Dev'), L('2024–2026', '2024–2026'), L('App (390px) và Web (1920px)', 'App (390px) and Web (1920px)')],
      highlights: [
        L('Khuyến nghị có cấu trúc (mua/bán, giá, kỳ vọng lợi nhuận, chốt lời, cắt lỗ, lý do) thay cho tin nhắn tự do.', 'Structured recommendations (buy/sell, price, expected return, take profit, stop loss, rationale) instead of free-form messages.'),
        L('Gói VIP mở khóa nội dung và danh mục của chuyên gia, nhưng người chưa VIP vẫn thấy giá trị.', 'A VIP plan unlocks expert content and portfolios, while non-VIP users still see the value.'),
        L('Hai góc nhìn trong cùng một hệ thống: người dùng và chuyên gia/quản trị.', 'Two views in one system: users and experts/admins.')
      ],
      keys: [['+36%', L('Adoption tính năng mới (toàn Finpath)', 'New-feature adoption (all of Finpath)')], ['~200K', L('người dùng app và web', 'app and web users')]],
      sections: [
        { id: 'problem', label: L('Bài toán và ràng buộc', 'Problem and constraints'),
          h: L('Nhà đầu tư muốn theo chuyên gia, nhưng tin nhắn lẫn lộn khiến họ khó phân biệt đâu là khuyến nghị và đâu là trò chuyện', 'Investors want to follow experts, but mixed-up messages make it hard to tell a recommendation from a chat'),
          split: [
            [L('Nỗi đau người dùng', 'User pain'), [L('Khuyến nghị, tin tức và trò chuyện nằm chung một dòng, khó tìm lại.', 'Recommendations, news and chatter share one stream and are hard to find again.'), L('Khó đánh giá chuyên gia nào đáng tin: hiệu suất, số thành viên, đánh giá.', 'Hard to judge which expert is trustworthy: performance, members, ratings.'), L('Từ khuyến nghị đến đặt lệnh còn nhiều bước.', 'Many steps from a recommendation to an order.')]],
            [L('Mục tiêu kinh doanh', 'Business goals'), [L('Xây cộng đồng chuyên gia để giữ chân người dùng.', 'Build an expert community to keep users.'), L('Tạo doanh thu từ gói VIP và gia hạn.', 'Create revenue from the VIP plan and renewals.'), L('Cho chuyên gia công cụ để quản lý nhóm và chứng minh kết quả.', 'Give experts tools to manage groups and prove results.')]]
          ],
          cards: [
            [L('Nội dung tài chính', 'Financial content'), L('Mọi khuyến nghị phải ghi rõ chỉ mang tính tham khảo, không phải lời khuyên đầu tư.', 'Every recommendation must state that it is for reference only, not investment advice.')],
            [L('Nhiều vai trò, nhiều quyền', 'Many roles, many permissions'), L('Thành viên, VIP, trưởng nhóm và quản trị viên thấy và làm được những việc khác nhau.', 'Members, VIPs, group owners and admins see and can do different things.')],
            [L('Chat thời gian thực trên hai nền tảng', 'Realtime chat on two platforms'), L('Điện thoại 390px và web ba cột 1920px, cùng một ngôn ngữ thiết kế.', 'A 390px phone and a three-pane 1920px web, one design language.')],
            [L('Dùng chung Design System Finpath', 'One Finpath Design System'), L('Bong bóng chat, thẻ khuyến nghị, bình chọn đều là component dùng lại được.', 'Chat bubbles, recommendation cards and polls are reusable components.')]
          ] },
        { id: 'insights', label: L('Phát hiện chính', 'Key insights'),
          h: L('Bốn phát hiện dẫn đến bốn quyết định thiết kế', 'Four insights, four design decisions'),
          insights: [
            [L('Nhà đầu tư chọn chuyên gia bằng hiệu suất, không phải bằng tên.', 'Investors pick experts by performance, not by name.'), L('Trang Khám phá hiện hiệu suất đầu tư, đánh giá và số thành viên ngay trên mỗi nhóm.', 'Discover shows investment performance, rating and member count on every group.')],
            [L('Khuyến nghị bị trôi trong dòng chat.', 'Recommendations drown in the chat stream.'), L('Thẻ khuyến nghị có cấu trúc, tin nhắn ghim và bộ lọc Tất cả/Khuyến nghị/Bình chọn.', 'Structured recommendation cards, pinned messages and an All/Recommendations/Polls filter.')],
            [L('Chuyên gia cần chứng minh bằng kết quả thật.', 'Experts need to prove themselves with real results.'), L('Hồ sơ chuyên gia có hiệu suất so với VN-INDEX, tỷ lệ thắng và các kèo đang chạy.', 'An expert profile with performance against VN-INDEX, win rate and running trades.')],
            [L('Người chưa VIP cần thấy giá trị trước khi trả tiền.', 'Non-VIPs need to see value before they pay.'), L('Nội dung VIP mở khóa sau một khoảng thời gian, kèm lời mời nâng cấp rõ ràng.', 'VIP content unlocks after a delay, with a clear upgrade invitation.')]
          ] },
        { id: 'decisions', label: L('Quyết định thiết kế', 'Key decisions'),
          h: L('Ba luồng phức tạp nhất, mỗi luồng có đánh đổi và lý do chọn', 'The three most complex flows, each with its trade-offs and rationale'),
          flows: [
            { id: 'recs', n: 1,
              title: L('Khuyến nghị có cấu trúc: biến tin nhắn thành thẻ có thể hành động', 'Structured recommendations: turn a message into an actionable card'),
              problem: L('Một khuyến nghị gõ bằng chữ thường thiếu giá, thiếu mức cắt lỗ và dễ bị trôi. Người đọc không biết nên làm gì tiếp theo.', 'A recommendation typed as plain text lacks a price and a stop loss and gets lost. Readers do not know what to do next.'),
              tradeoffs: [L('Ép chuyên gia nhập nhiều trường làm chậm họ. Tôi chỉ bắt buộc các trường cốt lõi (mua/bán, giá, kỳ vọng), phần lý do vẫn viết tự do.', 'Forcing experts through many fields slows them down. I made only the core fields mandatory (buy/sell, price, expectation) and left the rationale free text.'), L('Thẻ làm chat dài hơn. Tôi thêm bộ lọc theo loại tin và tin ghim để tìm lại nhanh.', 'Cards make the chat longer. I added a type filter and pinned messages for quick retrieval.')],
              why: L('Người đọc nhìn một thẻ là biết mua hay bán, giá bao nhiêu, rủi ro ở đâu, và chuyên gia dễ chứng minh kết quả theo thời gian.', 'A reader sees buy or sell, price and risk in one card, and experts can prove results over time.'),
              edge: [L('Mua và Bán khác màu và nhãn', 'Buy and Sell differ in colour and label'), L('Chỉnh sửa khuyến nghị đã đăng', 'Editing a published recommendation'), L('Ghi chú "chỉ mang tính tham khảo"', 'A "for reference only" notice'), L('Ảnh biểu đồ đính kèm lý do', 'A chart image attached to the rationale')],
              media: { app: [{ src: 'fp-com-app-signal', cap: L('Nhóm tín hiệu', 'Signal group'), pins: [[46, 17, 1], [76, 26, 2], [51, 92, 3]] }, { src: 'fp-com-app-feed', cap: L('Dòng nội dung của nhóm', 'Group feed') }], web: [{ src: 'fp-com-web-chat', cap: L('Nhóm tín hiệu trên web', 'Signal group on web'), pins: [[47, 20, 1], [34, 75, 2], [34, 52, 3], [50, 96, 4], [91, 53, 5]] }, { src: 'fp-com-web-opportunity', cap: L('Chi tiết cơ hội: Mua và Bán', 'Opportunity detail: Buy and Sell') }] },
              notes: [[1, L('Tin ghim giữ thông tin quan trọng của nhóm luôn ở trên cùng.', 'A pinned message keeps the group’s key info on top.')], [2, L('Bộ lọc tách khuyến nghị và bình chọn khỏi trò chuyện.', 'A filter separates recommendations and polls from chat.')], [3, L('Nội dung VIP hiện dòng khóa, có thời gian mở khóa.', 'VIP content shows a lock line with an unlock time.')], [4, L('Lời mời nâng cấp nêu lợi ích cụ thể.', 'The upgrade invitation names a concrete benefit.')], [5, L('Hiệu suất của nhóm hiện ngay trong thông tin nhóm.', 'The group’s performance appears right in the group info.')]] },
            { id: 'vip', n: 2,
              title: L('Mở khóa VIP: cho thấy giá trị trước khi yêu cầu trả tiền', 'VIP unlock: show the value before asking for payment'),
              problem: L('Khóa toàn bộ nội dung thì người mới thấy trống và không có lý do để nâng cấp. Mở hết thì không có doanh thu.', 'Locking everything leaves newcomers with an empty room and no reason to upgrade. Opening everything earns nothing.'),
              tradeoffs: [L('Nội dung VIP vẫn hiện dạng dòng khóa và mở khóa cho mọi người sau một khoảng thời gian, đổi lại giá trị của VIP là được xem sớm và sao chép danh mục.', 'VIP content shows as a locked line and unlocks for everyone after a delay, so VIP value is early access and copying the portfolio.'), L('CTA nâng cấp luôn nằm cố định cuối màn hình, đổi lại chiếm một dải màn hình ở người chưa VIP.', 'The upgrade CTA is fixed at the bottom, trading a strip of screen for non-VIP users.')],
              why: L('Người chưa VIP vẫn theo dõi được nhóm, hiểu chuyên gia làm gì, và biết chính xác mình sẽ nhận được gì khi nâng cấp.', 'Non-VIPs can still follow the group, understand what the expert does, and know exactly what they get on upgrading.'),
              edge: [L('Gia hạn VIP và ngày hết hạn trong thông tin nhóm', 'VIP renewal and expiry date in the group info'), L('Rời nhóm và tắt thông báo', 'Leaving the group and muting notifications'), L('Trưởng nhóm và thành viên thấy thông tin nhóm khác nhau', 'Owners and members see different group info')],
              media: { app: [{ src: 'fp-com-app-signal', cap: L('Lời mời nâng cấp VIP', 'VIP upgrade invitation') }, { src: 'fp-com-app-chat', cap: L('Nhóm chat', 'Chat group') }], web: [{ src: 'fp-com-web-group', cap: L('Nhóm chat trên web: bình chọn và trả lời', 'Chat group on web: polls and replies') }] },
              notes: [] },
            { id: 'discover', n: 3,
              title: L('Khám phá cơ hội và chuyên gia: so sánh bằng con số, thử ý tưởng mà chưa cần bỏ vốn', 'Discovering opportunities and experts: compare with numbers, test an idea without risking capital'),
              problem: L('Chọn một chuyên gia để tin là quyết định tốn tiền. Nhà đầu tư cần so sánh nhiều chuyên gia và nhiều cơ hội cùng lúc, rồi thử trước khi đặt vốn thật.', 'Choosing an expert to trust is an expensive decision. Investors need to compare many experts and opportunities at once, then test before putting real money in.'),
              tradeoffs: [L('Mỗi thẻ cơ hội chỉ giữ bốn thông tin: Mua/Bán và giá, lợi nhuận kỳ vọng, thời gian nắm giữ, người đăng. Phần lý do và biểu đồ đẩy xuống trang chi tiết để lưới 4 cột vẫn đọc nhanh.', 'Each opportunity card keeps four facts: Buy/Sell and price, expected return, holding period, author. Rationale and charts live in the detail view so the 4-column grid stays scannable.'), L('Hai nút trên mỗi thẻ (Xem chi tiết, Đặt lệnh thử) làm thẻ nặng hơn, đổi lại người dùng đi từ khám phá đến hành động trong một chạm.', 'Two buttons per card (View details, Try an order) make the card heavier, in exchange for one tap from discovery to action.'), L('Cột bên phải (Nổi bật, Đề xuất) chiếm chỗ của lưới, đổi lại người dùng luôn thấy chuyên gia và phòng tín hiệu để tham gia.', 'The right rail (Featured, Suggested) takes space from the grid, in exchange for always showing experts and signal rooms to join.')],
              why: L('Người dùng so sánh chuyên gia bằng hiệu suất thật, và "Đặt lệnh thử" cho họ bước đầu tiên không rủi ro.', 'Users compare experts by real performance, and "Try an order" gives them a risk-free first step.'),
              edge: [L('Lợi nhuận kỳ vọng dương và âm khác màu', 'Positive and negative expected return differ in colour'), L('Kèo đang chạy và kèo đã đóng', 'Running and closed trades'), L('Nội dung bị khóa: "Tham gia cộng đồng để xem thêm"', 'Locked content: "Join the community to see more"'), L('Theo dõi và Tham gia là hai mức cam kết khác nhau', 'Follow and Join are two levels of commitment')],
              media: { app: [{ src: 'fp-com-app-discover', cap: L('Khám phá cộng đồng trên app', 'Discover communities on app'), pins: [[51, 27, 1], [51, 53, 2]] }], web: [{ src: 'fp-disc-web-list', cap: L('Khám phá cơ hội đầu tư trên web', 'Discovering investment opportunities on web'), pins: [[8, 7.5, 1], [10, 24, 2], [15, 33, 3], [91, 20, 4]] }, { src: 'fp-disc-web-expert', cap: L('Hồ sơ chuyên gia', 'Expert profile'), pins: [[31, 26, 5], [31, 41, 6], [53, 32, 7], [31, 83, 8]] }, { src: 'fp-disc-web-detail', cap: L('Chi tiết cơ hội', 'Opportunity detail') }] },
              notes: [[1, L('Ba cách sắp xếp: Admin chọn lọc, Mới nhất, Lãi nhất.', 'Three ways to sort: Admin picks, Newest, Best return.')], [2, L('Thẻ cơ hội: Mua/Bán, giá, lợi nhuận kỳ vọng và thời gian nắm giữ.', 'Opportunity card: Buy/Sell, price, expected return and holding period.')], [3, L('Đặt lệnh thử: bước hành động không rủi ro.', 'Try an order: a risk-free action step.')], [4, L('Cột Nổi bật và Đề xuất để khám phá chuyên gia và phòng tín hiệu.', 'Featured and Suggested rail to discover experts and signal rooms.')], [5, L('Tỷ lệ thắng, lãi/lỗ 30 ngày và số người theo dõi gom trong một dải.', 'Win rate, 30-day PnL and followers gathered in one strip.')], [6, L('Hiệu suất của chuyên gia so với VN-INDEX.', 'The expert’s performance against VN-INDEX.')], [7, L('Các kèo đang chạy, chuyển được sang Kèo đã đóng.', 'Running trades, switchable to closed trades.')], [8, L('CTA tham gia cộng đồng ở cuối cột thông tin.', 'A join-community CTA at the bottom of the info column.')]] }
          ] },
        { id: 'system', label: L('Hệ thống, bàn giao và kiểm soát chất lượng', 'System, handoff and quality control'),
          h: L('Component chat và thẻ khuyến nghị được thiết kế một lần, dùng cho app và web', 'Chat components and recommendation cards are designed once and used on app and web'),
          cards: [
            [L('Component chat', 'Chat components'), L('Bong bóng, phản hồi, reaction, bình chọn, tin ghim và ảnh đính kèm, dùng chung giữa nhóm tín hiệu và nhóm chat.', 'Bubbles, replies, reactions, polls, pinned messages and attachments, shared by signal groups and chat groups.')],
            [L('Thẻ khuyến nghị', 'Recommendation card'), L('Một component với hai biến thể Mua/Bán và trạng thái khóa VIP.', 'One component with Buy/Sell variants and a VIP-locked state.')],
            [L('Bố cục theo thiết bị', 'Device layouts'), L('Web ba cột (danh sách, hội thoại, thông tin nhóm) và app một cột với bottom sheet.', 'A three-pane web (list, conversation, group info) and a one-column app with bottom sheets.')],
            [L('Microcopy chung', 'Shared microcopy'), L('Cùng một cách viết cho cảnh báo tài chính, lời mời nâng cấp và trạng thái trống.', 'One voice for financial notices, upgrade invitations and empty states.')]
          ],
          stats: [['+36%', L('adoption tính năng mới nhờ Design System và microcopy (toàn Finpath)', 'new-feature adoption thanks to the Design System and microcopy (all of Finpath)')], ['390 / 1920', L('px, hai khung thiết kế chính (app và web)', 'px, the two main design frames (app and web)')]] },
        AI_SECTION,
        { id: 'impact', label: L('Tác động', 'Impact'),
          h: L('Tính năng mới được dùng nhiều hơn, và đội vận hành làm việc nhanh hơn', 'New features get used more, and the operations team works faster'),
          stats: [['+36%', L('adoption tính năng mới (toàn Finpath)', 'new-feature adoption (all of Finpath)')], ['-25%', L('thời gian onboarding nhân viên mới (công cụ vận hành nội bộ)', 'new-employee onboarding time (internal operations tool)')], ['-30%', L('tác vụ thủ công (công cụ vận hành nội bộ)', 'manual tasks (internal operations tool)')], ['~200K', L('người dùng app và web', 'app and web users')]] }
      ]
    },

    /* --------------------------------------------------------------- VCBS */
    'vcbs-trading-web': {
      v: 2,
      focus: L('Bảng giá và đặt lệnh', 'Price board and ordering'),
      value: L('Bảng giá VCBS giúp nhà đầu tư quét hàng trăm mã trong vài giây và đặt lệnh ngay trên cùng một màn hình.', 'The VCBS price board lets investors scan hundreds of tickers in seconds and place an order on the same screen.'),
      summary: L('Tôi là designer chính của dự án thiết kế lại toàn bộ web giao dịch chứng khoán Vietcombank Securities: Design System, layout và file thiết kế final, làm onsite cùng đội dự án. Phần trọng tâm là bảng giá và luồng đặt lệnh.', 'I was the primary designer of the full redesign of the Vietcombank Securities trading web: Design System, layouts and final design files, working onsite with the project team. The focus was the price board and the order flow.'),
      meta: [L('UX/UI Designer (onsite)', 'UX/UI Designer (onsite)'), L('Đội dự án VCBS, Dev', 'VCBS project team, Dev'), L('12/2023 đến 06/2024', 'Dec 2023 to Jun 2024'), L('Web (1920px)', 'Web (1920px)')],
      highlights: [
        L('Bảng giá chia nhóm cột (Bên mua, Khớp lệnh, Bên bán, Tổng KL, DTNN) và dùng màu theo trạng thái giá để quét nhanh.', 'The price board groups columns (Buy side, Matched, Sell side, Total volume, Foreign) and uses colour by price state to scan fast.'),
        L('Đặt lệnh ngay trên bảng giá, không phải đổi trang.', 'Ordering sits on the price board itself, with no page change.'),
        L('Hai chế độ Nâng cao và Cơ bản, kèm bản đồ nhiệt và hướng dẫn công cụ nhanh.', 'Advanced and Basic modes, plus a heat map and a quick-tools tour.')
      ],
      keys: [['+29%', L('tỷ lệ đặt lệnh thành công', 'successful-order rate')], ['+42%', L('lượt dùng bảng giá và giao dịch trên web', 'price-board and trading usage on web')]],
      sections: [
        { id: 'problem', label: L('Bài toán và ràng buộc', 'Problem and constraints'),
          h: L('Trong giao dịch chứng khoán, vài giây quyết định một lệnh, và bảng giá phải đọc được ngay giữa hàng trăm mã', 'In securities trading a few seconds decide an order, and the board has to be readable at a glance among hundreds of tickers'),
          split: [
            [L('Nỗi đau người dùng', 'User pain'), [L('Quá nhiều cột và mã, khó thấy ngay điều quan trọng.', 'Too many columns and tickers, so the key point is hard to see.'), L('Muốn đặt lệnh nhanh khi giá đổi từng giây.', 'Wanting to order fast while prices change every second.'), L('Người mới bị choáng bởi mật độ số liệu.', 'Newcomers are overwhelmed by the data density.')]],
            [L('Mục tiêu kinh doanh', 'Business goals'), [L('Tăng tỷ lệ đặt lệnh thành công.', 'Raise the successful-order rate.'), L('Tăng lượt dùng bảng giá và giao dịch trên web.', 'Grow price-board and trading usage on web.'), L('Một hệ thống thiết kế chung cho cả web giao dịch.', 'One shared design system for the entire trading web.')]]
          ],
          cards: [
            [L('Dữ liệu thời gian thực', 'Realtime data'), L('Giá nhấp nháy liên tục, giao diện không được giật hay gây mỏi mắt.', 'Prices flash constantly, so the UI must not jitter or tire the eyes.')],
            [L('Quy định của sàn', 'Exchange rules'), L('Trần, Sàn, Tham chiếu, 3 bước giá và phiên ATO phải hiển thị đúng và đủ.', 'Ceiling, Floor, Reference, 3 price levels and the ATO session must be shown correctly and completely.')],
            [L('Màu có nghĩa', 'Colour carries meaning'), L('Tím, xanh dương, vàng, xanh lá, đỏ đều là tín hiệu giá, nên phải phân biệt rõ trên nền tối.', 'Purple, blue, yellow, green and red are all price signals, so they must stay distinct on a dark background.')],
            [L('Làm onsite', 'Working onsite'), L('Thiết kế, phản hồi và bàn giao diễn ra trong cùng đội dự án, theo tiến độ chặt.', 'Design, feedback and handoff happen inside the project team, on a tight schedule.')]
          ] },
        { id: 'insights', label: L('Phát hiện chính', 'Key insights'),
          h: L('Bốn phát hiện dẫn đến bốn quyết định thiết kế', 'Four insights, four design decisions'),
          insights: [
            [L('Nhà đầu tư quét bằng màu trước khi đọc số.', 'Investors scan by colour before reading numbers.'), L('Màu theo trạng thái giá, ô được tô khi có khớp lệnh.', 'Colour by price state, with cells highlighted on a match.')],
            [L('Người mới cần dẫn dắt, người chuyên cần tốc độ.', 'Newcomers need guidance, pros need speed.'), L('Hai chế độ Cơ bản và Nâng cao, cùng bước hướng dẫn công cụ nhanh.', 'Basic and Advanced modes, plus a quick-tools tour.')],
            [L('Đặt lệnh phải nằm cạnh giá.', 'Ordering has to sit next to the price.'), L('Nút ĐẶT LỆNH cố định trên thanh công cụ của bảng giá.', 'A fixed ORDER button on the price board toolbar.')],
            [L('Phải nhìn toàn thị trường trước khi chọn mã.', 'The whole market has to be seen before picking a ticker.'), L('Bản đồ nhiệt theo mức tăng giảm của từng mã.', 'A heat map of each ticker’s move.')]
          ] },
        { id: 'decisions', label: L('Quyết định thiết kế', 'Key decisions'),
          h: L('Ba quyết định lớn của bảng giá, mỗi quyết định có đánh đổi và lý do chọn', 'Three big decisions on the price board, each with trade-offs and rationale'),
          flows: [
            { id: 'board', n: 1,
              title: L('Bảng giá nâng cao: quét hàng trăm mã bằng màu và nhóm cột', 'Advanced price board: scan hundreds of tickers by colour and column groups'),
              problem: L('Một bảng giá đầy đủ có hàng chục cột. Nếu mọi cột có cùng trọng lượng thị giác, người dùng không biết nhìn vào đâu.', 'A full price board has dozens of columns. If every column has the same visual weight, users do not know where to look.'),
              tradeoffs: [L('Giữ đủ dữ liệu cho người chuyên (3 bước giá, tổng KL, đầu tư nước ngoài) thay vì cắt bớt, đổi lại phải tổ chức nhóm cột và tiêu đề rất rõ.', 'Keep full data for pros (3 price levels, total volume, foreign trading) instead of trimming, in exchange for very clear column groups and headers.'), L('Dùng màu mạnh cho trạng thái khớp lệnh để mắt bắt được ngay, đổi lại phải tiết chế màu ở các cột còn lại.', 'Use strong colour for match states so the eye catches them, in exchange for restraint with colour elsewhere.')],
              why: L('Người dùng chuyên có đủ dữ liệu, còn mắt luôn có một điểm neo: nhóm cột và màu.', 'Pros keep full data, and the eye always has anchors: column groups and colour.'),
              edge: [L('Phiên ATO: thông báo đếm ngược ở đầu trang', 'ATO session: a countdown notice at the top'), L('Ô nhấp nháy khi giá hoặc khối lượng đổi', 'Cells flash when price or volume changes'), L('Bộ lọc HOSE, HNX, UPCOM, CP ngành, Phái sinh, Chứng quyền', 'Filters for HOSE, HNX, UPCOM, sector, derivatives and warrants'), L('Danh mục của tôi và ngôi sao đánh dấu mã', 'My watchlist and starred tickers')],
              media: { web: [{ src: 'vcbs-order', cap: L('Bảng giá nâng cao với 3 bước giá và đặt lệnh', 'Advanced board with 3 price levels and ordering'), pins: [[36.5, 3, 1], [34, 16, 2], [26, 32, 3], [47, 37, 4], [82.8, 32, 5], [96.6, 32, 6]] }] },
              notes: [[1, L('Thông báo phiên ATO có đếm ngược, đặt đúng nơi mắt người dùng hay nhìn.', 'The ATO notice has a countdown, placed where users look.')], [2, L('Dải chỉ số thị trường luôn hiện ở đầu.', 'The market-index strip is always on top.')], [3, L('Bộ lọc sàn và danh mục nằm ngay trên bảng.', 'Exchange and watchlist filters sit right above the board.')], [4, L('Nhóm cột Bên mua, Khớp lệnh, Bên bán giúp đọc theo ba vùng.', 'Column groups Buy side, Matched and Sell side let users read in three zones.')], [5, L('Chuyển Nâng cao và Cơ bản ngay trên thanh công cụ.', 'Switch Advanced and Basic right on the toolbar.')], [6, L('ĐẶT LỆNH là nút nhấn mạnh duy nhất trên thanh công cụ.', 'ORDER is the only emphasised button on the toolbar.')]] },
            { id: 'basic', n: 2,
              title: L('Hai chế độ Cơ bản và Nâng cao: một bảng giá cho hai kiểu nhà đầu tư', 'Basic and Advanced modes: one board for two kinds of investor'),
              problem: L('Người mới cần thấy mã, giá, khối lượng và vài chỉ số cơ bản. Người chuyên cần đủ cột. Một bảng cho cả hai nhóm thì hoặc quá nặng hoặc quá thiếu.', 'Newcomers need ticker, price, volume and a few basics. Pros need every column. One board for both is either too heavy or too thin.'),
              tradeoffs: [L('Thêm một công tắc chế độ làm thêm một lựa chọn, đổi lại mỗi nhóm có một bảng đúng với nhu cầu.', 'A mode switch adds one more choice, in exchange for a board that fits each group.'), L('Chế độ Cơ bản thay cột giá mua bán bằng các chỉ số cơ bản (P/E, P/B, ROA, ROE) để người mới đánh giá được mã.', 'Basic mode swaps bid/ask columns for fundamentals (P/E, P/B, ROA, ROE) so newcomers can judge a ticker.')],
              why: L('Người mới không bị ngợp, người chuyên không mất công cụ, và cả hai dùng chung một hệ thống.', 'Newcomers are not overwhelmed, pros lose no tool, and both share one system.'),
              edge: [L('Chế độ được nhớ giữa các lần mở', 'The mode is remembered between sessions'), L('Cột ngành và sàn chỉ hiện ở chế độ Cơ bản', 'Sector and exchange columns appear only in Basic mode'), L('Vẫn giữ ĐẶT LỆNH và bộ lọc ở cả hai chế độ', 'ORDER and filters stay in both modes')],
              media: { web: [{ src: 'vcbs-basic', cap: L('Bảng giá, chế độ Cơ bản', 'Price board, Basic mode'), pins: [[82.8, 32, 1], [80.7, 36.7, 2], [96.6, 32, 3]] }] },
              notes: [[1, L('Công tắc chế độ nằm cạnh các công cụ khác của bảng.', 'The mode switch sits beside the board’s other tools.')], [2, L('Chỉ số cơ bản thay cho cột giá mua bán.', 'Fundamentals replace bid/ask columns.')], [3, L('Đặt lệnh luôn sẵn sàng ở cả hai chế độ.', 'Ordering is always available in both modes.')]] },
            { id: 'heat', n: 3,
              title: L('Bản đồ nhiệt và hướng dẫn tại chỗ: nhìn toàn thị trường, học công cụ ngay trong lúc dùng', 'Heat map and in-place tour: see the whole market, learn tools while using them'),
              problem: L('Một bảng giá mạnh nhưng nhiều công cụ ẩn sẽ không được dùng. Người dùng cần thấy toàn cảnh thị trường và biết các công cụ ở đâu.', 'A powerful board with hidden tools goes unused. Users need to see the whole market and know where the tools are.'),
              tradeoffs: [L('Hướng dẫn 4 bước hiện lúc đầu có thể làm phiền, nên có nút Bỏ qua và Quay lại, đổi lại người mới biết các công cụ.', 'A 4-step tour on first use can annoy, so it has Skip and Back, in exchange for newcomers discovering the tools.'), L('Bản đồ nhiệt dùng nhiều màu, đổi lại cho cái nhìn toàn thị trường trong một khung nhỏ.', 'The heat map uses many colours, in exchange for a whole-market view in a small panel.')],
              why: L('Công cụ nâng cao được giới thiệu đúng lúc người dùng cần, không phải qua một trang hướng dẫn riêng.', 'Advanced tools are introduced just when users need them, not through a separate guide page.'),
              edge: [L('Bỏ qua hướng dẫn bất kỳ lúc nào', 'Skip the tour at any moment'), L('Ghim hoặc tùy chỉnh bản đồ nhiệt', 'Pin or customise the heat map'), L('Màu tăng và giảm tách bạch cả ở các mức nhẹ', 'Up and down colours stay distinct even for small moves')],
              media: { web: [{ src: 'vcbs-heat', cap: L('Bản đồ nhiệt và hướng dẫn công cụ nhanh', 'Heat map and quick-tools tour'), pins: [[84.6, 25, 1], [82.8, 51, 2], [87, 56.8, 3]] }] },
              notes: [[1, L('Bản đồ nhiệt: màu và độ đậm theo mức tăng giảm.', 'Heat map: colour and intensity by the move.')], [2, L('Hướng dẫn 4 bước giới thiệu các công cụ hỗ trợ nhanh.', 'A 4-step tour introduces the quick-support tools.')], [3, L('Bỏ qua, Quay lại hoặc Bắt đầu sử dụng.', 'Skip, Back or Start using.')]] }
          ] },
        { id: 'system', label: L('Hệ thống, bàn giao và kiểm soát chất lượng', 'System, handoff and quality control'),
          h: L('Một Design System cho toàn bộ web giao dịch, bàn giao trực tiếp tại đội dự án', 'One Design System for the whole trading web, handed off directly inside the project team'),
          cards: [
            [L('Design System', 'Design System'), L('Bộ component cho toàn bộ web giao dịch: bảng, bộ lọc, nút, tooltip và các trạng thái.', 'A component set for the whole trading web: table, filters, buttons, tooltips and their states.')],
            [L('Màu ngữ nghĩa', 'Semantic colour'), L('Bảng màu trạng thái giá được định nghĩa một lần và dùng nhất quán trên mọi màn hình.', 'The price-state palette is defined once and used consistently across screens.')],
            [L('Bàn giao onsite', 'Onsite handoff'), L('File thiết kế final được bàn giao ngay cho dev, câu hỏi được giải đáp trong ngày.', 'Final files go straight to dev and questions are answered the same day.')],
            [L('Mật độ thông tin', 'Information density'), L('Thiết kế cho màn hình 1920px, nơi nhà đầu tư thường dùng nhiều cột cùng lúc.', 'Designed for 1920px screens, where investors usually run many columns at once.')]
          ],
          stats: [['1920', L('px, khung thiết kế chính của web giao dịch', 'px, the main design frame of the trading web')]] },
        { id: 'impact', label: L('Tác động', 'Impact'),
          h: L('Nhiều lệnh thành công hơn, và nhà đầu tư dùng web nhiều hơn', 'More successful orders, and investors using the web more'),
          stats: [['+29%', L('tỷ lệ đặt lệnh thành công', 'successful-order rate')], ['+42%', L('lượt dùng bảng giá và giao dịch trên web', 'price-board and trading usage on web')]] }
      ]
    },

    /* ---------------------------------------------------------------- EMR */
    'emr-vinmec': {
      v: 2,
      focus: L('Bệnh án điện tử', 'Electronic record'),
      value: L('Bệnh án điện tử giúp bác sĩ và điều dưỡng Vinmec thay hồ sơ giấy bằng một hệ thống nhanh và ít sai sót.', 'The electronic record helps Vinmec doctors and nurses replace paper files with a fast, low-error system.'),
      summary: L('Tôi là designer duy nhất của hệ thống Bệnh án điện tử số hóa hồ sơ giấy cho bác sĩ: chuyển yêu cầu từ BA thành thiết kế, bàn giao dev và phối hợp tester kiểm tra lỗi.', 'I was the sole designer of the Electronic Medical Record system that digitises paper records for doctors: turning BA requirements into designs, handing off to dev and working with testers to verify bugs.'),
      meta: [L('UX/UI Designer (onsite)', 'UX/UI Designer (onsite)'), L('BA, Dev, Tester, Marketing', 'BA, Dev, Testers, Marketing'), L('06/2023 đến 12/2023', 'Jun 2023 to Dec 2023'), L('Hệ thống nội bộ (Web 1440px)', 'Internal system (Web 1440px)')],
      highlights: [
        L('Số hóa 100% luồng quản lý bệnh án cốt lõi, thay quy trình lưu trữ và tra cứu hồ sơ giấy.', 'Digitised 100% of the core medical-record flow, replacing paper storage and lookup.'),
        L('Các phân hệ hoàn thiện chính: Đăng nhập & chọn khu vực làm việc, Danh sách bệnh nhân, Chỉ định dịch vụ, Hồ sơ bệnh nhân (Profile).', 'Core completed modules: Login & workspace selection, Patient list, Service orders and Patient profile.'),
        L('Design System quy mô lớn (Style Guide, Component, System Icons, Illustration) và quy trình UI QA sau bàn giao.', 'A large-scale Design System (Style Guide, Components, System Icons, Illustrations) and a UI QA process after handoff.')
      ],
      keys: [['100%', L('luồng cốt lõi được số hóa', 'of the core flow digitised')]],
      sections: [
        { id: 'problem', label: L('Bài toán và ràng buộc', 'Problem and constraints'),
          h: L('Bác sĩ làm việc dưới áp lực thời gian, nên hệ thống bệnh án phải nhanh, rõ và khó nhầm', 'Doctors work under time pressure, so a records system must be fast, clear and hard to get wrong'),
          split: [
            [L('Nỗi đau người dùng', 'User pain'), [L('Hồ sơ giấy nằm rải rác, khó tìm lại khi cần.', 'Paper records are scattered and hard to find again.'), L('Tra cứu và lưu trữ tốn thời gian của đội ngũ y tế.', 'Storing and looking up records costs the medical team time.'), L('Một thao tác nhầm trong y tế có hệ quả lớn.', 'A wrong action in healthcare has big consequences.')]],
            [L('Mục tiêu vận hành', 'Operational goals'), [L('Số hóa toàn bộ luồng quản lý bệnh án cốt lõi.', 'Digitise the entire core medical-record flow.'), L('Rút ngắn thời gian bàn giao thiết kế cho dev.', 'Shorten design-to-dev handoff time.'), L('Kiểm soát giao diện trước khi vận hành nội bộ.', 'Control the interface before internal rollout.')]]
          ],
          cards: [
            [L('Một designer duy nhất', 'A sole designer'), L('Mọi màn hình và luồng ngoại lệ phải nhất quán mà không có người review thiết kế khác.', 'Every screen and exception flow must stay consistent without another design reviewer.')],
            [L('Yêu cầu đến từ BA', 'Requirements come from the BA'), L('Thiết kế phải bám yêu cầu nghiệp vụ, đồng thời theo brand guideline của Marketing.', 'Design must follow business requirements while respecting Marketing’s brand guideline.')],
            [L('Người dùng bận', 'Busy users'), L('Luồng thao tác phải ngắn, ít sai sót, đọc được trong vài giây.', 'Flows have to be short, low on errors and readable in seconds.')],
            [L('Dữ liệu nhạy cảm', 'Sensitive data'), L('Dự án nội bộ, nên không có hình ảnh công khai.', 'An internal project, so no public visuals.')]
          ] },
        { id: 'insights', label: L('Phát hiện chính', 'Key insights'),
          h: L('Ba phát hiện từ phân tích nghiệp vụ cùng BA', 'Three findings from business analysis with the BA'),
          insights: [
            [L('Bác sĩ cần nắm trạng thái cả ca khám và tìm đúng bệnh nhân trước khi thao tác.', 'Doctors need a quick pulse on the whole shift and the right patient before acting.'), L('Trang Danh sách bệnh nhân kết hợp biểu đồ tổng quan 8 trạng thái, lọc nhanh và hai chế độ xem Thẻ/Bảng.', 'The Patient list pairs an 8-status overview donut, quick filters and Card/Table view modes.')],
            [L('Chỉ định dịch vụ vừa phải nhanh vừa không được mất cảnh báo sinh hiệu hay dị ứng.', 'Service ordering has to be fast without ever hiding allergy alerts or vital signs.'), L('Banner bệnh nhân có thể thu gọn luôn gắn đầu trang, kèm tab Thường dùng và nhãn tách luồng chuyên sâu (GPB, VS).', 'A collapsible patient banner stays pinned on top, paired with a Frequently Used tab and specialised tags (GPB, VS).')],
            [L('Hồ sơ bệnh nhân có quá nhiều trường hành chính và phân nhóm OH dễ gây rối mắt.', 'Patient profiles carry dense administrative fields and OH tags that easily clutter the screen.'), L('Tách 3 tab, hỗ trợ sửa trực tiếp BHYT tại chỗ và đẩy thông tin phụ (cá nhân/cơ quan) vào popover khi di chuột.', 'Split into 3 tabs, support inline insurance editing and move secondary contact details into hover popovers.')]
          ] },
        { id: 'decisions', label: L('Quyết định thiết kế', 'Key decisions'),
          h: L('Ba luồng cốt lõi đã hoàn thiện trên hệ thống', 'The three core completed flows of the system'),
          flows: [
            { id: 'patients', n: 1, title: L('Danh sách bệnh nhân: quét nhanh hàng trăm ca khám với hai chế độ xem', 'Patient list: scan hundreds of visits fast with two view modes'),
              problem: L('Bác sĩ mở hệ thống để theo dõi toàn bộ ca khám và chọn đúng bệnh nhân cần xử lý. Nếu tìm chậm hoặc nhầm hồ sơ, mọi bước sau đều có rủi ro.', 'Doctors open the system to monitor the whole shift and pick the right patient. If lookup is slow or the record is wrong, every clinical step after it carries risk.'),
              tradeoffs: [
                L('Thiết kế hai chế độ hiển thị Dạng Thẻ và Dạng Bảng, kèm thanh điều hướng trái có thể thu gọn/mở rộng. Đổi lại phải duy trì hai layout song song trên màn 1440px, nhưng mỗi bác sĩ chọn được cách quét phù hợp với thói quen.', 'Designed both Card and Table views alongside a collapsible left sidebar. Maintaining two parallel layouts on 1440px adds effort, but lets each doctor scan in the format they prefer.'),
                L('Đặt biểu đồ donut tổng quan 8 trạng thái khám (Đang khám, Chờ khám, Hoàn thành, Nhập nội trú, Chuyển viện, Chuyển cấp cứu, Chuyển khoa, Không khám) ngay cạnh khung Quy tắc chung ở đầu trang, chấp nhận chiếm một phần chiều dọc để bác sĩ nhìn là nắm được khối lượng ca.', 'Placed an 8-status donut chart (In progress, Waiting, Completed, Inpatient, Transferred, Emergency, Dept transfer, No-show) next to a General Rules panel at the top, trading vertical space for instant shift visibility.')
              ],
              why: L('Bác sĩ nắm ngay bức tranh ca khám, lọc nhanh theo Trạng thái, Khoảng ngày, Khoa/Phòng, Bác sĩ dưới dạng filter tag, và định danh chuẩn bằng cặp PID + mã lượt khám.', 'Doctors see the shift at a glance, filter quickly by Status, Date range, Department and Doctor via removable filter tags, and identify patients accurately by PID + visit code.'),
              edge: [
                L('Thêm bệnh nhân ngay tại trang qua modal nhập PID: đầy đủ trạng thái mặc định, đang điền, đã tìm thấy hồ sơ và lỗi "PID không chính xác"', 'Add patient modal by PID: covers default, typing, matched preview and "Invalid PID" error states'),
                L('Đăng nhập phân nhánh theo quyền: tài khoản có 1 khu vực làm việc đi thẳng, tài khoản nhiều khu vực có bước chọn cơ sở/khoa', 'Role-based workspace login: single-location accounts go straight in, multi-location accounts pick facility/department first'),
                L('Phân biệt nhanh bệnh nhân VIP (biểu tượng kim cương) và 8 nhãn trạng thái màu riêng biệt', 'Quick visual markers for VIP patients (diamond icon) and 8 colour-coded visit statuses'),
                L('Chọn khoảng ngày trực tiếp bằng lịch thả xuống và xóa nhanh từng thẻ lọc đang áp dụng', 'Inline date-range picker and one-click removal of active filter tags')
              ],
              media: { web: [{ src: L('emr-wf-patients-vi', 'emr-wf-patients'), cap: L('Sơ đồ wireframe kiến trúc Danh sách bệnh nhân (ẩn giao diện thật theo NDA)', 'Architectural wireframe of the Patient List flow (real UI redacted under NDA)'), pins: [[25.3, 22.2, 1], [90.1, 42.1, 2], [25, 47.1, 3], [56.7, 75, 4]] }] },
              notes: [
                [1, L('Biểu đồ donut tổng quan 8 trạng thái ca khám đặt cạnh khung Quy tắc chung.', '8-status shift overview donut paired with the General Rules panel.')],
                [2, L('Chuyển nhanh giữa Dạng Thẻ và Dạng Bảng, kèm sidebar thu gọn trên khung 1440px.', 'Instant Card/Table view switcher paired with a collapsible sidebar on 1440px.')],
                [3, L('Thẻ lọc đang áp dụng (Filter Tag Group) cho phép xóa nhanh từng điều kiện.', 'Active filter tags (Filter Tag Group) let doctors clear criteria in one click.')],
                [4, L('Modal Thêm bệnh nhân bằng PID kèm đủ trạng thái lỗi và xem trước lịch sử khám.', 'Add-patient modal by PID covering validation errors and matched visit previews.')]
              ] },
            { id: 'orders', n: 2, title: L('Chỉ định dịch vụ: giữ ngữ cảnh sinh hiệu và định tuyến luồng chuyên sâu', 'Service orders: keep vital-sign context visible and route specialised requisitions'),
              problem: L('Chỉ định dịch vụ gắn liền với tình trạng lâm sàng của từng bệnh nhân và nhiều nhóm xét nghiệm đặc thù. Một nhầm lẫn nhỏ về dị ứng hay thiếu phiếu chuyên môn đều gây rủi ro và chậm trễ.', 'Service orders tie directly to a patient’s clinical state and specialised lab rules. Missing an allergy alert or a required pathology form causes clinical risk and delays.'),
              tradeoffs: [
                L('Ghim Banner thông tin bệnh nhân (có thể thu gọn) ở đầu trang với 3 nhãn cảnh báo lâm sàng nổi bật (Dị ứng, Ca bệnh ngoại trú phức tạp, Nguy cơ ngã) và dải sinh hiệu đầy đủ (chiều cao, cân nặng, huyết áp kèm tooltip ngưỡng chuẩn 90–140 | 60–90, mạch, SpO2, nhịp thở, nhiệt độ), đổi lại chiều cao vùng chọn dịch vụ ngắn hơn khi banner mở.', 'Pinned a collapsible Patient Banner at the top with three prominent clinical alerts (Allergy, Complex outpatient, Fall risk) and a full vital-signs strip (height, weight, blood pressure with a 90–140 | 60–90 normal-range tooltip, pulse, SpO2, respiration, temperature), trading vertical room when expanded.'),
                L('Mở mặc định tab Thường dùng dạng lưới checkbox 3 cột (bên cạnh Tất cả, Gói chỉ định, Xét nghiệm, CĐHA, TDCN, Dịch vụ chung) và gắn nhãn màu GPB (Giải phẫu bệnh) / VS (Vi sinh) ngay trên từng dịch vụ để bác sĩ biết trước dịch vụ nào cần khai phiếu bổ sung.', 'Defaulted to a 3-column Frequently Used checkbox grid (alongside All, Order packages, Lab, Imaging, Functional diagnostics, General) with inline GPB (Pathology) and VS (Microbiology) badges so doctors know upfront which orders require extra forms.')
              ],
              why: L('Bác sĩ luôn thấy cảnh báo dị ứng và sinh hiệu ngay khi gõ Chẩn đoán/Lịch sử lâm sàng (bắt buộc, giới hạn 150 ký tự) và chọn nhanh dịch vụ quen thuộc mà không cần lục tìm nhiều cấp menu.', 'Doctors always see allergy alerts and vitals while entering the required Diagnosis/Clinical history (150-char limit) and picking routine orders without digging through nested menus.'),
              edge: [
                L('Khai phiếu chuyên biệt cho dịch vụ gắn nhãn GPB (Giải phẫu bệnh), VS (Vi sinh) và Radiology Procedure Plan', 'Dedicated requisition forms for GPB (Pathology), VS (Microbiology) and Radiology Procedure Plan'),
                L('Lưu nháp chỉ định khi cần hoàn thiện sau mà không mất danh sách đã chọn', 'Save draft orders to finish later without losing selected services'),
                L('Tạo gói cá nhân và sử dụng Danh sách gói được chia sẻ để tăng tốc các bộ chỉ định lặp lại', 'Create personal order sets and reuse Shared packages for recurring workflows'),
                L('Liên kết trực tiếp Lịch sử chỉ định, Trả kết quả CĐHA, Trả kết quả TDCN và trang lỗi 404', 'Direct sub-navigation to Order history, Imaging/Functional results and a 404 fallback page')
              ],
              media: { web: [{ src: L('emr-wf-orders-vi', 'emr-wf-orders'), cap: L('Sơ đồ wireframe kiến trúc Chỉ định dịch vụ & định tuyến phiếu chuyên môn (NDA-safe)', 'Architectural wireframe of Service Orders & conditional requisition routing (NDA-safe)'), pins: [[40.8, 20.1, 1], [48.6, 31.5, 2], [42.4, 70.6, 3], [73.5, 88.5, 4]] }] },
              notes: [
                [1, L('3 nhãn cảnh báo lâm sàng (Dị ứng, Ca bệnh phức tạp, Nguy cơ ngã) luôn nằm trên cùng.', 'Three clinical safety badges (Allergy, Complex outpatient, Fall risk) stay pinned on top.')],
                [2, L('Dải sinh hiệu đầy đủ kèm tooltip ngưỡng huyết áp chuẩn (90–140 | 60–90) ngay tại nơi đọc.', 'Full vitals strip with an inline normal blood-pressure range tooltip (90–140 | 60–90).')],
                [3, L('Lưới 3 cột tab Thường dùng gắn nhãn màu GPB / VS để báo trước dịch vụ cần khai phiếu riêng.', '3-column Frequently Used grid with colour-coded GPB / VS badges signalling extra forms.')],
                [4, L('Tách nhánh luồng khai phiếu chuyên sâu, Lưu nháp và Gói chỉ định cá nhân / chia sẻ.', 'Conditional routing to Pathology/Microbiology forms, Save Draft and Personal/Shared sets.')]
              ] },
            { id: 'profile', n: 3, title: L('Hồ sơ bệnh nhân (Profile): gom thông tin định danh, BHYT và phân nhóm OH', 'Patient profile: organise identity, insurance and OH tags without clutter'),
              problem: L('Hồ sơ hành chính và phân nhóm bệnh nhân theo chuẩn bệnh viện (OH) chứa rất nhiều trường dữ liệu (giấy tờ tùy thân, BHYT, liên hệ cá nhân/cơ quan, người nhà, tài chính), rất dễ biến thành một biểu mẫu dài khó đọc.', 'Hospital administrative records and OH patient classifications carry dozens of fields (IDs, insurance, personal/work contacts, relatives, financial info) that easily turn into an unreadable wall of inputs.'),
              tradeoffs: [
                L('Tái sử dụng đúng Banner bệnh nhân & sinh hiệu của màn Chỉ định dịch vụ, đồng thời tách nội dung thành 3 tab (Thông tin bệnh nhân, Thông tin người nhà, Financial) với các khối Identification, Contact và Personal Details rõ ràng.', 'Reused the exact Patient & Vitals Banner from Service Orders and split details into 3 tabs (Patient info, Relatives, Financial) with clear Identification, Contact and Personal sections.'),
                L('Giữ giao diện gọn bằng cách ẩn chi tiết phụ (số CMT, ngày cấp/nơi cấp, SĐT/email/địa chỉ cá nhân và cơ quan) trong popover khi di chuột, và cho phép chỉnh sửa Bảo hiểm y tế trực tiếp tại chỗ (inline edit kèm nút Lưu/Hủy) thay vì mở trang sửa riêng.', 'Kept the screen airy by tucking secondary details (ID issue date/place, personal vs. work phone/email/address) into hover popovers, and enabled inline editing (Save/Cancel) for health insurance instead of a separate edit page.')
              ],
              why: L('Nhân viên y tế tra cứu nhanh thông tin cần thiết và cập nhật BHYT ngay trên một màn hình mà không bị ngợp bởi hàng chục trường phụ.', 'Clinical staff scan key identity details and update insurance on a single screen without wading through dozens of secondary fields.'),
              edge: [
                L('Chỉnh sửa BHYT trực tiếp tại chỗ với ngày hết hạn và trạng thái Lưu / Hủy rõ ràng', 'Inline health-insurance editing with expiry date picker and clear Save / Cancel actions'),
                L('Hiển thị nhiều thẻ phân nhóm theo OH (CareManager, Đái tháo đường ngoại trú, Hội viên tim mạch, NNN - foreign patient)', 'Multi-tag OH patient classification (CareManager, Outpatient diabetes, Cardiology member, NNN - foreign patient)'),
                L('Popover phân tách thông tin cá nhân và cơ quan cho SĐT, email và địa chỉ mà không làm vỡ lưới 3 cột', 'Hover popovers separating personal and work phone, email and address without breaking the 3-column grid'),
                L('Tách riêng tab Thông tin người nhà và Financial để dễ phân quyền hiển thị', 'Dedicated Relatives and Financial tabs to support role-based visibility')
              ],
              media: { web: [{ src: L('emr-wf-profile-vi', 'emr-wf-profile'), cap: L('Sơ đồ wireframe kiến trúc Hồ sơ bệnh nhân, sửa BHYT tại chỗ & popover (NDA-safe)', 'Architectural wireframe of Patient Profile, inline insurance edit & hover popovers (NDA-safe)'), pins: [[40, 20, 1], [65.8, 49.2, 2], [47.5, 58.6, 3], [35, 77.2, 4]] }] },
              notes: [
                [1, L('Tái sử dụng cùng component Banner bệnh nhân & sinh hiệu xuyên suốt các phân hệ.', 'Reuses the same Patient & Vitals Banner component consistently across modules.')],
                [2, L('Chỉnh sửa Bảo hiểm y tế trực tiếp tại chỗ (Lưu / Hủy) không cần mở trang sửa riêng.', 'Inline health-insurance editing (Save / Cancel) without navigating away.')],
                [3, L('Dải thẻ phân nhóm theo OH giúp nhận diện nhanh các nhóm bệnh nhân đặc thù.', 'OH classification tag strip surfaces key patient care cohorts at a glance.')],
                [4, L('Popover khi di chuột tách thông tin cá nhân và cơ quan, giữ lưới 3 cột gọn mắt.', 'Hover popovers separate personal and work contact details, keeping the 3-column grid clean.')]
              ] }
          ] },
        { id: 'system', label: L('Hệ thống, bàn giao và kiểm soát chất lượng', 'System, handoff and quality control'),
          h: L('Design System quy mô lớn giúp mọi màn hình nhất quán và rút ngắn thời gian bàn giao', 'A large-scale Design System keeps every screen consistent and shortens handoff'),
          cards: [
            [L('Style Guide & Tokens', 'Style Guide & Tokens'), L('Bảng màu nhận diện Vinmec, typography, elevation (Tooltip, Section, Dropdown, Dialog) và layout grid 1440px định nghĩa tập trung.', 'Vinmec brand palette, typography, elevation styles (Tooltip, Section, Dropdown, Dialog) and 1440px layout grid defined centrally.')],
            [L('Thư viện Component', 'Component Library'), L('Patient Banner, Filter Tag Group, Inputs, Cards, Dialog, Popover, System Icons và Illustration dùng lại xuyên suốt.', 'Patient Banner, Filter Tag Group, Inputs, Cards, Dialog, Popovers, System Icons and Illustrations reused across modules.')],
            [L('Phối hợp với BA và Marketing', 'Working with the BA and Marketing'), L('Yêu cầu nghiệp vụ y tế từ BA, brand guideline từ Marketing, cả hai quy về một hệ thống thống nhất.', 'Clinical requirements from the BA and brand guidelines from Marketing resolved into one unified system.')],
            [L('UI QA sau bàn giao', 'UI QA after handoff'), L('Cùng tester kiểm tra từng luồng thao tác, trạng thái lỗi và giao diện trước khi vận hành nội bộ.', 'Verified flows, error states and UI details with testers before internal rollout.')]
          ],
          stats: [['1440×900', L('px, khung thiết kế chuẩn của hệ thống EMR', 'px, standard design frame of the EMR system')]] },
        { id: 'impact', label: L('Tác động', 'Impact'),
          h: L('Luồng quản lý bệnh án cốt lõi đã chuyển hoàn toàn sang hệ thống điện tử', 'The core medical-record flow moved fully to the electronic system'),
          stats: [['100%', L('luồng cốt lõi được số hóa', 'of the core flow digitised')]] }
      ]
    },

    /* ----------------------------------------------------------- Medlatec */
    'medlatec-web': {
      v: 2,
      focus: L('Đặt lịch khám', 'Booking a visit'),
      value: L('Website Medlatec giúp khách hàng tìm đúng dịch vụ và đặt lịch khám trong vài bước, trên mọi kích thước màn hình.', 'The Medlatec website helps customers find the right service and book a visit in a few steps, on any screen size.'),
      summary: L('Tôi thiết kế website cho hệ thống y tế Medlatec trên PC và Mobile: trang chủ, đặt lịch khám, tra cứu kết quả, dịch vụ y tế, đội ngũ chuyên gia, tin tức và hướng dẫn khách hàng.', 'I designed the website of the Medlatec healthcare system for PC and Mobile: home page, appointment booking, result lookup, medical services, expert team, news and customer guides.'),
      meta: [L('UX/UI Designer', 'UX/UI Designer'), L('Dev, Tester', 'Dev, Testers'), '2022', L('Web PC (1280-1920px) và Mobile', 'Web PC (1280-1920px) and Mobile')],
      highlights: [
        L('Ba luồng cốt lõi được tái cấu trúc: Tra cứu kết quả, Đặt lịch lấy mẫu tận nơi, Trang cá nhân.', 'Three core flows restructured: Result lookup, Home sample-collection booking, Personal page.'),
        L('Nghiên cứu trước khi thiết kế: phỏng vấn, Persona, Empathy Map, khảo sát UI, Usability Testing.', 'Research before design: interviews, Personas, Empathy Maps, UI survey and usability testing.'),
        L('Hiển thị nhất quán từ 1280px đến 1920px và vượt kiểm thử UI ở giai đoạn ghép code.', 'Consistent from 1280px to 1920px and passed UI testing at code integration.')
      ],
      keys: [['1280-1920', L('px, hiển thị nhất quán', 'px, consistent display')], ['UI QA', L('đạt ở giai đoạn ghép code', 'passed at code integration')]],
      sections: [
        { id: 'problem', label: L('Bài toán và ràng buộc', 'Problem and constraints'),
          h: L('Một hệ thống y tế phục vụ nhiều nhóm khách hàng, và mỗi nhóm cần đến đúng dịch vụ mà không phải tìm', 'A healthcare system serves many customer groups, and each needs to reach the right service without searching'),
          split: [
            [L('Nỗi đau người dùng', 'User pain'), [L('Nhiều dịch vụ, khó biết bắt đầu từ đâu.', 'Many services, hard to know where to start.'), L('Đặt lịch và tra cứu kết quả cần nhiều bước.', 'Booking and result lookup take many steps.'), L('Trang phải dùng được trên laptop, màn hình lớn và điện thoại.', 'The site has to work on laptops, large screens and phones.')]],
            [L('Mục tiêu kinh doanh', 'Business goals'), [L('Tăng lượt đặt lịch khám trực tuyến.', 'Grow online appointment bookings.'), L('Giảm cuộc gọi hỏi thông tin cho tổng đài.', 'Reduce information calls to the call centre.'), L('Một website nhất quán cho cả tập đoàn.', 'One consistent website for the whole group.')]]
          ],
          cards: [
            [L('Nhiều kích thước màn hình', 'Many screen sizes'), L('Từ 1280px đến 1920px trên PC, cộng Mobile.', 'From 1280px to 1920px on PC, plus Mobile.')],
            [L('Dữ liệu y tế cá nhân', 'Personal health data'), L('Trang cá nhân và kết quả khám cần rõ ràng và đáng tin cậy.', 'The personal page and test results must be clear and trustworthy.')],
            [L('Thương hiệu có sẵn', 'An existing brand'), L('Thiết kế phải giữ nhận diện xanh và vàng của Medlatec.', 'Design must keep Medlatec’s blue and yellow identity.')],
            [L('Phối hợp với dev', 'Working with dev'), L('Giao diện phải qua kiểm thử chất lượng khi ghép code.', 'The interface has to pass quality testing at code integration.')]
          ] },
        { id: 'insights', label: L('Phát hiện chính', 'Key insights'),
          h: L('Nghiên cứu dẫn đến ba quyết định cho luồng cốt lõi', 'Research led to three decisions for the core flows'),
          insights: [
            [L('Khách hàng đến để làm một việc cụ thể: đặt lịch, tra cứu kết quả hoặc xem dịch vụ.', 'Customers come to do one specific thing: book, look up results or browse services.'), L('Menu dịch vụ và các lối tắt đặt lịch, tra cứu nằm ngay trên đầu trang chủ.', 'The services menu and booking/lookup shortcuts sit at the very top of the home page.')],
            [L('Biểu mẫu dài làm người dùng bỏ dở.', 'Long forms make users drop off.'), L('Đặt lịch chia nhóm trường rõ, đánh dấu bắt buộc và có đường dẫn tư vấn trực tiếp.', 'Booking groups fields clearly, marks required ones and offers a direct-consultation link.')],
            [L('Thông tin cá nhân y tế cần một nơi tập trung.', 'Personal health information needs one place.'), L('Trang cá nhân gom hồ sơ PID/SID, lịch sử khám và chỉ số BMI.', 'A personal page gathers the PID/SID profile, visit history and BMI tracking.')]
          ] },
        { id: 'decisions', label: L('Quyết định thiết kế', 'Key decisions'),
          h: L('Hai luồng chính, mỗi luồng có đánh đổi và lý do chọn', 'Two main flows, each with trade-offs and rationale'),
          flows: [
            { id: 'booking', n: 1, title: L('Đặt lịch khám: một biểu mẫu dài nhưng không gây nản', 'Booking a visit: a long form that does not discourage'),
              problem: L('Đặt lịch cần nhiều thông tin: người khám, liên hệ, cơ sở, chuyên khoa, bác sĩ. Nếu không có trật tự, người dùng bỏ dở giữa chừng.', 'Booking needs a lot of information: patient, contact, facility, specialty, doctor. Without order, users abandon halfway.'),
              tradeoffs: [L('Hai cột cho các trường ngắn để biểu mẫu thấp hơn, đổi lại phải căn chỉnh nhãn và lỗi thật gọn.', 'Two columns for short fields keep the form shorter, in exchange for tight label and error alignment.'), L('Ảnh bên phải tạo cảm giác tin cậy, đổi lại chiếm một cột ở màn hình nhỏ nên trên Mobile bị lược bỏ.', 'The image on the right builds trust but takes a column on small screens, so it is dropped on Mobile.')],
              why: L('Người dùng thấy rõ họ còn bao nhiêu việc phải làm, và luôn có lối thoát sang tư vấn trực tiếp.', 'Users see how much is left to do, and always have a way out to direct consultation.'),
              edge: [L('Trường bắt buộc đánh dấu sao đỏ', 'Required fields marked with a red asterisk'), L('Nút Tiếp theo bị khóa đến khi đủ thông tin', 'The Next button stays disabled until the form is complete'), L('Chọn cơ sở trước, rồi chuyên khoa và bác sĩ', 'Pick the facility first, then specialty and doctor'), L('Lối tắt "Cần tư vấn trực tiếp?"', 'A "Need direct advice?" shortcut')],
              media: { web: [{ src: 'med-booking', cap: L('Đặt lịch thăm khám', 'Book a visit'), pins: [[25, 24, 1], [30.6, 37.7, 2], [30.6, 67, 3], [44, 95.4, 4]] }] },
              notes: [[1, L('Tiêu đề và một dòng giải thích lợi ích của việc đặt lịch.', 'A heading and one line explaining the benefit of booking.')], [2, L('Các trường ngắn xếp hai cột.', 'Short fields in two columns.')], [3, L('Cơ sở khám chọn trước, các lựa chọn sau phụ thuộc vào nó.', 'Facility is picked first and later options depend on it.')], [4, L('Hành động chính và lối tắt tư vấn trực tiếp nằm cùng một hàng.', 'The main action and the direct-consultation link share one row.')]] },
            { id: 'home', n: 2, title: L('Trang chủ và menu dịch vụ: dẫn khách hàng đến đúng nơi ngay từ cái nhìn đầu', 'Home page and services menu: lead customers to the right place at first glance'),
              problem: L('Hệ thống có phòng khám, bệnh viện, xét nghiệm tận nơi, khám doanh nghiệp, bảo hiểm. Khách mới không biết nên bắt đầu từ đâu.', 'The group has clinics, a hospital, at-home testing, corporate check-ups and insurance. A new visitor does not know where to start.'),
              tradeoffs: [L('Menu thả xuống liệt kê dịch vụ ngay trên thanh điều hướng, đổi lại thanh điều hướng có nhiều mục và cần rất gọn.', 'A dropdown lists services right in the navigation, in exchange for a crowded nav that needs to stay tidy.'), L('Banner lớn nói thương hiệu và dịch vụ chính, đổi lại đẩy nội dung tiện ích xuống dưới.', 'A large banner states the brand and the main service, pushing utilities lower.')],
              why: L('Khách hàng tới đúng dịch vụ chỉ trong hai bước, còn thương hiệu vẫn được thể hiện rõ.', 'Customers reach the right service in two steps while the brand stays visible.'),
              edge: [L('Hotline và liên hệ hỗ trợ luôn hiện ở đầu trang', 'Hotline and support contact always shown at the top'), L('Đăng ký và Đăng nhập tách khỏi điều hướng chính', 'Register and Sign in separated from the main nav'), L('Chuyển ngôn ngữ', 'Language switch')],
              media: { web: [{ src: 'med-hero', cap: L('Trang chủ và menu dịch vụ', 'Home page and services menu'), pins: [[34, 24, 1], [37.5, 46.6, 2], [18, 58.8, 3], [56, 4.7, 4]] }] },
              notes: [[1, L('Menu Dịch vụ y tế mở xuống bốn dịch vụ chính.', 'The Medical services menu opens to four main services.')], [2, L('Banner nói rõ giá trị của hệ thống y tế.', 'The banner states the value of the healthcare system.')], [3, L('Một CTA duy nhất, màu vàng nổi bật trên nền xanh.', 'A single CTA, yellow standing out on blue.')], [4, L('Hotline và hỗ trợ khách hàng luôn trong tầm mắt.', 'Hotline and customer support always in sight.')]] }
          ] },
        { id: 'system', label: L('Hệ thống, bàn giao và kiểm soát chất lượng', 'System, handoff and quality control'),
          h: L('Design System và kiểm thử UI giúp một website nhất quán từ 1280px đến 1920px', 'A Design System and UI testing keep one website consistent from 1280px to 1920px'),
          cards: [
            [L('Design Tokens', 'Design Tokens'), L('Màu, chữ, khoảng cách định nghĩa một lần.', 'Colour, type and spacing defined once.')],
            [L('Component', 'Components'), L('Button, Card, Field, Dialog, Toast… dùng lại giữa các trang.', 'Button, Card, Field, Dialog, Toast… reused across pages.')],
            [L('Responsive', 'Responsive'), L('Quy chuẩn hiển thị cho 1280px, 1440px, 1920px và Mobile.', 'Display rules for 1280px, 1440px, 1920px and Mobile.')],
            [L('Kiểm thử UI', 'UI testing'), L('Phối hợp dev để vượt qua kiểm thử chất lượng UI ở giai đoạn ghép code.', 'Worked with dev to pass UI quality testing at code integration.')]
          ],
          stats: [['1280-1920', L('px, hiển thị nhất quán trên PC', 'px, consistent display on PC')]] },
        { id: 'impact', label: L('Tác động', 'Impact'),
          h: L('Một website nhất quán trên mọi màn hình và đạt kiểm thử UI', 'A website consistent on every screen that passed UI testing'),
          stats: [['1280-1920', L('px, hiển thị nhất quán', 'px, consistent display')], ['UI QA', L('đạt ở giai đoạn ghép code', 'passed at code integration')]] }
      ]
    }
  };

  const pick = v => {
    if (Array.isArray(v)) return v.map(pick);
    if (v && typeof v === 'object') { if (v.__l) return v[lang]; const o = {}; for (const k in v) o[k] = pick(v[k]); return o; }
    return v;
  };
  window.CASES = pick(CASES);
})();
