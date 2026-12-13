export interface SocialLink {
  key: "zalo" | "facebook" | "tiktok";
  label: string;
  href: string;
}

export const siteConfig = {
  brand: {
    vi: "Bát Tự Âm Dương",
    en: "Yin Yang Bazi",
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
