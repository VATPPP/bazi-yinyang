export type Locale = "vi" | "en";

export const messages = {
  vi: {
    brand: "Bát Tự Âm Dương",
    nav: {
      chart: "Lập lá số",
      elements: "Ngũ hành hợp kị",
      forum: "Diễn đàn",
      about: "Giới thiệu",
      account: "Tài khoản",
    },
    controls: {
      openMenu: "Mở menu",
      closeMenu: "Đóng menu",
      toggleTheme: "Đổi nền sáng / tối",
      toggleLocale: "Chuyển sang tiếng Anh",
    },
    footer: {
      tagline: "Hiểu mệnh để an tâm, không để lo âu.",
      disclaimer: "Nội dung trên trang mang tính tham khảo và chiêm nghiệm.",
      menu: "Danh mục",
      contact: "Liên hệ",
    },
    socials: {
      zalo: "Nhắn qua Zalo",
      facebook: "Fanpage Bát Tự Âm Dương",
      tiktok: "@battuamduong",
      open: "Mở →",
    },
    home: {
      title: "Lập lá số Bát Tự và tra cứu Ngũ hành",
      subtitle: "Xem Tứ Trụ, Đại Vận và Ngũ hành chuẩn giờ Việt Nam (UTC+7).",
      primaryCta: "Xem Ngũ hành hợp kị",
      secondaryCta: "Liên hệ",
      previewTitle: "Bảng lá số (mẫu bố cục)",
      previewStatus: "Chức năng nhập ngày giờ sinh đang được hoàn thiện",
      previewFooter:
        "Hỗ trợ nhập Dương lịch / Âm lịch, tính Đại Vận · Lưu Niên và tải ảnh PNG.",
      pillars: [
        { label: "Trụ Năm", stem: "Giáp", branch: "Tý", element: "Mộc · Thủy" },
        { label: "Trụ Tháng", stem: "Bính", branch: "Dần", element: "Hỏa · Mộc" },
        { label: "Trụ Ngày", stem: "Mậu", branch: "Thìn", element: "Thổ · Thổ" },
        { label: "Trụ Giờ", stem: "Canh", branch: "Thân", element: "Kim · Kim" },
      ],
    },
    elements: {
      title: "Ngũ hành hợp kị",
      subtitle:
        "Tổng quan về Kim, Mộc, Thủy, Hỏa, Thổ để tham khảo khi chọn màu sắc, hướng và môi trường sống hàng ngày.",
      note: "Phần chọn hành chi tiết (màu hợp/kị, con số, hướng, tương khắc) đang được bổ sung.",
      items: [
        {
          name: "Hành Kim",
          color: "var(--el-kim)",
          note: "Rõ ràng, dứt khoát, kỷ luật.",
          match: "Sinh Thủy · Được Thổ sinh",
        },
        {
          name: "Hành Mộc",
          color: "var(--el-moc)",
          note: "Sinh trưởng, mềm dẻo, sáng tạo.",
          match: "Sinh Hỏa · Được Thủy sinh",
        },
        {
          name: "Hành Thủy",
          color: "var(--el-thuy)",
          note: "Linh hoạt, sâu sắc, thấu hiểu.",
          match: "Sinh Mộc · Được Kim sinh",
        },
        {
          name: "Hành Hỏa",
          color: "var(--el-hoa)",
          note: "Nhiệt huyết, cởi mở, lan toả.",
          match: "Sinh Thổ · Được Mộc sinh",
        },
        {
          name: "Hành Thổ",
          color: "var(--el-tho)",
          note: "Vững chãi, bao dung, thực tế.",
          match: "Sinh Kim · Được Hỏa sinh",
        },
      ],
    },
    forum: {
      title: "Diễn đàn hỏi đáp",
      subtitle:
        "Nơi đặt câu hỏi ngắn gọn về lá số, Ngũ hành và cùng trao đổi cởi mở, văn minh.",
      topics: ["Tất cả", "Hỏi lá số", "Ngũ hành", "Kiến thức chung"],
      emptyTitle: "Chưa có bài viết nào",
      emptyDesc:
        "Chức năng đăng câu hỏi và bình luận sẽ mở ngay khi kết nối xong tài khoản người dùng.",
    },
    about: {
      title: "Giới thiệu về Bát Tự Âm Dương",
      description:
        "Không gian lập lá số Bát Tự, tra cứu Ngũ hành hợp kị và trao đổi kiến thức phong thuỷ hiện đại, gần gũi và dễ hiểu.",
      p1: "Bát Tự và Ngũ hành là công cụ tham khảo để hiểu rõ nhịp điệu bản thân, không phải lời phán xét cứng nhắc. Mọi nội dung ở đây đều hướng tới sự bình tĩnh, dễ hiểu và gần gũi với đời sống hiện đại.",
      p2: "Nếu bạn cần trao đổi riêng về lá số hoặc góp ý cho web, có thể nhắn trực tiếp qua Zalo, Facebook hoặc TikTok bên dưới.",
      contactTitle: "Kênh liên hệ",
      configHintPrefix: "Cập nhật link thật trong",
    },
    account: {
      title: "Tài khoản",
      subtitle:
        "Đăng nhập để lưu các lá số đã lập và đặt câu hỏi trên diễn đàn.",
      note: "Tính năng đăng nhập bằng Google / Email và quản lý lá số đã lưu đang được kết nối với Supabase.",
      button: "Đăng nhập bằng Google (sắp mở)",
    },
  },
  en: {
    brand: "Yin Yang Bazi",
    nav: {
      chart: "Bazi Chart",
      elements: "Five Elements",
      forum: "Forum",
      about: "About",
      account: "Account",
    },
    controls: {
      openMenu: "Open menu",
      closeMenu: "Close menu",
      toggleTheme: "Toggle light / dark theme",
      toggleLocale: "Switch to Vietnamese",
    },
    footer: {
      tagline: "Understand your rhythm for clarity, not anxiety.",
      disclaimer: "Content is for reference and personal reflection.",
      menu: "Navigation",
      contact: "Contact",
    },
    socials: {
      zalo: "Message on Zalo",
      facebook: "Yin Yang Bazi Page",
      tiktok: "@battuamduong",
      open: "Open →",
    },
    home: {
      title: "Generate Bazi charts & Five Elements",
      subtitle:
        "Four Pillars, Luck Cycles, and Elements calculated in UTC+7.",
      primaryCta: "Explore Five Elements",
      secondaryCta: "Contact",
      previewTitle: "Chart layout (preview)",
      previewStatus: "Birth date input is currently in development",
      previewFooter:
        "Supports Solar / Lunar dates, Luck Cycles, Annual Pillars, and PNG export.",
      pillars: [
        { label: "Year Pillar", stem: "Jia", branch: "Zi", element: "Wood · Water" },
        { label: "Month Pillar", stem: "Bing", branch: "Yin", element: "Fire · Wood" },
        { label: "Day Pillar", stem: "Wu", branch: "Chen", element: "Earth · Earth" },
        { label: "Hour Pillar", stem: "Geng", branch: "Shen", element: "Metal · Metal" },
      ],
    },
    elements: {
      title: "Five Elements Guide",
      subtitle:
        "Overview of Metal, Wood, Water, Fire, and Earth for daily balance in colors, directions, and surroundings.",
      note: "Interactive filtering (favorable colors, numbers, directions, and clashes) is coming next.",
      items: [
        {
          name: "Metal (Kim)",
          color: "var(--el-kim)",
          note: "Clear, decisive, disciplined.",
          match: "Generates Water · Supported by Earth",
        },
        {
          name: "Wood (Mộc)",
          color: "var(--el-moc)",
          note: "Growing, adaptable, creative.",
          match: "Generates Fire · Supported by Water",
        },
        {
          name: "Water (Thủy)",
          color: "var(--el-thuy)",
          note: "Fluid, reflective, intuitive.",
          match: "Generates Wood · Supported by Metal",
        },
        {
          name: "Fire (Hỏa)",
          color: "var(--el-hoa)",
          note: "Warm, expressive, energizing.",
          match: "Generates Earth · Supported by Wood",
        },
        {
          name: "Earth (Thổ)",
          color: "var(--el-tho)",
          note: "Steady, grounded, practical.",
          match: "Generates Metal · Supported by Fire",
        },
      ],
    },
    forum: {
      title: "Q&A Forum",
      subtitle:
        "A calm space to ask questions about Bazi charts, Five Elements, and everyday feng shui.",
      topics: ["All", "Chart Help", "Five Elements", "Basics"],
      emptyTitle: "No posts yet",
      emptyDesc:
        "Posting and commenting will open once user authentication is connected.",
    },
    about: {
      title: "About Yin Yang Bazi",
      description:
        "A clean, modern space for Bazi chart generation, Five Elements lookup, and practical discussion.",
      p1: "Bazi and the Five Elements are tools for self-reflection, not rigid predictions. Everything here aims to stay calm, readable, and relevant to modern life.",
      p2: "For private chart inquiries or feedback, reach out via Zalo, Facebook, or TikTok below.",
      contactTitle: "Contact channels",
      configHintPrefix: "Update your links in",
    },
    account: {
      title: "Account",
      subtitle: "Sign in to save your charts and join forum discussions.",
      note: "Google / Email login and saved charts are being connected with Supabase.",
      button: "Sign in with Google (coming soon)",
    },
  },
} as const;
