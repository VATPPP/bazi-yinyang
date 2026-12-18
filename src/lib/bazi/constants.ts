import type { ElementKey } from "@/lib/elements-data";

export type Polarity = "yang" | "yin";
export type PillarPosition = "year" | "month" | "day" | "hour";
export type QiTier = "main" | "middle" | "residual";

export interface BilingualText {
  vi: string;
  en: string;
}

export interface StemMeta {
  index: number;
  han: string;
  name: BilingualText;
  polarity: Polarity;
  element: ElementKey;
}

export interface HiddenStemEntry {
  stemIndex: number;
  tier: QiTier;
  weight: number;
}

export interface BranchMeta {
  index: number;
  han: string;
  name: BilingualText;
  zodiac: BilingualText;
  polarity: Polarity;
  element: ElementKey;
  timeRange: string;
  midHour: number;
  hiddenStems: HiddenStemEntry[];
}

export type TenGodId =
  | "bi_jian"
  | "jie_cai"
  | "shi_shen"
  | "shang_guan"
  | "pian_cai"
  | "zheng_cai"
  | "qi_sha"
  | "zheng_guan"
  | "pian_yin"
  | "zheng_yin";

export interface TenGodMeta {
  id: TenGodId;
  name: BilingualText;
  short: BilingualText;
  summary: BilingualText;
}

export interface NaYinMeta {
  index: number;
  name: BilingualText;
  element: ElementKey;
}

export interface LifeStageMeta {
  index: number;
  name: BilingualText;
}

export interface JieTermMeta {
  longitude: number;
  branchIndex: number;
  name: BilingualText;
}

export type ShenShaCategory = "auspicious" | "neutral" | "caution";

export interface ShenShaMeta {
  id: string;
  name: BilingualText;
  category: ShenShaCategory;
  rule: BilingualText;
  meaning: BilingualText;
}

export const ELEMENT_ORDER: ElementKey[] = [
  "wood",
  "fire",
  "earth",
  "metal",
  "water",
];

export const STEMS: readonly StemMeta[] = [
  { index: 0, han: "甲", name: { vi: "Giáp", en: "Jia" }, polarity: "yang", element: "wood" },
  { index: 1, han: "乙", name: { vi: "Ất", en: "Yi" }, polarity: "yin", element: "wood" },
  { index: 2, han: "丙", name: { vi: "Bính", en: "Bing" }, polarity: "yang", element: "fire" },
  { index: 3, han: "丁", name: { vi: "Đinh", en: "Ding" }, polarity: "yin", element: "fire" },
  { index: 4, han: "戊", name: { vi: "Mậu", en: "Wu" }, polarity: "yang", element: "earth" },
  { index: 5, han: "己", name: { vi: "Kỷ", en: "Ji" }, polarity: "yin", element: "earth" },
  { index: 6, han: "庚", name: { vi: "Canh", en: "Geng" }, polarity: "yang", element: "metal" },
  { index: 7, han: "辛", name: { vi: "Tân", en: "Xin" }, polarity: "yin", element: "metal" },
  { index: 8, han: "壬", name: { vi: "Nhâm", en: "Ren" }, polarity: "yang", element: "water" },
  { index: 9, han: "癸", name: { vi: "Quý", en: "Gui" }, polarity: "yin", element: "water" },
] as const;

