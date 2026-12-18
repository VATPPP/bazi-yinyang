import type { ElementKey } from "@/lib/elements-data";
import type { PillarPosition, TenGodId } from "./constants";
import type { WarningCode } from "./engine";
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

// Compact Ten God labels for mobile cards and rows.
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

/** Drops honorific suffixes and parenthetical aliases for compact star cells. */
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
      exportPng: "Tải Lá Số",
      exporting: "Đang xuất ảnh...",
      exported: "Đã tải ảnh",
      exportError: "Chưa xuất được ảnh. Vui lòng thử lại.",
      saveChart: "Lưu lá số",
      savingChart: "Đang lưu...",
      savedChart: "Đã lưu",
      saveError: "Chưa lưu được lá số. Vui lòng thử lại.",
      signInToSave: "Đăng nhập để lưu lá số",
      chartTitle: "Lá số Bát Tự (Tứ Trụ)",
      solarShort: "Dương lịch",
      lunarShort: "Âm lịch",
      timeUnknownValue: "Chưa rõ",
      rowTenGod: "Chủ Tinh",
      rowStem: "Thiên Can",
      rowBranch: "Địa Chi",
      rowHidden: "Tàng Can",
      rowShenSha: "Thần Sát",
      dayMasterBadge: "Nhật Chủ",
      dayMasterLabel: "Nhật Chủ",
      polarityYang: "Dương",
      polarityYin: "Âm",
      luckSectionTitle: "Đại Vận · Lưu Niên",
      qiyunFactor: "Số tính đại vận",
      luckDirection: "Hướng vận",
      forward: "Thuận",
      reverse: "Nghịch",
      startAgeLabel: "Nhập đại vận lúc",
      yearUnit: "tuổi",
      monthUnit: "tháng",
      ageSuffix: "t",
      collapseHint: "Thu gọn",
      tapLuckHint: "Chạm vào một ô Đại Vận để xem 10 năm Lưu Niên",
      currentTag: "Hiện tại",
      warningsTitle: "Lưu ý ranh giới tính toán",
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
    exportPng: "Download Chart",
    exporting: "Exporting...",
    exported: "Downloaded",
    exportError: "Could not export image. Please try again.",
    saveChart: "Save chart",
    savingChart: "Saving...",
    savedChart: "Saved",
    saveError: "Could not save chart. Please try again.",
    signInToSave: "Sign in to save",
    chartTitle: "Four Pillars (Bazi) Chart",
    solarShort: "Solar",
    lunarShort: "Lunar",
    timeUnknownValue: "Unknown",
    rowTenGod: "Ten God",
    rowStem: "Heavenly Stem",
    rowBranch: "Earthly Branch",
    rowHidden: "Hidden Stems",
    rowShenSha: "Stars",
    dayMasterBadge: "Day Master",
    dayMasterLabel: "Day Master",
    polarityYang: "Yang",
    polarityYin: "Yin",
    luckSectionTitle: "Luck Cycles · Annual",
    qiyunFactor: "Luck factor",
    luckDirection: "Direction",
    forward: "Forward",
    reverse: "Reverse",
    startAgeLabel: "Starts at",
    yearUnit: "y",
    monthUnit: "m",
    ageSuffix: "y",
    collapseHint: "Collapse",
    tapLuckHint: "Tap any Luck Cycle tile to view its 10 annual pillars",
    currentTag: "Current",
    warningsTitle: "Calculation boundary notes",
    watermarkFooter:
      "Vuong Gia Bazi · bazi-yinyang.vercel.app · Grounded in Classical Bazi Canon (Ziping Zhenquan · Di Tian Sui · Sanming Tonghui)",
  };
}
