import type { ElementKey } from "@/lib/elements-data";
import type { PillarPosition, TenGodId } from "./constants";
import type { InteractionType, WarningCode } from "./engine";
import type { Locale } from "@/lib/i18n";

export const ELEMENT_COLOR_VAR: Record<ElementKey, string> = {
  wood: "var(--el-moc)",
  fire: "var(--el-hoa)",
  earth: "var(--el-tho)",
  metal: "var(--el-kim)",
  water: "var(--el-thuy)",
};

export const ELEMENT_SHORT_NAME: Record<ElementKey, { vi: string; en: string }> = {
  wood: { vi: "Mộc", en: "Wood" },
  fire: { vi: "Hỏa", en: "Fire" },
  earth: { vi: "Thổ", en: "Earth" },
  metal: { vi: "Kim", en: "Metal" },
  water: { vi: "Thủy", en: "Water" },
};

export const PILLAR_LABELS: Record<PillarPosition, { vi: string; en: string }> = {
  year: { vi: "Trụ Năm", en: "Year Pillar" },
  month: { vi: "Trụ Tháng", en: "Month Pillar" },
  day: { vi: "Trụ Ngày", en: "Day Pillar" },
  hour: { vi: "Trụ Giờ", en: "Hour Pillar" },
};

export const PILLAR_SHORT_LABELS: Record<PillarPosition, { vi: string; en: string }> = {
  year: { vi: "Năm", en: "Year" },
  month: { vi: "Tháng", en: "Month" },
  day: { vi: "Ngày", en: "Day" },
  hour: { vi: "Giờ", en: "Hour" },
};

// Compact Ten God labels used in dense chart cells.
export const TEN_GOD_MINI: Record<TenGodId, { vi: string; en: string }> = {
  bi_jian: { vi: "Tỷ", en: "Peer" },
  jie_cai: { vi: "Kiếp", en: "Rob" },
  shi_shen: { vi: "Thực", en: "Eat" },
  shang_guan: { vi: "Thương", en: "Hurt" },
  pian_cai: { vi: "T.Tài", en: "I.Wlth" },
  zheng_cai: { vi: "Tài", en: "Wealth" },
  qi_sha: { vi: "Sát", en: "7K" },
  zheng_guan: { vi: "Quan", en: "Officer" },
  pian_yin: { vi: "Kiêu", en: "I.Res" },
  zheng_yin: { vi: "Ấn", en: "Res" },
};

export const ELEMENT_LEGEND_ORDER: ElementKey[] = ["metal", "wood", "water", "fire", "earth"];

export const INTERACTION_TYPE_LABELS: Record<InteractionType, { vi: string; en: string }> = {
  stem_combine: { vi: "Ngũ hợp", en: "Combine" },
  branch_six_combine: { vi: "Lục hợp", en: "Six Harmony" },
  branch_three_harmony: { vi: "Tam hợp", en: "Three Harmony" },
  branch_half_harmony: { vi: "Bán hợp", en: "Half Harmony" },
  branch_directional: { vi: "Tam hội", en: "Directional" },
  branch_hidden_combine: { vi: "Ám hợp", en: "Hidden Combine" },
  branch_clash: { vi: "Lục xung", en: "Clash" },
  branch_punishment: { vi: "Hình", en: "Punishment" },
  branch_harm: { vi: "Hại", en: "Harm" },
};

/** Drops honorific suffixes and parenthetical aliases for compact star names. */
export function shortStarName(name: string): string {
  return name.replace(/\s*\(.*\)$/, "").replace(/ Quý Nhân$/, "");
}