// Hidden stem weights follow classical 60 / 30 / 10 distribution (bazi-skill wuxing-tables).
export const BRANCHES: readonly BranchMeta[] = [
  {
    index: 0,
    han: "子",
    name: { vi: "Tý", en: "Zi" },
    zodiac: { vi: "Chuột", en: "Rat" },
    polarity: "yang",
    element: "water",
    timeRange: "23:00 – 01:00",
    midHour: 0,
    hiddenStems: [{ stemIndex: 9, tier: "main", weight: 100 }],
  },
  {
    index: 1,
    han: "丑",
    name: { vi: "Sửu", en: "Chou" },
    zodiac: { vi: "Trâu", en: "Ox" },
    polarity: "yin",
    element: "earth",
    timeRange: "01:00 – 03:00",
    midHour: 2,
    hiddenStems: [
      { stemIndex: 5, tier: "main", weight: 60 },
      { stemIndex: 9, tier: "middle", weight: 30 },
      { stemIndex: 7, tier: "residual", weight: 10 },
    ],
  },
  {
    index: 2,
    han: "寅",
    name: { vi: "Dần", en: "Yin" },
    zodiac: { vi: "Hổ", en: "Tiger" },
    polarity: "yang",
    element: "wood",
    timeRange: "03:00 – 05:00",
    midHour: 4,
    hiddenStems: [
      { stemIndex: 0, tier: "main", weight: 60 },
      { stemIndex: 2, tier: "middle", weight: 30 },
      { stemIndex: 4, tier: "residual", weight: 10 },
    ],
  },
  {
    index: 3,
    han: "卯",
    name: { vi: "Mão", en: "Mao" },
    zodiac: { vi: "Mèo / Thỏ", en: "Rabbit" },
    polarity: "yin",
    element: "wood",
    timeRange: "05:00 – 07:00",
    midHour: 6,
    hiddenStems: [{ stemIndex: 1, tier: "main", weight: 100 }],
  },
  {
    index: 4,
    han: "辰",
    name: { vi: "Thìn", en: "Chen" },
    zodiac: { vi: "Rồng", en: "Dragon" },
    polarity: "yang",
    element: "earth",
    timeRange: "07:00 – 09:00",
    midHour: 8,
    hiddenStems: [
      { stemIndex: 4, tier: "main", weight: 60 },
      { stemIndex: 1, tier: "middle", weight: 30 },
      { stemIndex: 9, tier: "residual", weight: 10 },
    ],
  },
  {
    index: 5,
    han: "巳",
    name: { vi: "Tỵ", en: "Si" },
    zodiac: { vi: "Rắn", en: "Snake" },
    polarity: "yin",
    element: "fire",
    timeRange: "09:00 – 11:00",
    midHour: 10,
    hiddenStems: [
      { stemIndex: 2, tier: "main", weight: 60 },
      { stemIndex: 6, tier: "middle", weight: 30 },
      { stemIndex: 4, tier: "residual", weight: 10 },
    ],
  },
  {
    index: 6,
    han: "午",
    name: { vi: "Ngọ", en: "Wu" },
    zodiac: { vi: "Ngựa", en: "Horse" },
    polarity: "yang",
    element: "fire",
    timeRange: "11:00 – 13:00",
    midHour: 12,
    hiddenStems: [
      { stemIndex: 3, tier: "main", weight: 70 },
      { stemIndex: 5, tier: "middle", weight: 30 },
    ],
  },
  {
    index: 7,
    han: "未",
    name: { vi: "Mùi", en: "Wei" },
    zodiac: { vi: "Dê", en: "Goat" },
    polarity: "yin",
    element: "earth",
    timeRange: "13:00 – 15:00",
    midHour: 14,
    hiddenStems: [
      { stemIndex: 5, tier: "main", weight: 60 },
      { stemIndex: 3, tier: "middle", weight: 30 },
      { stemIndex: 1, tier: "residual", weight: 10 },
    ],
  },
  {
    index: 8,
    han: "申",
    name: { vi: "Thân", en: "Shen" },
    zodiac: { vi: "Khỉ", en: "Monkey" },
    polarity: "yang",
    element: "metal",
    timeRange: "15:00 – 17:00",
    midHour: 16,
    hiddenStems: [
      { stemIndex: 6, tier: "main", weight: 60 },
      { stemIndex: 8, tier: "middle", weight: 30 },
      { stemIndex: 4, tier: "residual", weight: 10 },
    ],
  },
  {
    index: 9,
    han: "酉",
    name: { vi: "Dậu", en: "You" },
    zodiac: { vi: "Gà", en: "Rooster" },
    polarity: "yin",
    element: "metal",
    timeRange: "17:00 – 19:00",
    midHour: 18,
    hiddenStems: [{ stemIndex: 7, tier: "main", weight: 100 }],
  },
  {
    index: 10,
    han: "戌",
    name: { vi: "Tuất", en: "Xu" },
    zodiac: { vi: "Chó", en: "Dog" },
    polarity: "yang",
    element: "earth",
    timeRange: "19:00 – 21:00",
    midHour: 20,
    hiddenStems: [
      { stemIndex: 4, tier: "main", weight: 60 },
      { stemIndex: 7, tier: "middle", weight: 30 },
      { stemIndex: 3, tier: "residual", weight: 10 },
    ],
  },
  {
    index: 11,
    han: "亥",
    name: { vi: "Hợi", en: "Hai" },
    zodiac: { vi: "Heo", en: "Pig" },
    polarity: "yin",
    element: "water",
    timeRange: "21:00 – 23:00",
    midHour: 22,
    hiddenStems: [
      { stemIndex: 8, tier: "main", weight: 70 },
      { stemIndex: 0, tier: "middle", weight: 30 },
    ],
  },
] as const;

