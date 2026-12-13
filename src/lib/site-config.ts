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
  // Replace with your real Zalo, Facebook, and TikTok links
  socials: [
    {
      key: "zalo",
      label: "Zalo",
      href: "https://zalo.me/0900000000",
    },
    {
      key: "facebook",
      label: "Facebook",
      href: "https://facebook.com",
    },
    {
      key: "tiktok",
      label: "TikTok",
      href: "https://tiktok.com",
    },
  ] satisfies SocialLink[],
};
