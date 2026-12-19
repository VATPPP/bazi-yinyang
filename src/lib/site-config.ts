export interface SocialLink {
  key: "zalo" | "facebook" | "tiktok";
  label: string;
  href: string;
}

export type UpcomingFeatureSlug =
  | "tai-phu"
  | "hon-nhan"
  | "nghe-nghiep"
  | "benh-tat"
  | "tuoi-tho";

export interface ElementsMenuItem {
  key: "ngu-hanh" | UpcomingFeatureSlug;
  href: string;
  available: boolean;
  label: {
    vi: string;
    en: string;
  };
  teaser?: {
    vi: string;
    en: string;
  };
}

export const ELEMENTS_MENU_ITEMS: ElementsMenuItem[] = [
  {
    key: "ngu-hanh",
    href: "/ngu-hanh",
    available: true,
    label: { vi: "Ngũ hành hợp kị", en: "Five Elements" },
  },
  {
    key: "tai-phu",
    href: "/ngu-hanh/tai-phu",
    available: false,
    label: { vi: "Mức độ tài phú", en: "Wealth" },
    teaser: {
      vi: "Phân tích Tài Tinh, Thực Thương sinh Tài và những chu kỳ Đại Vận thuận lợi nhất để tích lũy và bứt phá tài chính.",
      en: "Analyze Wealth Stars, Resource-to-Wealth flow, and the Luck Cycles most favorable for financial growth.",
    },
  },
  {
    key: "hon-nhan",
    href: "/ngu-hanh/hon-nhan",
    available: false,
    label: { vi: "Hôn nhân", en: "Marriage" },
    teaser: {
      vi: "Đọc cung Phu Thê, Đào Hoa và mức độ hòa hợp Ngũ hành để thấu hiểu nhịp điệu tình cảm và cách giữ gìn bền vững.",
      en: "Explore the Spouse Palace, Peach Blossom stars, and Five Elements harmony for deeper relationship clarity.",
    },
  },
  {
    key: "nghe-nghiep",
    href: "/ngu-hanh/nghe-nghiep",
    available: false,
    label: { vi: "Nghề nghiệp", en: "Career" },
    teaser: {
      vi: "Gợi ý nhóm ngành hợp Dụng Thần, phong cách làm việc phù hợp (làm chủ hay chuyên môn sâu) và thời điểm chuyển bước.",
      en: "Discover industries aligned with your favorable elements, work style strengths, and pivotal career transitions.",
    },
  },
  {
    key: "benh-tat",
    href: "/ngu-hanh/benh-tat",
    available: false,
    label: { vi: "Bệnh tật", en: "Health" },
    teaser: {
      vi: "Nhận diện hành quá vượng hoặc quá suy tương ứng với tạng phủ theo Đông y để chủ động điều chỉnh lối sống và nghỉ ngơi.",
      en: "Spot excess or deficient elements mapped to traditional organ systems for proactive daily balance.",
    },
  },
  {
    key: "tuoi-tho",
    href: "/ngu-hanh/tuoi-tho",
    available: false,
    label: { vi: "Tuổi thọ", en: "Longevity" },
    teaser: {
      vi: "Góc nhìn tham khảo về nền tảng nguyên khí, các đại vận cần chú ý dưỡng sinh và giữ tâm bình an theo cổ thư Tử Bình.",
      en: "A grounded look at constitutional vitality and key decades to prioritize rest and well-being.",
    },
  },
];

export const UPCOMING_MENU_ITEMS = ELEMENTS_MENU_ITEMS.filter(
  (item) => !item.available,
);

export const UPCOMING_FEATURE_SLUGS: UpcomingFeatureSlug[] = [
  "tai-phu",
  "hon-nhan",
  "nghe-nghiep",
  "benh-tat",
  "tuoi-tho",
];

export const siteConfig = {
  brand: {
    vi: "Bát Tự Vương Giả",
    en: "Vuong Gia Bazi",
  },
  contact: {
    phone: "0708 763 253",
    phoneHref: "tel:0708763253",
    email: "vuongdat101@gmail.com",
    emailHref: "mailto:vuongdat101@gmail.com",
    zaloHref: "https://zalo.me/0708763253",
    messengerHref: "https://m.me/vuong.at.776685",
  },
  donate: {
    bankName: "MB Bank",
    bankFullName: "Ngân hàng TMCP Quân Đội",
    accountName: "VUONG AN TAN DAT",
    accountNumber: "0708763253",
    qrImage: "/images/donate-qr.png",
  },
  socials: [
    {
      key: "zalo",
      label: "Zalo",
      href: "https://zalo.me/0708763253",
    },
    {
      key: "facebook",
      label: "Facebook",
      href: "https://www.facebook.com/vuong.at.776685",
    },
    {
      key: "tiktok",
      label: "TikTok",
      href: "https://www.tiktok.com/@ltrnu15",
    },
  ] satisfies SocialLink[],
};