export const TEN_GODS: Record<TenGodId, TenGodMeta> = {
  bi_jian: {
    id: "bi_jian",
    name: { vi: "Tỷ Kiên", en: "Friend (Bi Jian)" },
    short: { vi: "Tỷ Kiên", en: "Friend" },
    summary: { vi: "Độc lập, bạn bè, đồng hành", en: "Independence, peers, self-reliance" },
  },
  jie_cai: {
    id: "jie_cai",
    name: { vi: "Kiếp Tài", en: "Rob Wealth (Jie Cai)" },
    short: { vi: "Kiếp Tài", en: "Rob Wealth" },
    summary: { vi: "Cạnh tranh, quyết liệt, giao thiệp", en: "Drive, competition, social pull" },
  },
  shi_shen: {
    id: "shi_shen",
    name: { vi: "Thực Thần", en: "Eating God (Shi Shen)" },
    short: { vi: "Thực Thần", en: "Eating God" },
    summary: { vi: "Tài hoa, ôn hòa, hưởng thụ", en: "Creativity, ease, expression" },
  },
  shang_guan: {
    id: "shang_guan",
    name: { vi: "Thương Quan", en: "Hurting Officer (Shang Guan)" },
    short: { vi: "Thương Quan", en: "Hurting Off." },
    summary: { vi: "Sáng tạo, cá tính, phá cách", en: "Originality, boldness, flair" },
  },
  pian_cai: {
    id: "pian_cai",
    name: { vi: "Thiên Tài", en: "Indirect Wealth (Pian Cai)" },
    short: { vi: "Thiên Tài", en: "Ind. Wealth" },
    summary: { vi: "Cơ hội tài chính, linh hoạt, rộng rãi", en: "Opportunistic wealth, generosity" },
  },
  zheng_cai: {
    id: "zheng_cai",
    name: { vi: "Chính Tài", en: "Direct Wealth (Zheng Cai)" },
    short: { vi: "Chính Tài", en: "Dir. Wealth" },
    summary: { vi: "Thu nhập ổn định, thực tế, tích lũy", en: "Steady income, practicality" },
  },
  qi_sha: {
    id: "qi_sha",
    name: { vi: "Thất Sát", en: "Seven Killings (Qi Sha)" },
    short: { vi: "Thất Sát", en: "7 Killings" },
    summary: { vi: "Áp lực, bản lĩnh, quyền uy", en: "Pressure, authority, resilience" },
  },
  zheng_guan: {
    id: "zheng_guan",
    name: { vi: "Chính Quan", en: "Direct Officer (Zheng Guan)" },
    short: { vi: "Chính Quan", en: "Dir. Officer" },
    summary: { vi: "Kỷ luật, trách nhiệm, danh tiếng", en: "Order, responsibility, status" },
  },
  pian_yin: {
    id: "pian_yin",
    name: { vi: "Thiên Ấn", en: "Indirect Resource (Pian Yin)" },
    short: { vi: "Thiên Ấn", en: "Ind. Resource" },
    summary: { vi: "Trực giác, nghiên cứu sâu, độc đáo", en: "Intuition, niche insight, depth" },
  },
  zheng_yin: {
    id: "zheng_yin",
    name: { vi: "Chính Ấn", en: "Direct Resource (Zheng Yin)" },
    short: { vi: "Chính Ấn", en: "Dir. Resource" },
    summary: { vi: "Học vấn, nâng đỡ, bao dung", en: "Learning, support, steadiness" },
  },
};