export const WARNING_MESSAGES: Record<WarningCode, { vi: string; en: string }> = {
  unknown_hour: {
    vi: "Chưa rõ giờ sinh: lá số đang hiển thị 6 chữ (Năm · Tháng · Ngày), không tính Trụ Giờ và các Thần Sát thuộc Trụ Giờ.",
    en: "Birth hour unknown: displaying a 6-character chart (Year, Month, Day) without Hour Pillar or hour-based stars.",
  },
  early_zi_assumed: {
    vi: "Chọn canh giờ Tý nhưng không có phút cụ thể: mặc định tính theo Tý sớm (dùng Trụ Ngày hiện tại).",
    en: "Zi branch selected without an exact clock time: defaulting to Early Zi (current Day Pillar).",
  },
  late_zi_next_day: {
    vi: "Sinh trong khung Tý muộn (23:00 – 23:59): theo phép Tảo Vãn Tý Thời, Trụ Ngày được chuyển sang ngày hôm sau.",
    en: "Born in Late Zi hour (23:00 – 23:59): following Early/Late Zi convention, the Day Pillar advances to the next day.",
  },
  near_lichun: {
    vi: "Thời điểm sinh nằm trong vòng 24 giờ quanh tiết Lập Xuân (ranh giới đổi năm Bát Tự). Nên đối chiếu lại chính xác giờ phút sinh.",
    en: "Birth time is within 24 hours of Lichun (Start of Spring, the Bazi year boundary). Double-check the exact birth minute.",
  },
  near_solar_term: {
    vi: "Thời điểm sinh nằm sát tiết khí giao tháng (trong vòng 24 giờ). Sai lệch nhỏ về giờ sinh có thể thay đổi Trụ Tháng.",
    en: "Birth time is within 24 hours of a monthly solar term boundary. Small time differences may shift the Month Pillar.",
  },
  near_hour_boundary: {
    vi: "Giờ sinh nằm trong vòng 15 phút quanh mốc đổi canh giờ (giờ lẻ). Nếu sinh xa kinh tuyến chuẩn, nên lưu ý sai số giờ mặt trời thực.",
    en: "Birth time is within 15 minutes of a 2-hour branch boundary. Consider true solar time if born far from the standard meridian.",
  },
};

