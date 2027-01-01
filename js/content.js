/* ==========================================================================
   NỘI DUNG SITE / SITE CONTENT — mọi chữ nằm ở file này, hai ngôn ngữ cạnh nhau.
   L("tiếng Việt", "English") = một câu có hai bản. Số liệu lấy từ CV của bạn.
   Chỗ nào ghi [điền vào] / [fill in] là chưa có thông tin: không bịa, điền sau.
   ========================================================================== */
(function () {
  const L = (vi, en) => ({ __l: 1, vi, en });

  const DATA = {
    name: L("Trần Tùng Đức", "Tran Tung Duc"),
    firstName: L("Đức", "Duc"),
    fullName: L("Tùng Đức", "Tung Duc"),
    brand: "tungduc",                       // chữ khổng lồ ở chân trang
    email: "trantungduc2000@gmail.com",
    linkedin: "https://www.linkedin.com/in/tungduc/",
    // nút CTA trên thanh menu: mở file CV (PDF) theo ngôn ngữ đang chọn. Thay file trong assets/cv/ là xong.
    resume: { label: L("CV của tôi", "My Resume"), href: L("assets/cv/TranTungDuc-CV-VI.pdf", "assets/cv/TranTungDuc-CV-EN.pdf") },

    titles: [
      [L("Senior Product", "Senior Product"), L("Designer", "Designer")],
      [L("Thiết kế fintech,", "Fintech, healthcare"), L("y tế và AI", "and AI design")],
      [L("Thiết kế sản phẩm", "End-to-end"), L("end-to-end", "product design")],
      [L("Service Design", "Service design"), L("và UX Research", "and UX research")],
    ],

    // Hero: ba mục, rê chuột vào là mở (mục giữa mở sẵn), chữ do Tùng Đức tự viết, chia theo từng ý (bản tiếng Anh dịch theo); phần kỹ nằm ở About.
    intro: [
      { q: L("Xin chào, tôi là Tùng Đức", "Hello, I’m Tung Duc"), a: L("Tôi muốn gia nhập đội Product ở vị trí Senior Product Designer.", "I’m looking to join a Product team as a Senior Product Designer.") },
      { q: L("Thiết kế trải nghiệm liền mạch", "Design that feels seamless"), a: L("Tôi muốn dùng các kỹ năng đã tích luỹ được của mình để tạo trải nghiệm liền mạch cho người dùng cuối và đội vận hành.", "I want to use the skills I’ve built up to create seamless experiences for end users and operational teams.") },
      { q: L("Để lại tài sản thiết kế lâu dài", "Design assets that last"), a: L("Tôi hướng tới cải thiện các chỉ số cho sản phẩm và xây dựng tài sản thiết kế lâu dài cho công ty.", "I aim to improve product metrics and build long-term design assets for the company.") },
    ],

    logosLabel: L("Từng làm việc cùng", "Worked on products at"),
    // đối tác đã làm việc cùng: [tên, file trong assets/partners, độ rộng logo trong đĩa (%), 1 = có thêm bản "-d" cho nền tối (chữ đen đổi sang trắng)]
    logos: [["Finpath", "finpath.svg", 62, 1], ["ATX Trading", "atx.svg", 62, 1], ["VCBS", "vcbs.svg", 56, 1], ["Vinmec", "vinmec.svg", 42, 1], ["Capi Agency", "capi.svg", 64, 1], ["D-Invest", "dinvest.svg", 66, 1], ["IFIS", "ifis.svg", 50, 1], ["Nobi", "nobi.png", 56, 1], ["FWD", "fwd.svg", 62, 1], ["247Express", "x247.svg", 60, 0], ["Medlatec", "medlatec.svg", 64, 0], ["HBH Architects", "hbh.svg", 54, 1]],
    showcaseLine: L("Thiết kế sản phẩm số từ ý tưởng đến bàn giao dev, dựa trên dữ liệu hành vi, phản hồi người dùng và những con số đo được.", "Designing digital products from brief to dev handoff, grounded in behavioural data, user feedback and measurable results."),

    categories: [
      { id: "all", label: L("Tất cả", "All"), icon: "asterisk" },
      { id: "fintech", label: L("Fintech", "Fintech"), icon: "layout-dashboard" },
      { id: "ai", label: L("AI", "AI"), icon: "sparkles" },
      { id: "health", label: L("Y tế", "Healthcare"), icon: "activity" },
      { id: "ds", label: L("Design System", "Design System"), icon: "component" },
    ],

    projects: [
      {
        slug: "atx-trading", icon: "candlestick", cover: "atx-web-trade", video: "atx", shots: [["atx-web-trade", "web", L("Giao dịch Futures trên web — gom biểu đồ, sổ lệnh và đặt lệnh trong một khung nhìn", "Futures trading on web — chart, order book and order form in one workspace")], ["atx-web-home", "web", L("Trang chủ ATX — ưu tiên lối vào nhanh cho giao dịch, thị trường và nạp rút", "ATX home page — fast entry points to trading, markets and deposits")], ["atx-app-home", "app", L("Trang chủ app — tóm tắt tài sản và lối tắt tác vụ chính cho hơn 2 triệu người dùng", "App home — portfolio snapshot and primary actions for 2M+ users")], ["atx-app-market", "app", L("Thị trường và cộng đồng — kết nối biến động giá với thảo luận của nhà giao dịch", "Markets and community — pairing live market moves with trader discussions")], ["atx-app-futures", "app", L("Đặt lệnh Futures — rút gọn bước nhập khối lượng, đòn bẩy và TP/SL để hạn chế nhầm lẫn", "Futures order — streamlined size, leverage and TP/SL inputs to reduce mis-orders")], ["atx-app-chart", "app", L("Biểu đồ và vị thế Futures — theo dõi PnL trực tiếp ngay dưới biểu đồ giá", "Futures chart and positions — live PnL tracking directly beneath the price chart")], ["atx-app-rank", "app", L("Bảng xếp hạng — minh bạch hiệu suất để tăng gắn kết và động lực giao dịch", "Leaderboard — transparent trader performance to drive engagement")], ["atx-app-assets", "app", L("Quản lý tài sản — phân tách rõ số dư khả dụng, ký quỹ và lịch sử nạp rút", "Assets overview — clear split between available balance, margin and funding history")]], cats: ["fintech", "ds"], tags: ["#Fintech", "#Trading"],
        title: [L("ATX Trading. App và web giao dịch", "ATX Trading. A trading app and web"), L("cho hơn 2 triệu người dùng.", "for 2M+ users.")],
        short: "ATX Trading", sub: L("ATX Trading App & Web", "ATX Trading App & Web"), kind: L("Fintech / Trading", "Fintech / Trading"), year: "2024–26",
        prompt: L("Mua, bán và nạp rút trong vài bước.", "Buy, sell, deposit and withdraw in a few steps."),
        lead: L("Thiết kế UI/UX app và web ATX Trading (hơn 2 triệu người dùng): từ Journey Map và Service Blueprint đến Design System và bàn giao cho dev.", "Designed the UI/UX of the ATX Trading app and web (2M+ users): from Journey Maps and Service Blueprints to the Design System and dev handoff."),
        role: L("Product Designer", "Product Designer"),
        extra: L("Retention +35%, CSAT 4.8/5. Design System và microcopy giảm 30% thời gian dev; tổng hợp phản hồi người dùng cải thiện NPS 15%.", "Retention +35%, CSAT 4.8/5. The Design System and microcopy cut dev time by 30%; synthesising user feedback lifted NPS by 15%."),
        feats: [
          ["workflow", L("Journey Map và Service Blueprint.", "Journey Maps and Service Blueprints."), L("Lập hành trình người dùng và quy trình phía sau làm nền cho thiết kế app và web.", "Mapped the user journey and the process behind it as the base for the app and web design.")],
          ["shapes", L("Design System và microcopy.", "Design System and microcopy."), L("Một bộ component và cách viết chung, giảm 30% thời gian dev.", "One set of components and one voice for the copy, cutting dev time by 30%.")],
          ["activity", L("Dữ liệu hành vi cùng PM.", "Behavioural data with PM."), L("Phân tích dữ liệu hành vi cùng PM, giảm 20% thời gian xử lý SLA chăm sóc khách hàng.", "Analysed behavioural data with the PM, cutting customer-service SLA processing time by 20%.")],
          ["check", L("UAT bằng checklist.", "UAT with checklists."), L("Kiểm thử chấp nhận bằng checklist nhất quán, dễ dùng.", "User acceptance testing with consistent, usable checklists.")],
        ],
        bd: "linear-gradient(160deg,#5b47d6 0%,#32298a 36%,#17133a 70%,#0a0a12 100%)",
      },
      {
        slug: "finpath-ai", icon: "trending-up", cover: "fp-web-chart", video: "finpath", shots: [["fp-web-chart", "web", L("Biểu đồ và danh sách theo dõi — tối ưu mật độ dữ liệu để quét mã nhanh trên web", "Chart and watchlist — high-density layout tuned for fast ticker scanning on web")], ["fp-web-ai", "web", L("Finpath AI Insight cạnh biểu đồ — đọc tín hiệu AI và ra quyết định không cần chuyển tab", "Finpath AI Insight beside the chart — act on AI signals without leaving the chart")], ["fp-app-dark", "app", L("Tổng quan thị trường — gom nhóm chỉ số, dòng tiền và xu hướng trong một màn hình", "Market overview — indices, cash flow and market trend in one scannable view")], ["fp-app-long", "app", L("Chỉ số cơ bản cổ phiếu — trực quan hóa báo cáo tài chính để nhà đầu tư dễ so sánh", "Stock fundamentals — visualised financial metrics for quick side-by-side review")]], cats: ["ai", "fintech", "ds"], tags: ["#AI", "#Fintech", "#DesignSystem"],
        title: [L("Finpath AI. App và web đầu tư chứng khoán", "Finpath AI. A stock-investing app and web"), L("với AI và chuyên gia, ~200 nghìn người dùng.", "with AI and experts, ~200K users.")],
        short: "Finpath AI", sub: L("Finpath AI App & Web", "Finpath AI App & Web"), kind: L("Fintech / Stocks", "Fintech / Stocks"), year: "2024–26",
        prompt: L("Hỏi về thị trường bằng ngôn ngữ tự nhiên...", "Ask about the market in plain language..."),
        lead: L("Thiết kế app và web Finpath, nền tảng đầu tư chứng khoán có AI: Tình báo chứng khoán 247, tín hiệu AI Bot, Cộng đồng chuyên gia (Room VIP), cùng Design System và microcopy dùng chung cho app và web.", "Designed the Finpath app and web, an AI-powered stock-investing platform: 247 stock intelligence, AI Bot signals, an expert Community (VIP rooms), plus a Design System and microcopy shared by app and web."),
        role: L("Product Designer", "Product Designer"),
        extra: L("Tăng 36% adoption của tính năng mới nhờ Design System và microcopy. Ngoài ra thiết kế công cụ vận hành nội bộ cho Ops: giảm 25% thời gian onboarding nhân viên mới, giảm 30% tác vụ thủ công.", "Lifted new-feature adoption by 36% through the Design System and microcopy. Also designed an internal operations tool for Ops: new-employee onboarding time down 25% and manual tasks down 30%."),
        feats: [
          ["cpu", L("Tình báo chứng khoán bằng AI.", "AI stock intelligence."), L("Trải nghiệm AI quét mạng xã hội và tin tức, trả về insight và tín hiệu mua/bán dễ hành động.", "An AI experience that scans social media and news and returns insights and buy/sell signals that are easy to act on.")],
          ["message", L("Cộng đồng chuyên gia.", "Expert Community."), L("Room VIP, nhóm tín hiệu và hồ sơ chuyên gia với hiệu suất minh bạch, trên app và web.", "VIP rooms, signal groups and expert profiles with transparent performance, on app and web.")],
          ["shapes", L("Design System và microcopy.", "Design System and microcopy."), L("Cho app và web (~200 nghìn người dùng), tăng 36% adoption tính năng mới.", "For app and web (~200K users), lifting new-feature adoption by 36%.")],
          ["workflow", L("Công cụ vận hành nội bộ.", "Internal operations tool."), L("UX flow và Customer Journey xử lý khiếu nại cùng Ops: giảm 25% onboarding, giảm 30% tác vụ thủ công.", "UX flow and the complaint-handling Customer Journey with Ops: onboarding down 25%, manual tasks down 30%.")],
        ],
        bd: "linear-gradient(160deg,#2f6bff 0%,#1a3fa6 36%,#0c1a4c 70%,#07080f 100%)",
      },
      {
        slug: "vcbs-trading-web", icon: "landmark", cover: "vcbs-order", video: "vcbs", shots: [["vcbs-order", "web", L("Bảng giá nâng cao — tích hợp 3 bước giá và đặt lệnh trực tiếp giúp tăng 29% tỷ lệ khớp lệnh", "Advanced board — 3 price levels with inline ordering, lifting order success by 29%")], ["vcbs-basic", "web", L("Bảng giá chế độ cơ bản — phân cấp màu sắc và độ tương phản giúp quét giá nhanh hơn", "Basic price board — clearer colour hierarchy and contrast for faster scanning")], ["vcbs-heat", "web", L("Bản đồ nhiệt và hướng dẫn nhanh — giúp nhà đầu tư nắm dòng tiền toàn thị trường và làm quen công cụ", "Heat map and quick-tools tour — market-wide sector view with guided onboarding")]], cats: ["fintech"], tags: ["#Fintech", "#Web"],
        title: [L("VCBS Trading Web. Thiết kế lại", "VCBS Trading Web. Redesigning"), L("bảng giá và luồng đặt lệnh.", "the price board and order flow.")],
        short: "VCBS Trading Web", sub: L("Vietcombank Securities, web giao dịch", "Vietcombank Securities trading web"), kind: L("Stocks / Trading Web", "Stocks / Trading Web"), year: "2023–24",
        prompt: L("Đặt lệnh mua 100 cổ phiếu.", "Place a buy order for 100 shares."),
        lead: L("Designer chính của dự án redesign toàn bộ web giao dịch chứng khoán: Design System, layout và file thiết kế final, làm onsite.", "Primary designer for the full trading web redesign: Design System, layouts and final design files, working onsite."),
        role: L("UX/UI Designer (onsite)", "UX/UI Designer (onsite)"),
        extra: L("Tăng 29% tỷ lệ giao dịch thành công và 42% lượt dùng bảng giá, giao dịch trên web.", "Successful-order rate +29%; price-board and trading usage on web +42%."),
        feats: [
          ["search", L("Bảng giá dễ quan sát.", "A price board that scans easily."), L("Thiết kế lại bảng giá để nhìn nhanh hơn.", "Redesigned the price board for faster scanning.")],
          ["workflow", L("Luồng đặt lệnh gọn hơn.", "A shorter order flow."), L("Tối ưu các bước đặt lệnh, tăng 29% tỷ lệ giao dịch thành công.", "Streamlined order placement, lifting the successful-order rate by 29%.")],
          ["shapes", L("Design System.", "Design System."), L("Xây Design System cho toàn bộ web giao dịch.", "Built the Design System for the whole trading web.")],
          ["check", L("Làm việc onsite.", "Working onsite."), L("Bàn giao file thiết kế final cho dev ngay tại đội dự án.", "Handed final design files to dev from within the project team.")],
        ],
        bd: "linear-gradient(160deg,#25a862 0%,#12663a 36%,#0a2c1b 70%,#070a08 100%)",
      },
      {
        slug: "emr-vinmec", icon: "clipboard-plus", locked: true, wf: true, cats: ["health"], tags: ["#Healthcare", "#Dashboard"],
        title: [L("EMR Vinmec. Bệnh án điện tử,", "EMR Vinmec. An electronic medical record,"), L("từ tìm người bệnh đến trả kết quả.", "from finding a patient to returning results.")],
        short: "EMR Vinmec", sub: L("Hệ thống Bệnh án điện tử", "Electronic Medical Record system"), kind: L("Healthcare / Internal system", "Healthcare / Internal system"), year: "2023",
        note: L("Thiết kế UI chính được bảo mật", "Main UI design is confidential"),
        prompt: L("Chỉ định xét nghiệm cho bệnh nhân.", "Order lab tests for a patient."),
        lead: L("Designer duy nhất của hệ thống Bệnh án điện tử cho bác sĩ và điều dưỡng: chuyển yêu cầu từ BA thành thiết kế, bàn giao dev và phối hợp tester kiểm tra lỗi.", "Sole designer of the EMR system for doctors and nurses: turned BA requirements into designs, handed off to dev and worked with testers to verify bugs."),
        role: L("UX/UI Designer (onsite)", "UX/UI Designer (onsite)"),
        extra: L("Thiết kế các luồng bệnh án cốt lõi để bác sĩ và điều dưỡng Vinmec làm việc trên cùng một hệ thống.", "Designed the core medical-record flows so Vinmec doctors and nurses can work in one shared system."),
        feats: [
          ["layers", L("4 phân hệ cốt lõi.", "4 core modules."), L("Đăng nhập, danh sách bệnh nhân, chỉ định dịch vụ (kèm trả kết quả thăm dò chức năng) và hồ sơ bệnh nhân.", "Sign-in, patient list, service orders (with functional test results) and patient profile.")],
          ["user", L("Toàn trình UX/UI.", "End-to-end ownership."), L("Designer duy nhất, làm cùng BA từ phân tích nghiệp vụ, theo nhận diện gốc của Vinmec, đến thiết kế mọi màn hình chính và luồng ngoại lệ.", "Sole designer, working with the BA from business analysis, on Vinmec's original brand, to every main screen and exception flow.")],
          ["shapes", L("Design System dùng chung.", "A shared Design System."), L("Design Tokens, Inputs, Cards, Dialog, Toast… thống nhất trải nghiệm, dev dùng lại được giữa các phân hệ.", "Design Tokens, Inputs, Cards, Dialog, Toast… for a consistent experience that developers can reuse across modules.")],
          ["check", L("UI QA sau bàn giao.", "UI QA after handoff."), L("Thiết lập quy trình kiểm thử giao diện để kiểm soát luồng thao tác và giao diện trước khi vận hành nội bộ.", "Set up a UI QA process to verify flows and interface before internal rollout.")],
        ],
        bd: "linear-gradient(160deg,#6f7683 0%,#3b404c 36%,#1c1f26 70%,#0a0b0d 100%)",
      },
      {
        slug: "medlatec-web", icon: "stethoscope", cats: ["health"], tags: ["#Healthcare", "#Web"], cover: "med-hero", video: "medlatec", clipBg: true,
        shots: [["med-hero", "web", L("Trang chủ và menu dịch vụ: bốn dịch vụ mở ngay trên thanh điều hướng", "Home page and services menu: four services open right from the navigation")], ["med-booking", "web", L("Đặt lịch thăm khám: chọn khu vực, cơ sở rồi đến chuyên khoa và bác sĩ", "Booking a visit: area and facility first, then specialty and doctor")], ["med-home", "web", L("Toàn bộ trang chủ: lưới hiển thị và Design System đồng bộ từ 1280px đến 1920px", "Full home page: one grid and Design System from 1280px to 1920px")]],
        title: [L("Medlatec. Web hệ thống y tế,", "Medlatec. A healthcare system website,"), L("từ đặt lịch đến tra cứu.", "from booking to lookup.")],
        short: "Medlatec", sub: L("Medlatec, website hệ thống y tế", "Medlatec healthcare system website"), kind: L("Healthcare / Web", "Healthcare / Web"), year: "2022",
        prompt: L("Đặt lịch khám trong vài bước.", "Book a visit in a few steps."),
        lead: L("Thiết kế website cho hệ thống y tế Medlatec: trang chủ, đặt lịch khám, tra cứu kết quả, dịch vụ y tế, đội ngũ chuyên gia, tin tức và hướng dẫn khách hàng.", "Designed the website for the Medlatec healthcare system: home page, appointment booking, result lookup, medical services, expert team, news and customer guides."),
        role: L("UX/UI Designer", "UX/UI Designer"),
        extra: L("Thiết kế lại toàn bộ website, Web và mobile responsive, vượt qua kiểm thử chất lượng UI ở giai đoạn ghép code.", "Redesigned the whole website, web and mobile responsive, and passed UI quality testing at the code-integration stage."),
        feats: [
          ["layers", L("Web và mobile responsive.", "Web and mobile responsive."), L("Thiết kế lại website Tập đoàn, web nhất quán từ 1280px đến 1920px, kèm mobile responsive cho điện thoại.", "Redesigned the group website, with web consistent from 1280px to 1920px and mobile responsive for phones.")],
          ["check", L("Tối ưu luồng dịch vụ cốt lõi.", "Core service flows."), L("Tái cấu trúc Tra cứu kết quả, Đặt lịch lấy mẫu tận nơi và Trang cá nhân (hồ sơ PID/SID, lịch sử khám, chỉ số BMI).", "Restructured result lookup, home sample-collection booking and the personal page (PID/SID profile, visit history, BMI tracking).")],
          ["search", L("Dựa trên nghiên cứu và kiểm thử.", "Research and testing."), L("Phỏng vấn người dùng và stakeholder, Persona, Empathy Map, khảo sát UI và Usability Testing trước khi bàn giao.", "User and stakeholder interviews, Persona, Empathy Map, UI survey and usability testing before handoff.")],
          ["shapes", L("Xây dựng Design System.", "Building the Design System."), L("Thư viện chuẩn: Design Tokens, Button, Card, Field, Dialog, Toast… giúp phối hợp nhanh với đội phát triển.", "A standard library: Design Tokens, Button, Card, Field, Dialog, Toast… for faster work with developers.")],
        ],
        bd: "linear-gradient(160deg,#2f95e6 0%,#186ba8 36%,#0c3558 70%,#07101a 100%)",
      },
    ],

    experiments: [
      { t: "Moonlight Vigil.", sub: L("Beethoven 3D chơi Sonata Ánh trăng", "Beethoven plays Moonlight Sonata in 3D"), year: "2026", d: L("Beethoven dựng 3D bằng Blender, ngồi giữa đêm tuyết chơi trọn Sonata Ánh trăng: bấm để phát, kéo để xoay quanh ông và cây đàn, hoặc dán link nhạc bạn thích.", "Beethoven, modelled in 3D with Blender, sits on a snowy night and plays the full Moonlight Sonata: tap to play, drag to turn him and the piano around, or paste a link to a song you love."), href: "moonlightvigil", video: "beethoven" },
      { t: L("Design System", "Design System"), sub: L("Component Library cho giao diện AI", "Component Library for AI interfaces"), year: "2026", d: L("Design System cho giao diện AI: hộp nhập có viền phát sáng chạy quanh, tin nhắn, kế hoạch, nền chuyển động, kèm giao diện sáng tối.", "A design system for AI interfaces: a prompt input with a glowing border that rides around it, messages, plans, animated backgrounds, in light and dark."), href: "designsystem", video: "comps" },
      { t: "Skypiea", sub: L("Giờ vàng, giờ xanh và điểm săn sao", "Golden hour, blue hour and stargazing"), year: "2026", d: L("Ứng dụng nhỏ cho người chụp phong cảnh và thiên văn: tính giờ vàng, giờ xanh, trăng và điểm săn sao theo nơi và ngày.", "A small app for landscape and astro photographers: golden hour, blue hour, the moon and a stargazing score for any place and date."), href: "skypiea", video: "sky" },
    ],

    about: {
      kick: L("Giới thiệu", "About me"),
      h: L("Trải nghiệm liền mạch, cho cả người dùng lẫn đội vận hành.", "Seamless experiences, for users and the teams behind them."),
      p: [
        L("Tôi là Trần Tùng Đức, Senior Product Designer tại Hà Nội với hơn 6 năm kinh nghiệm, gần nhất phụ trách ATX Trading tại Finpath AI. Tôi dùng Service Design, Journey Mapping và UX Research để tạo trải nghiệm liền mạch cho người dùng cuối và đội vận hành.",
          "I’m Tran Tung Duc, a Senior Product Designer in Hanoi with 6+ years of experience, most recently owning ATX Trading at Finpath AI. I use service design, journey mapping and UX research to create seamless experiences for end users and operational teams."),
        L("Tôi thiết kế từng tính năng để cải thiện chỉ số: CSAT 4.8/5, NPS +15%, retention +35%, adoption +36%, thời gian xử lý SLA giảm 20%. Tôi cũng xây Customer Journey Map, Service Blueprint và Design System dùng chung, làm tài sản thiết kế lâu dài cho công ty.",
          "I design each feature to move a metric: CSAT 4.8/5, NPS +15%, retention +35%, adoption +36% and 20% less SLA handling time. I also build Customer Journey Maps, Service Blueprints and a shared Design System as long-term design assets for the company."),
        L("Tôi muốn gia nhập một đội Product tại Hà Nội ở vị trí Senior Product Designer (onsite, hybrid hoặc remote). Lúc rảnh, tôi chụp ảnh phong cảnh, nghe nhạc không lời và chơi piano.",
          "I’m looking to join a Product team in Hanoi as a Senior Product Designer (on-site, hybrid or remote). In my free time, I photograph landscapes, listen to instrumental music and play the piano."),
      ],
    },

    journey: [
      [L("Product Designer", "Product Designer"), "Finpath AI (Finpath & ATX Trading)", L("Việt Nam", "Vietnam"), L("06/2024–10/2026", "Jun 2024–Oct 2026")],
      [L("UX/UI Designer (Onsite / Contract)", "UX/UI Designer (Onsite / Contract)"), "Vietcombank Securities", L("Việt Nam", "Vietnam"), L("12/2023–06/2024", "Dec 2023–Jun 2024")],
      [L("UX/UI Designer (Onsite / Contract)", "UX/UI Designer (Onsite / Contract)"), "Vinmec", L("Việt Nam", "Vietnam"), L("06/2023–12/2023", "Jun 2023–Dec 2023")],
      [L("UX/UI Designer, dẫn dắt 12 intern/fresher", "UX/UI Designer, mentoring 12 interns and freshers"), "Capi Agency", L("Việt Nam", "Vietnam"), L("06/2020–06/2023", "Jun 2020–Jun 2023")],
      [L("Thương mại điện tử", "E-Commerce"), L("Đại học Thương mại (từ xa)", "Thuong Mai University (remote)"), L("Việt Nam", "Vietnam"), L("2026–nay", "2026–now")],
      [L("Thương mại điện tử", "E-Commerce"), L("Cao đẳng FPT Polytechnic Hà Nội", "FPT Polytechnic College Hanoi"), L("Việt Nam", "Vietnam"), "2020–2023"],
    ],

    stackGroups: [
      [L("Thiết kế sản phẩm", "Product Design"), ["UX Flow", "IA", "Wireframe", "Prototype", "UI Kit / Design System", "Design Tokens", "State Matrices", "Microcopy", "Figma", "AI & Interaction Design", "Prompt Engineering UX", "Generative UI"]],
      [L("Nghiên cứu và chiến lược", "Research & Strategy"), ["Customer Journey", "Service Blueprint", "Insight Synthesis", "Design QA / UAT", "CSAT / NPS / SLA", "Usability Testing for AI Accuracy", "Product Strategy & Growth"]],
      [L("Công cụ", "Tools"), ["Figma", "Framer", "Pencil", "Spline", "Blender", "Adobe PS/AI", "HTML/CSS & Design Tokens", "Claude Code", "Figma MCP", "AI Motion", "Photography"]],
      [L("AI", "AI"), ["Claude", "Cursor", "Perplexity", "NotebookLM", "Prototype", "AI & Interaction Design", "AI Motion", "Usability Testing for AI Accuracy", "Prompt Engineering UX", "Generative UI"]],
      [L("Lãnh đạo và phối hợp", "Leadership & Collaboration"), ["Mentoring", "Design review", "PM", "Tech Lead", "BA", "Dev", "Data", "Ops", "Product Strategy & Growth"]],
    ],
    // lưới công cụ (tên, ký hiệu, màu khi rê chuột)
    tools: [["Figma", "Fi", "#f24e1e"], ["Framer", "Fr", "#0099ff"], ["Pencil", "Pe", "#ffd02f"], ["Spline", "Sp", "#ff5ea8"], ["Photoshop", "Ps", "#31a8ff"], ["Illustrator", "Ai", "#ff9a00"], ["Claude", "Cl", "#d97757"], ["Cursor", "Cu", "#ffffff"], ["Perplexity", "Px", "#20b8cd"], ["NotebookLM", "Nb", "#4285f4"], ["HTML/CSS", "Ht", "#e44d26"]],

    quote: { text: "Design is not just what it looks like and feels like. Design is how it works.", by: "Steve Jobs" },

    // URL of the chat Worker (chat-worker/). Leave empty to use the built-in keyword answers only.
    chatApi: "https://tungduc-chat.trantungduc2000.workers.dev",

    chat: {
      greeting: L("Chào bạn, mình là trợ lý của Đức. Bạn có thể hỏi về dự án và kinh nghiệm của anh ấy, hoặc hỏi nhanh bất cứ điều gì.", "Hi, I’m Duc’s assistant. Ask about his work and experience, or just ask me something quick."),
      chips: [L("Bạn làm gì?", "What do you do?"), L("Cho tôi xem dự án", "Show me your work"), L("Bạn dùng công cụ gì?", "Which tools do you use?"), L("Liên hệ thế nào?", "How can I reach you?")],
      alertTitle: L("Ngoài phạm vi", "Out of scope"),
      steps: [L("Đọc câu hỏi", "Reading the question"), L("Tìm trong nội dung site", "Searching this site"), L("Soạn câu trả lời", "Writing the answer")],
      working: L("Đang xử lý", "Working"), done: L("Đã xử lý trong", "Done in"), stop: L("Dừng", "Stop"), jump: L("Tin mới nhất", "Latest reply"),
      error: L("Không trả lời được lúc này. Bạn thử lại nhé.", "Couldn't answer right now. Please try again."), tooLong: L("Câu hỏi tối đa 500 ký tự.", "Questions are limited to 500 characters."),
    },
  };

  /* Chuỗi dùng trong JS (câu trả lời chat, tiêu đề Markdown...) */
  const STR = {
    vi: {
      work: "Dự án nổi bật: ", workTail: ". Hỏi tên dự án để biết thêm.", role: "Vai trò: ", contact: (e) => `Bạn có thể gửi email tới ${e}, nhắn qua LinkedIn, hoặc bấm nút CV của tôi ở đầu trang để mở CV.`,
      fallback: "Tôi chỉ trả lời dựa trên nội dung có trên site này. Bạn thử hỏi về dự án, công cụ, quá trình làm việc hoặc cách liên hệ nhé.", at: "tại",
      mm: { work: "CÁC DỰ ÁN", cases: "dự án", all: "Xem tất cả", exp: "THỬ NGHIỆM AI", expFoot: "Làm với sự hỗ trợ của AI", expMore: "Xem tại đây", soon: "Sắp có link" },
      h: { work: "Dự án", exp: "Thử nghiệm AI", about: "Giới thiệu", journey: "Hành trình", stack: "Công cụ", contact: "Liên hệ" },
      re: { work: /dự án|du an|project|làm gì|xem/, stack: /công cụ|cong cu|kỹ năng|stack|figma|dùng/, contact: /liên hệ|lien he|email|gọi|đặt lịch|thuê|contact/, journey: /hành trình|kinh nghiệm|quá trình|đi làm|capi|finpath|học/, who: /bạn là ai|giới thiệu|ai/ },
    },
    en: {
      work: "Selected work: ", workTail: ". Ask about any of them for details.", role: "Role: ", contact: (e) => `You can email ${e}, find me on LinkedIn, or open My Resume at the top of the page.`,
      fallback: "I can only answer from what is on this site. Try asking about the work, the tools, how I work or how to get in touch.", at: "at",
      mm: { work: "CASE STUDIES", cases: "case studies", all: "Browse all works", exp: "AI EXPERIMENTS", expFoot: "Built with AI assistance", expMore: "See them here", soon: "Link coming soon" },
      h: { work: "Work", exp: "AI Experiments", about: "About me", journey: "Journey", stack: "Tools", contact: "Contact" },
      re: { work: /work|project|case|portfolio|what do you do|show/, stack: /tool|skill|stack|figma|use/, contact: /contact|reach|email|call|book|hire|talk/, journey: /journey|career|experience|background|study|education|capi|finpath/, who: /who|about|you/ },
    },
  };

  /* chọn ngôn ngữ: đã lưu > tiếng Anh (mặc định) */
  let lang = "en";
  try { const s = localStorage.getItem("lang"); if (s === "en" || s === "vi") lang = s; } catch (e) { }
  const pick = v => {
    if (Array.isArray(v)) return v.map(pick);
    if (v && typeof v === "object") { if (v.__l) return pick(v[lang]); const o = {}; for (const k in v) o[k] = pick(v[k]); return o; }
    return v;
  };
  // tiêu đề và mô tả tiếng Anh nằm sẵn trong HTML (cho Google và ứng dụng chat); xem bản tiếng Việt thì lấy từ data-vi
  const head = () => document.querySelectorAll('title[data-vi], meta[data-vi]').forEach(e => { const t = e.tagName === 'TITLE'; if (e.dataset.en == null) e.dataset.en = t ? document.title : e.content; const v = e.dataset[lang]; t ? document.title = v : e.content = v; });
  window.LANG = lang;
  window.STR = { ...STR[lang] };
  window.SITE = pick(DATA);
  document.documentElement.lang = lang;
  head();

  /* ------------------------------------------------------------------ đổi ngôn ngữ ngay trên trang, không tải lại
     - Lang.html(ô, () => html): dựng ô từ nội dung ở trên. Lúc đổi, khuôn được dựng bằng cả hai thứ tiếng rồi chỉ sửa đúng những chữ khác nhau,
       nên video đang chạy, mục đang mở và hoạt ảnh đều giữ nguyên.
     - Lang.on(f): chữ ghi riêng từng chỗ thì viết lại trong f; f chạy ngay một lần nếu thêm true.
     - Lang.fit(f): việc phải đo kích thước (chỗ nút trượt, chiều cao khung ghim) thì để ở đây, chạy sau khi mọi chữ đã đổi.
     - Lang.use(dữ liệu): chọn tiếng cho tệp nội dung khác (js/cases.js).
     - Lang.set('vi' | 'en'): đổi. Chữ giao diện viết cứng trong HTML do js/i18n.js, labs/lab-i18n.js hoặc labs/ds-i18n.js đổi. */
  const tree = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content; };
  let fresh = [], later = 0; const boxes = new Map(), calls = [], fits = [], files = [[window.SITE, DATA]];
  // chép chữ của tiếng kia vào đúng đối tượng cũ, nên chỗ nào đang giữ SITE, CASES cũng thấy chữ mới
  const sync = (a, b) => { if (Array.isArray(b)) a.length = b.length; for (const k in a) if (!(k in b)) delete a[k]; for (const k in b) { const x = a[k], y = b[k]; x && y && typeof x === 'object' && typeof y === 'object' ? sync(x, y) : a[k] = y; } };
  const patch = (el, a, b) => {      // a, b: khuôn ở tiếng cũ và tiếng mới; el: phần đang hiện trên trang
    if (a.isEqualNode(b)) return;
    if (a.nodeType === 3) { el.data = b.data; return; }
    if (a.nodeType === 1) {
      if (a.hasAttribute('data-er')) { window.EMRReel && EMRReel.relang(el); return; }
      for (const { name } of [...a.attributes, ...b.attributes]) { const v = b.getAttribute(name); if (a.getAttribute(name) !== v) v === null ? el.removeAttribute(name) : el.setAttribute(name, v); }
    }
    const A = [...a.childNodes], B = [...b.childNodes], E = [...el.childNodes];
    if (A.length === B.length && A.every((n, i) => n.isEqualNode(B[i]))) return;
    if (A.length === B.length && E.length === A.length && A.every((n, i) => n.nodeName === B[i].nodeName && n.nodeName === E[i].nodeName)) return A.forEach((n, i) => patch(E[i], n, B[i]));
    el.replaceChildren(...document.importNode(b, true).childNodes); fresh.push(el);      // số từ khác nhau (chữ tách từng từ): thay cả cụm
  };
  const run = f => { try { f(lang); } catch (e) { setTimeout(() => { throw e; }); } };      // một chỗ lỗi thì các chỗ khác vẫn đổi
  // chữ hai thứ tiếng dài ngắn khác nhau: giữ đúng chỗ đang đọc ở yên trên màn hình
  const keep = f => {
    const h = document.documentElement, spots = [];
    if (scrollY > 4) for (const k of [.4, .3, .5, .2, .6]) {
      const all = document.elementsFromPoint(innerWidth / 2, innerHeight * k).map(n => { for (let p = n; p && p !== document.body && p !== h; p = p.parentElement) { const s = getComputedStyle(p).position; if (s === 'fixed') return null; if (s === 'sticky') n = p.parentElement; } return n; }).filter(n => n && n !== document.body && n !== h);
      const n = all.find(n => n.offsetHeight < innerHeight) || all[0]; for (let p = n; p && p !== document.body; p = p.parentElement) spots.push([p, p.getBoundingClientRect().top]); if (n && n.offsetHeight < innerHeight) break;
    }
    h.style.overflowAnchor = 'none'; f();
    const s = spots.find(([n]) => n.isConnected), d = s ? s[0].getBoundingClientRect().top - s[1] : 0; if (Math.abs(d) > .5) scrollTo({ top: scrollY + d, behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(() => { h.style.overflowAnchor = ''; }));
  };
  window.Lang = {
    html(el, f) { el.innerHTML = f(); boxes.set(el, f); },
    box(el, f) { boxes.set(el, f); },      // ô đã dựng rồi, chỉ ghi nhớ khuôn
    on(f, now) { calls.push(f); if (now) f(lang); },
    fit(f) { fits.push(f); },
    // thẻ <html lang> đổi là trình duyệt tính lại chữ của cả trang, chiếm gần hết thời gian đổi trên điện thoại; mắt không thấy gì nên để lúc máy rảnh ngay sau đó
    mark() { clearTimeout(later); later = setTimeout(() => { const f = () => { if (document.documentElement.lang !== lang) document.documentElement.lang = lang; }; window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1200 }) : f(); }, 250); },
    use(data) { const o = pick(data); files.push([o, data]); return o; },
    set(l) {
      if (l === lang || (l !== 'en' && l !== 'vi')) return;
      const words = window.LabI18n || window.UiI18n;
      keep(() => {
        const old = [...boxes].map(([el, f]) => [el, f, tree(f())]);
        if (l === 'vi' && words) words.set(l);      // trả chữ gốc tiếng Việt trước, rồi mới thay chữ nội dung
        lang = window.LANG = l; try { localStorage.setItem('lang', l); } catch (e) { }
        files.forEach(([o, data]) => sync(o, pick(data))); Object.assign(window.STR, STR[l]); head();
        old.forEach(([el, f, a]) => patch(el, a, tree(f())));
        if (l === 'en' && words) words.set(l);
        calls.forEach(run);
        // cụm chữ vừa thay thì hiện luôn, không chạy lại hiệu ứng xuất hiện
        if (fresh.length && document.getAnimations) document.getAnimations().forEach(x => { const t = x.effect && x.effect.target; if (t && fresh.some(n => n !== t && n.contains(t)) && x.effect.getComputedTiming().endTime !== Infinity) x.finish(); }); fresh = [];
        fits.forEach(run);
      });
      Lang.mark();
    },
  };
  // quay lại trang bằng nút Back mà trước đó đã đổi ngôn ngữ ở trang khác
  addEventListener('pageshow', e => { if (e.persisted) try { Lang.set(localStorage.getItem('lang') || 'en'); } catch (x) { } });
})();