export const TEN_GOD_SAME_POLARITY: readonly TenGodId[] = [
  "bi_jian",
  "shi_shen",
  "pian_cai",
  "qi_sha",
  "pian_yin",
];

export const TEN_GOD_DIFF_POLARITY: readonly TenGodId[] = [
  "jie_cai",
  "shang_guan",
  "zheng_cai",
  "zheng_guan",
  "zheng_yin",
];

// 30 Na Yin pairs covering the 60-pillar sexagenary cycle.
export const NA_YIN_LIST: readonly NaYinMeta[] = [
  { index: 0, name: { vi: "Hải Trung Kim", en: "Gold in the Sea" }, element: "metal" },
  { index: 1, name: { vi: "Lư Trung Hỏa", en: "Fire in the Furnace" }, element: "fire" },
  { index: 2, name: { vi: "Đại Lâm Mộc", en: "Great Forest Wood" }, element: "wood" },
  { index: 3, name: { vi: "Lộ Bàng Thổ", en: "Roadside Earth" }, element: "earth" },
  { index: 4, name: { vi: "Kiếm Phong Kim", en: "Sword-Tip Metal" }, element: "metal" },
  { index: 5, name: { vi: "Sơn Đầu Hỏa", en: "Mountaintop Fire" }, element: "fire" },
  { index: 6, name: { vi: "Giản Hạ Thủy", en: "Ravine Stream Water" }, element: "water" },
  { index: 7, name: { vi: "Thành Đầu Thổ", en: "City-Wall Earth" }, element: "earth" },
  { index: 8, name: { vi: "Bạch Lạp Kim", en: "White Wax Metal" }, element: "metal" },
  { index: 9, name: { vi: "Dương Liễu Mộc", en: "Willow Wood" }, element: "wood" },
  { index: 10, name: { vi: "Tuyền Trung Thủy", en: "Spring Water" }, element: "water" },
  { index: 11, name: { vi: "Ốc Thượng Thổ", en: "Rooftop Earth" }, element: "earth" },
  { index: 12, name: { vi: "Tích Lịch Hỏa", en: "Thunderbolt Fire" }, element: "fire" },
  { index: 13, name: { vi: "Tùng Bách Mộc", en: "Pine & Cypress Wood" }, element: "wood" },
  { index: 14, name: { vi: "Trường Lưu Thủy", en: "Long-Flowing Water" }, element: "water" },
  { index: 15, name: { vi: "Sa Trung Kim", en: "Gold in Sand" }, element: "metal" },
  { index: 16, name: { vi: "Sơn Hạ Hỏa", en: "Foothill Fire" }, element: "fire" },
  { index: 17, name: { vi: "Bình Địa Mộc", en: "Flatland Wood" }, element: "wood" },
  { index: 18, name: { vi: "Bích Thượng Thổ", en: "Plaster Wall Earth" }, element: "earth" },
  { index: 19, name: { vi: "Kim Bạch Kim", en: "Gold Foil Metal" }, element: "metal" },
  { index: 20, name: { vi: "Phú Đăng Hỏa", en: "Lamp Flame Fire" }, element: "fire" },
  { index: 21, name: { vi: "Thiên Hà Thủy", en: "Milky Way Water" }, element: "water" },
  { index: 22, name: { vi: "Đại Trạch Thổ", en: "Great Station Earth" }, element: "earth" },
  { index: 23, name: { vi: "Thoa Xuyến Kim", en: "Hairpin Gold" }, element: "metal" },
  { index: 24, name: { vi: "Tang Đố Mộc", en: "Mulberry Wood" }, element: "wood" },
  { index: 25, name: { vi: "Đại Khê Thủy", en: "Great Creek Water" }, element: "water" },
  { index: 26, name: { vi: "Sa Trung Thổ", en: "Earth in Sand" }, element: "earth" },
  { index: 27, name: { vi: "Thiên Thượng Hỏa", en: "Heavenly Fire" }, element: "fire" },
  { index: 28, name: { vi: "Thạch Lựu Mộc", en: "Pomegranate Wood" }, element: "wood" },
  { index: 29, name: { vi: "Đại Hải Thủy", en: "Great Ocean Water" }, element: "water" },
] as const;