export function getBaziLabels(locale: Locale) {
  if (locale === "vi") {
    return {
      formTitle: "Thông tin lập lá số",
      timezoneBadge: "Hệ cổ thư Tử Bình kinh điển",
      nameLabel: "Tên người xem (tuỳ chọn)",
      namePlaceholder: "Ví dụ: Minh Anh",
      genderLabel: "Giới tính",
      male: "Nam",
      female: "Nữ",
      calendarLabel: "Loại lịch",
      solar: "Dương lịch",
      lunar: "Âm lịch",
      dateLabel: "Ngày sinh",
      dayPrefix: "Ngày",
      monthPrefix: "Tháng",
      leapSuffix: "(nhuận)",
      timeLabel: "Giờ sinh",
      timeExact: "Giờ cụ thể",
      timeShichen: "Canh giờ",
      timeUnknown: "Chưa rõ giờ",
      hourUnit: "giờ",
      minuteUnit: "phút",
      submitBtn: "Lập lá số",
      resetSampleBtn: "Mẫu ví dụ",
      exportPng: "Tải lá số (PNG)",
      exporting: "Đang xuất ảnh...",
      exported: "Đã tải ảnh",
      exportError: "Chưa xuất được ảnh. Vui lòng thử lại.",
      saveChart: "Lưu lá số",
      savingChart: "Đang lưu...",
      savedChart: "Đã lưu",
      saveError: "Chưa lưu được lá số. Vui lòng thử lại.",
      signInToSave: "Đăng nhập để lưu lá số",
      chartTitle: "Lá số Bát Tự",
      fullNameLabel: "Họ và tên",
      genderShort: "Giới tính",
      naYinLabel: "Nạp âm",
      solarShort: "Dương lịch",
      lunarShort: "Âm lịch",
      timeUnknownValue: "Chưa rõ",
      rowSolar: "Dương lịch",
      rowTenGod: "Chủ tinh",
      rowBazi: "Bát tự",
      rowHidden: "Tàng ẩn",
      rowSubStars: "Phó tinh",
      rowShenSha: "Thần sát",
      dayMasterBadge: "Nhật chủ",
      elementsTitle: "Phân bổ Ngũ hành & Nhật Chủ",
      elementsNote: "Tính theo 8 chữ nguyên cục kết hợp trọng số Tàng Can (60 / 30 / 10) và lệnh tháng.",
      visibleUnit: "chữ",
      dayMasterStatus: "Tổng quan Nhật Chủ",
      deLing: "Đắc Lệnh",
      deDi: "Đắc Địa",
      deShi: "Đắc Thế",
      threeSupportsLabel: "Tam Đắc",
      yes: "Có",
      no: "Chưa",
      strengthLabel: "Xu hướng lực",
      strengthMap: {
        strong: "Thân Vượng",
        balanced: "Tương đối cân bằng",
        weak: "Thân Nhược",
      },
      favorableLabel: "Hành tham khảo cân bằng",
      missingLabel: "Thiếu trên bề mặt",
      noneMissing: "Đủ cả 5 hành",
      elementsGuideLink: "Tra cứu màu sắc & hướng hợp tại Ngũ hành hợp kị →",
      luckTitle: "Đại vận · Lưu niên",
      qiyunFactor: "Số tính đại vận",
      startAgeLabel: "Nhập đại vận lúc",
      luckDirection: "Hướng vận",
      forward: "thuận",
      reverse: "nghịch",
      yearUnit: "tuổi",
      monthUnit: "tháng",
      ageSuffix: "t",
      relationsTitle: "Quan hệ can chi trong lá",
      stemRelations: "Thiên Can (ngũ hợp)",
      branchRelations: "Địa Chi (hợp / xung / hình / hại / ám hợp)",
      noneValue: "(không có)",
      shenShaTitle: "Ý nghĩa Thần sát",
      auspiciousGroup: "Cát tinh",
      cautionGroup: "Trung tính & Lưu ý",
      shenShaDisclaimer:
        "Thần Sát chỉ đóng vai trò tham khảo phụ trợ, cần đọc cùng toàn cục Ngũ hành và Đại Vận.",
      warningsTitle: "Lưu ý ranh giới tính toán",
      posterCredit: "Lá số lập tại bazi-yinyang.vercel.app",
      watermarkFooter:
        "Bát Tự Vương Giả · bazi-yinyang.vercel.app · Tham chiếu cổ thư kinh điển (Tử Bình Chân Thuyên · Trích Thiên Tủy · Tam Mệnh Thông Hội)",
    };
  }

  return {
    formTitle: "Birth Details",
    timezoneBadge: "Classical Ziping Canon",
    nameLabel: "Name (optional)",
    namePlaceholder: "e.g., Alex Nguyen",
    genderLabel: "Gender",
    male: "Male",
    female: "Female",
    calendarLabel: "Calendar",
    solar: "Solar",
    lunar: "Lunar",
    dateLabel: "Birth date",
    dayPrefix: "Day",
    monthPrefix: "Month",
    leapSuffix: "(leap)",
    timeLabel: "Birth time",
    timeExact: "Exact time",
    timeShichen: "2-hour branch",
    timeUnknown: "Unknown",
    hourUnit: "h",
    minuteUnit: "m",
    submitBtn: "Generate Chart",
    resetSampleBtn: "Sample",
    exportPng: "Download chart (PNG)",
    exporting: "Exporting...",
    exported: "Downloaded",
    exportError: "Could not export image. Please try again.",
    saveChart: "Save chart",
    savingChart: "Saving...",
    savedChart: "Saved",
    saveError: "Could not save chart. Please try again.",
    signInToSave: "Sign in to save",
    chartTitle: "Bazi Chart",
    fullNameLabel: "Full name",
    genderShort: "Gender",
    naYinLabel: "Na Yin",
    solarShort: "Solar",
    lunarShort: "Lunar",
    timeUnknownValue: "Unknown",
    rowSolar: "Solar",
    rowTenGod: "Main star",
    rowBazi: "Pillars",
    rowHidden: "Hidden",
    rowSubStars: "Sub stars",
    rowShenSha: "Stars",
    dayMasterBadge: "Day Master",
    elementsTitle: "Five Elements & Day Master",
    elementsNote: "Weighted across visible pillars, Hidden Stems (60 / 30 / 10), and Month seasonality.",
    visibleUnit: "chars",
    dayMasterStatus: "Day Master Overview",
    deLing: "In Season",
    deDi: "Rooted",
    deShi: "Supported",
    threeSupportsLabel: "Three Supports",
    yes: "Yes",
    no: "No",
    strengthLabel: "Balance tendency",
    strengthMap: {
      strong: "Strong Day Master",
      balanced: "Balanced",
      weak: "Gentle / Weak Day Master",
    },
    favorableLabel: "Balancing reference elements",
    missingLabel: "Absent on surface",
    noneMissing: "All 5 present",
    elementsGuideLink: "Explore colors & directions in Five Elements Guide →",
    luckTitle: "Luck Cycles · Annual Pillars",
    qiyunFactor: "Luck factor",
    startAgeLabel: "Luck starts at",
    luckDirection: "Direction",
    forward: "forward",
    reverse: "reverse",
    yearUnit: "y",
    monthUnit: "m",
    ageSuffix: "y",
    relationsTitle: "Stem & Branch Relations",
    stemRelations: "Heavenly Stems (combinations)",
    branchRelations: "Earthly Branches (combine / clash / punish / harm)",
    noneValue: "(none)",
    shenShaTitle: "Symbolic Star Notes",
    auspiciousGroup: "Auspicious Stars",
    cautionGroup: "Neutral & Cautionary",
    shenShaDisclaimer:
      "Symbolic stars are secondary references and should always be read alongside overall Five Elements balance.",
    warningsTitle: "Calculation boundary notes",
    posterCredit: "Chart generated at bazi-yinyang.vercel.app",
    watermarkFooter:
      "Vuong Gia Bazi · bazi-yinyang.vercel.app · Grounded in Classical Bazi Canon (Ziping Zhenquan · Di Tian Sui · Sanming Tonghui)",
  };
}
