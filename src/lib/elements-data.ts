import type { Locale } from "@/lib/i18n";

export type ElementKey = "metal" | "wood" | "water" | "fire" | "earth";

export interface ElementProfile {
  key: ElementKey;
  colorVar: string;
  name: Record<Locale, string>;
  nature: Record<Locale, string>;
  season: Record<Locale, string>;
  directions: Record<Locale, string>;
  numbers: string;
  favorableColors: {
    hex: string;
    label: Record<Locale, string>;
  }[];
  avoidColors: {
    hex: string;
    label: Record<Locale, string>;
  }[];
  generates: ElementKey;
  generatedBy: ElementKey;
  controls: ElementKey;
  controlledBy: ElementKey;
  tips: Record<Locale, string>;
}

export const ELEMENT_KEYS: ElementKey[] = [
  "metal",
  "wood",
  "water",
  "fire",
  "earth",
];

export const ELEMENTS_DATA: Record<ElementKey, ElementProfile> = {
  metal: {
    key: "metal",
    colorVar: "var(--el-kim)",
    name: { vi: "Kim", en: "Metal (Kim)" },
    nature: {
      vi: "Rõ ràng, dứt khoát, coi trọng trật tự và sự gọn gàng.",
      en: "Clear, decisive, structured, and disciplined.",
    },
    season: { vi: "Mùa Thu", en: "Autumn" },
    directions: { vi: "Tây · Tây Bắc", en: "West · Northwest" },
    numbers: "4, 9",
    favorableColors: [
      { hex: "#D6D1C7", label: { vi: "Trắng kem / Bạc", en: "Cream / Silver" } },
      { hex: "#B99A5B", label: { vi: "Vàng nhạt / Nâu cát", en: "Soft Gold / Sand" } },
      { hex: "#8B7355", label: { vi: "Nâu đất", en: "Earth Brown" } },
    ],
    avoidColors: [
      { hex: "#B84A39", label: { vi: "Đỏ đậm", en: "Deep Red" } },
      { hex: "#D47A5E", label: { vi: "Cam gắt", en: "Bright Orange" } },
    ],
    generates: "water",
    generatedBy: "earth",
    controls: "wood",
    controlledBy: "fire",
    tips: {
      vi: "Hợp không gian tối giản, ánh sáng dịu, bàn làm việc gọn gàng. Có thể cân bằng thêm yếu tố Thủy (cốc nước, tông xanh đậm) khi thấy quá cứng nhắc.",
      en: "Thrives in minimalist, tidy spaces with soft lighting. Add subtle Water tones (deep blue, glass, flowing forms) to soften rigidity.",
    },
  },
  wood: {
    key: "wood",
    colorVar: "var(--el-moc)",
    name: { vi: "Mộc", en: "Wood (Mộc)" },
    nature: {
      vi: "Sinh trưởng, mềm dẻo, giàu ý tưởng và thích sự tự do.",
      en: "Growing, adaptable, creative, and open-minded.",
    },
    season: { vi: "Mùa Xuân", en: "Spring" },
    directions: { vi: "Đông · Đông Nam", en: "East · Southeast" },
    numbers: "3, 8",
    favorableColors: [
      { hex: "#3B7A57", label: { vi: "Xanh lá", en: "Green" } },
      { hex: "#2C5A78", label: { vi: "Xanh biển / Chàm", en: "Navy / Deep Blue" } },
      { hex: "#2F3538", label: { vi: "Đen than", en: "Charcoal" } },
    ],
    avoidColors: [
      { hex: "#C8C3BA", label: { vi: "Trắng bạc gắt", en: "Stark Metallic White" } },
      { hex: "#9E7B31", label: { vi: "Vàng kim sáng", en: "Bright Metallic Gold" } },
    ],
    generates: "fire",
    generatedBy: "water",
    controls: "earth",
    controlledBy: "metal",
    tips: {
      vi: "Hợp cây xanh, chất liệu gỗ tự nhiên, cửa sổ thoáng gió. Khi dễ phân tâm, nên giảm đồ đạc lặt vặt và thêm tông đất ấm để giữ nhịp ổn định.",
      en: "Pairs well with natural wood, indoor plants, and airy rooms. When scattered, reduce clutter and add warm earthy accents for focus.",
    },
  },
  water: {
    key: "water",
    colorVar: "var(--el-thuy)",
    name: { vi: "Thủy", en: "Water (Thủy)" },
    nature: {
      vi: "Linh hoạt, quan sát sâu, khéo thích nghi và lắng nghe.",
      en: "Fluid, observant, intuitive, and adaptable.",
    },
    season: { vi: "Mùa Đông", en: "Winter" },
    directions: { vi: "Bắc", en: "North" },
    numbers: "1, 6",
    favorableColors: [
      { hex: "#2C5A78", label: { vi: "Xanh dương", en: "Blue" } },
      { hex: "#2F3538", label: { vi: "Đen than", en: "Charcoal" } },
      { hex: "#D6D1C7", label: { vi: "Trắng ngà / Bạc", en: "Ivory / Silver" } },
    ],
    avoidColors: [
      { hex: "#836241", label: { vi: "Nâu đất đậm", en: "Heavy Brown" } },
      { hex: "#C29B52", label: { vi: "Vàng đất sẫm", en: "Dark Ochre" } },
    ],
    generates: "wood",
    generatedBy: "metal",
    controls: "fire",
    controlledBy: "earth",
    tips: {
      vi: "Hợp không gian yên tĩnh, ánh sáng vàng ấm và bề mặt trơn sạch. Nếu thấy hay do dự, thêm điểm nhấn Mộc hoặc ánh sáng tự nhiên để tạo động lực.",
      en: "Suited to calm rooms with warm ambient light and clean surfaces. Add Wood elements or daylight when feeling stagnant or indecisive.",
    },
  },
  fire: {
    key: "fire",
    colorVar: "var(--el-hoa)",
    name: { vi: "Hỏa", en: "Fire (Hỏa)" },
    nature: {
      vi: "Nhiệt huyết, cởi mở, nhanh nhạy và dễ truyền cảm hứng.",
      en: "Warm, expressive, energetic, and inspiring.",
    },
    season: { vi: "Mùa Hạ", en: "Summer" },
    directions: { vi: "Nam", en: "South" },
    numbers: "2, 7",
    favorableColors: [
      { hex: "#B55242", label: { vi: "Đỏ trầm / Đất nung", en: "Terracotta / Red" } },
      { hex: "#C97D5D", label: { vi: "Cam đất / Hồng phấn", en: "Warm Peach" } },
      { hex: "#3B7A57", label: { vi: "Xanh lá dịu", en: "Soft Green" } },
    ],
    avoidColors: [
      { hex: "#2C5A78", label: { vi: "Xanh dương đậm", en: "Deep Blue" } },
      { hex: "#2F3538", label: { vi: "Đen tuyền", en: "Pure Black" } },
    ],
    generates: "earth",
    generatedBy: "wood",
    controls: "metal",
    controlledBy: "water",
    tips: {
      vi: "Hợp ánh sáng tự nhiên, tông ấm dịu và góc sinh hoạt cởi mở. Khi dễ nóng vội, cân bằng bằng tông trung tính (kem, nâu cát) để dịu mắt và lắng lại.",
      en: "Enjoys daylight, warm tones, and open corners. Balance intensity with soft neutrals (sand, linen, muted clay) to stay centered.",
    },
  },
  earth: {
    key: "earth",
    colorVar: "var(--el-tho)",
    name: { vi: "Thổ", en: "Earth (Thổ)" },
    nature: {
      vi: "Vững chãi, thực tế, đáng tin cậy và giàu sự kiên nhẫn.",
      en: "Grounded, steady, reliable, and patient.",
    },
    season: { vi: "Giao mùa", en: "Season transitions" },
    directions: { vi: "Tây Nam · Đông Bắc", en: "Southwest · Northeast" },
    numbers: "0, 5",
    favorableColors: [
      { hex: "#B89A67", label: { vi: "Vàng cát / Be", en: "Beige / Sand" } },
      { hex: "#8B6844", label: { vi: "Nâu ấm", en: "Warm Brown" } },
      { hex: "#B55242", label: { vi: "Đỏ đất / Terracotta", en: "Terracotta" } },
    ],
    avoidColors: [
      { hex: "#3B7A57", label: { vi: "Xanh lá gắt", en: "Bright Green" } },
    ],
    generates: "metal",
    generatedBy: "fire",
    controls: "water",
    controlledBy: "wood",
    tips: {
      vi: "Hợp chất liệu gốm, vải lanh, tông màu ấm áp tạo cảm giác an toàn. Để tránh trì trệ, thêm chi tiết sáng gọn thuộc Kim hoặc thay đổi bố cục định kỳ.",
      en: "Resonates with ceramics, linen, and warm textures. Refresh the layout occasionally or add crisp Metal accents to avoid inertia.",
    },
  },
};

export type RelationType =
  | "same"
  | "a_generates_b"
  | "b_generates_a"
  | "a_controls_b"
  | "b_controls_a";

export function getElementRelation(a: ElementKey, b: ElementKey): RelationType {
  if (a === b) return "same";
  const first = ELEMENTS_DATA[a];
  if (first.generates === b) return "a_generates_b";
  if (first.generatedBy === b) return "b_generates_a";
  if (first.controls === b) return "a_controls_b";
  return "b_controls_a";
}