export const LIFE_STAGES: readonly LifeStageMeta[] = [
  { index: 0, name: { vi: "Trường Sinh", en: "Birth" } },
  { index: 1, name: { vi: "Mộc Dục", en: "Bath" } },
  { index: 2, name: { vi: "Quan Đới", en: "Crown" } },
  { index: 3, name: { vi: "Lâm Quan", en: "Prosperity" } },
  { index: 4, name: { vi: "Đế Vượng", en: "Peak" } },
  { index: 5, name: { vi: "Suy", en: "Decline" } },
  { index: 6, name: { vi: "Bệnh", en: "Weakening" } },
  { index: 7, name: { vi: "Tử", en: "Stillness" } },
  { index: 8, name: { vi: "Mộ", en: "Storage" } },
  { index: 9, name: { vi: "Tuyệt", en: "Extinction" } },
  { index: 10, name: { vi: "Thai", en: "Conception" } },
  { index: 11, name: { vi: "Dưỡng", en: "Nurture" } },
] as const;

// Starting branch index of the Birth life stage (stage 0) for each Heavenly Stem.
export const LIFE_STAGE_START_BRANCH: readonly number[] = [
  11, // Jia -> Hai
  6,  // Yi -> Wu
  2,  // Bing -> Yin
  9,  // Ding -> You
  2,  // Wu -> Yin
  9,  // Ji -> You
  5,  // Geng -> Si
  0,  // Xin -> Zi
  8,  // Ren -> Shen
  3,  // Gui -> Mao
];

// 12 Jie solar terms that define Bazi month boundaries.
export const JIE_TERMS: readonly JieTermMeta[] = [
  { longitude: 315, branchIndex: 2, name: { vi: "Lập Xuân", en: "Start of Spring (Lichun)" } },
  { longitude: 345, branchIndex: 3, name: { vi: "Kinh Trập", en: "Awakening of Insects" } },
  { longitude: 15, branchIndex: 4, name: { vi: "Thanh Minh", en: "Pure Brightness" } },
  { longitude: 45, branchIndex: 5, name: { vi: "Lập Hạ", en: "Start of Summer" } },
  { longitude: 75, branchIndex: 6, name: { vi: "Mang Chủng", en: "Grain in Ear" } },
  { longitude: 105, branchIndex: 7, name: { vi: "Tiểu Thử", en: "Minor Heat" } },
  { longitude: 135, branchIndex: 8, name: { vi: "Lập Thu", en: "Start of Autumn" } },
  { longitude: 165, branchIndex: 9, name: { vi: "Bạch Lộ", en: "White Dew" } },
  { longitude: 195, branchIndex: 10, name: { vi: "Hàn Lộ", en: "Cold Dew" } },
  { longitude: 225, branchIndex: 11, name: { vi: "Lập Đông", en: "Start of Winter" } },
  { longitude: 255, branchIndex: 0, name: { vi: "Đại Tuyết", en: "Major Snow" } },
  { longitude: 285, branchIndex: 1, name: { vi: "Tiểu Hàn", en: "Minor Cold" } },
] as const;

// Five Tiger Escaping (Year Stem -> Yin month Stem).
export const MONTH_STEM_YIN: readonly number[] = [2, 4, 6, 8, 0, 2, 4, 6, 8, 0];

// Five Rat Escaping (Day Stem -> Zi hour Stem).
export const HOUR_STEM_ZI: readonly number[] = [0, 2, 4, 6, 8, 0, 2, 4, 6, 8];

// 24 Shen Sha definitions aligned with jinchenma94/bazi-skill shensha-table.md.
export const SHEN_SHA_META: Record<string, ShenShaMeta> = {
  tianyi: {
    id: "tianyi",
    name: { vi: "Thiên Ất Quý Nhân", en: "Heavenly Nobleman" },
    category: "auspicious",
    rule: { vi: "Can Năm / Ngày → Chi", en: "Year/Day Stem → Branch" },
    meaning: {
      vi: "Quý nhân phò trợ, dễ gặp người giúp đỡ khi cần thiết.",
      en: "Helpful mentors and timely support during key moments.",
    },
  },
  tiande: {
    id: "tiande",
    name: { vi: "Thiên Đức Quý Nhân", en: "Heavenly Virtue" },
    category: "auspicious",
    rule: { vi: "Chi Tháng → Can / Chi", en: "Month Branch → Stem/Branch" },
    meaning: {
      vi: "Phúc khí ôn hòa, giảm nhẹ trắc trở và hóa giải xung đột.",
      en: "Protective grace that softens setbacks and friction.",
    },
  },
  guoyin: {
    id: "guoyin",
    name: { vi: "Quốc Ấn", en: "State Seal" },
    category: "auspicious",
    rule: { vi: "Can Năm / Ngày → Chi", en: "Year/Day Stem → Branch" },
    meaning: {
      vi: "Có uy tín, giữ chữ tín, hợp vai trò quản lý hoặc nắm quyền hành.",
      en: "Credibility and authority; suits management and official roles.",
    },
  },
  kuigang: {
    id: "kuigang",
    name: { vi: "Khôi Cương", en: "Kui Gang" },
    category: "neutral",
    rule: {
      vi: "Trụ Ngày: Canh Thìn, Canh Tuất, Nhâm Thìn, Mậu Tuất",
      en: "Day Pillar: Geng Chen, Geng Xu, Ren Chen, Wu Xu",
    },
    meaning: {
      vi: "Tính cách cương nghị, quyết đoán, có tố chất lãnh đạo; nên mềm mỏng trong giao tiếp.",
      en: "Strong-willed and decisive with leadership drive; tact helps relationships.",
    },
  },
  yuede: {
    id: "yuede",
    name: { vi: "Nguyệt Đức Quý Nhân", en: "Monthly Virtue" },
    category: "auspicious",
    rule: { vi: "Tam hợp Chi Tháng → Can", en: "Month Branch Trio → Stem" },
    meaning: {
      vi: "Tâm tính thiện lành, dễ tạo thiện cảm và gặp điều thuận lợi.",
      en: "Goodwill, gentle composure, and smoother outcomes.",
    },
  },
  wenchang: {
    id: "wenchang",
    name: { vi: "Văn Xương", en: "Academic Star (Wenchang)" },
    category: "auspicious",
    rule: { vi: "Can Năm / Ngày → Chi", en: "Year/Day Stem → Branch" },
    meaning: {
      vi: "Sáng dạ, thuận lợi cho học tập, viết lách và thi cử.",
      en: "Clarity of thought, strong learning, and communication.",
    },
  },
  xuetang: {
    id: "xuetang",
    name: { vi: "Học Đường", en: "Scholar Hall" },
    category: "auspicious",
    rule: { vi: "Trường Sinh của Can Ngày", en: "Day Stem Birth Stage" },
    meaning: {
      vi: "Ham học hỏi, có chiều sâu chuyên môn và tư duy bài bản.",
      en: "Love of study, structured thinking, and subject mastery.",
    },
  },
  ciguan: {
    id: "ciguan",
    name: { vi: "Từ Quán", en: "Literary Hall" },
    category: "auspicious",
    rule: { vi: "Lâm Quan của Can Ngày", en: "Day Stem Prosperity Stage" },
    meaning: {
      vi: "Khả năng diễn đạt mạch lạc, thuyết phục và giàu cảm thụ.",
      en: "Articulate expression, persuasion, and refined taste.",
    },
  },
  jiangxing: {
    id: "jiangxing",
    name: { vi: "Tướng Tinh", en: "General Star" },
    category: "auspicious",
    rule: { vi: "Tam hợp Chi Năm / Ngày", en: "Year/Day Branch Trio" },
    meaning: {
      vi: "Có tố chất dẫn dắt, tổ chức và đứng mũi chịu sào.",
      en: "Leadership presence, organization, and decisiveness.",
    },
  },
  huagai: {
    id: "huagai",
    name: { vi: "Hoa Cái", en: "Canopy Star" },
    category: "neutral",
    rule: { vi: "Tam hợp Chi Năm / Ngày", en: "Year/Day Branch Trio" },
    meaning: {
      vi: "Có gu thẩm mỹ, thiên về nghệ thuật, tâm linh hoặc nghiên cứu độc lập.",
      en: "Artistic sensibility, introspection, and independent thought.",
    },
  },
  yima: {
    id: "yima",
    name: { vi: "Dịch Mã", en: "Traveling Horse" },
    category: "auspicious",
    rule: { vi: "Tam hợp Chi Năm / Ngày", en: "Year/Day Branch Trio" },
    meaning: {
      vi: "Ưa dịch chuyển, hợp đi xa, thay đổi môi trường hoặc làm việc năng động.",
      en: "Mobility, travel, adaptability, and career movement.",
    },
  },
  tianyi_doctor: {
    id: "tianyi_doctor",
    name: { vi: "Thiên Y", en: "Heavenly Doctor" },
    category: "auspicious",
    rule: { vi: "Chi trước Chi Tháng", en: "Previous Branch of Month" },
    meaning: {
      vi: "Có duyên với chăm sóc sức khỏe, y dược, tâm lý hoặc nghiên cứu huyền học.",
      en: "Affinity for healing, wellness, counseling, or metaphysics.",
    },
  },
  lushen: {
    id: "lushen",
    name: { vi: "Lộc Thần", en: "Prosperity Star (Lu)" },
    category: "auspicious",
    rule: { vi: "Lâm Quan của Can Ngày", en: "Day Stem Prosperity Branch" },
    meaning: {
      vi: "Tự lực tạo dựng phúc lộc, có nền tảng vật chất và tinh thần vững.",
      en: "Self-made stability, steady livelihood, and resourcefulness.",
    },
  },
  jinyu: {
    id: "jinyu",
    name: { vi: "Kim Dư", en: "Golden Carriage" },
    category: "auspicious",
    rule: { vi: "Can Ngày → Chi", en: "Day Stem → Branch" },
    meaning: {
      vi: "Khí chất nhã nhặn, dễ gặp duyên lành và môi trường sống êm ấm.",
      en: "Refined poise, supportive relationships, and comfort.",
    },
  },
  yangren: {
    id: "yangren",
    name: { vi: "Dương Nhận", en: "Goat Blade" },
    category: "caution",
    rule: { vi: "Can Ngày → Chi", en: "Day Stem → Branch" },
    meaning: {
      vi: "Ý chí rất mạnh, quyết liệt; cần tiết chế nóng nảy để chuyển thành bản lĩnh.",
      en: "Intense drive and courage; channel energy carefully to avoid friction.",
    },
  },
  jiesha: {
    id: "jiesha",
    name: { vi: "Kiếp Sát", en: "Robbery Sha" },
    category: "caution",
    rule: { vi: "Tam hợp Chi Năm / Ngày", en: "Year/Day Branch Trio" },
    meaning: {
      vi: "Nhanh nhạy nhưng dễ gặp biến cố bất ngờ; nên giữ kế hoạch dự phòng.",
      en: "Sharp instincts, though sudden shifts call for prudent planning.",
    },
  },
  zaisha: {
    id: "zaisha",
    name: { vi: "Tai Sát", en: "Calamity Sha" },
    category: "caution",
    rule: { vi: "Tam hợp Chi Năm / Ngày", en: "Year/Day Branch Trio" },
    meaning: {
      vi: "Nhắc nhở cẩn trọng trong đi lại, sức khỏe và quyết định mạo hiểm.",
      en: "Reminder to stay mindful with safety, health, and risk-taking.",
    },
  },
  wangshen: {
    id: "wangshen",
    name: { vi: "Vong Thần", en: "Spirit of Loss" },
    category: "caution",
    rule: { vi: "Tam hợp Chi Năm / Ngày", en: "Year/Day Branch Trio" },
    meaning: {
      vi: "Tư duy sắc bén, hay suy tính sâu; tránh lo nghĩ quá mức dẫn tới mệt mỏi.",
      en: "Deep strategist; guard against overthinking and mental fatigue.",
    },
  },
  taohua: {
    id: "taohua",
    name: { vi: "Đào Hoa (Hàm Trì)", en: "Peach Blossom" },
    category: "neutral",
    rule: { vi: "Tam hợp Chi Năm / Ngày", en: "Year/Day Branch Trio" },
    meaning: {
      vi: "Có duyên giao tiếp, sức hút cá nhân và nhạy cảm với cái đẹp.",
      en: "Personal charm, social magnetism, and aesthetic appreciation.",
    },
  },
  guchen: {
    id: "guchen",
    name: { vi: "Cô Thần", en: "Solitary Star" },
    category: "caution",
    rule: { vi: "Chi Năm → Chi", en: "Year Branch → Branch" },
    meaning: {
      vi: "Đề cao không gian riêng, độc lập nội tâm; cần chủ động kết nối với người thân.",
      en: "Values solitude and autonomy; benefits from intentional connection.",
    },
  },
  guasu: {
    id: "guasu",
    name: { vi: "Quả Tú", en: "Lonesome Star" },
    category: "caution",
    rule: { vi: "Chi Năm → Chi", en: "Year Branch → Branch" },
    meaning: {
      vi: "Kín đáo, khó mở lòng ngay; nên chia sẻ cảm xúc để tránh khoảng cách.",
      en: "Reserved emotionally; open communication helps build closeness.",
    },
  },
  kongwang: {
    id: "kongwang",
    name: { vi: "Không Vong (Tuần Không)", en: "Emptiness (Kong Wang)" },
    category: "neutral",
    rule: { vi: "Tuần Không của Trụ Ngày", en: "Day Pillar Void Branches" },
    meaning: {
      vi: "Lực của trụ bị giảm hoặc chuyển hướng sang giá trị tinh thần, linh hoạt hơn.",
      en: "Lightens material attachment in that pillar; encourages flexibility.",
    },
  },
  yuanchen: {
    id: "yuanchen",
    name: { vi: "Nguyên Thần (Đại Hao)", en: "Great Consumer (Yuan Chen)" },
    category: "caution",
    rule: { vi: "Chi Năm + Âm Dương Nam Nữ", en: "Year Branch & Polarity" },
    meaning: {
      vi: "Dễ phân tán nguồn lực hoặc đổi hướng giữa chừng; nên giữ nhịp kỷ luật.",
      en: "Prone to scattered focus or spending; steady routines help.",
    },
  },
  xueren: {
    id: "xueren",
    name: { vi: "Huyết Nhận", en: "Blood Blade" },
    category: "caution",
    rule: { vi: "Chi Tháng → Chi", en: "Month Branch → Branch" },
    meaning: {
      vi: "Nhắc chú ý an toàn thể chất, vận động vừa sức và nghỉ ngơi điều độ.",
      en: "A gentle cue to prioritize physical safety and balanced recovery.",
    },
  },
};
