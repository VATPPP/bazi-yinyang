// Core Four Pillars (Bazi) calculation engine.
// Aligns with jinchenma94/bazi-skill rules while defaulting to Vietnam timezone (UTC+7).

import type { ElementKey } from "@/lib/elements-data";
import {
  addDaysToCivilDate,
  jieEventsAround,
  jdn,
  localToUtcMs,
  lunarToSolar,
  solarTermUtcMs,
  solarToLunar,
  utcMsToLocal,
  type CivilDate,
  type LocalDateTime,
  type LunarDate,
} from "./astronomy";
import {
  BRANCHES,
  ELEMENT_ORDER,
  HOUR_STEM_ZI,
  LIFE_STAGE_START_BRANCH,
  MONTH_STEM_YIN,
  SHEN_SHA_META,
  STEMS,
  TEN_GOD_DIFF_POLARITY,
  TEN_GOD_SAME_POLARITY,
  type BilingualText,
  type PillarPosition,
  type QiTier,
  type ShenShaCategory,
  type TenGodId,
} from "./constants";

export type CalendarType = "solar" | "lunar";
export type TimeMode = "exact" | "shichen" | "unknown";
export type Gender = "male" | "female";
export type ZishiType = "none" | "early" | "late";

export interface BaziInput {
  name?: string;
  calendarType: CalendarType;
  year: number;
  month: number;
  day: number;
  isLeapMonth?: boolean;
  timeMode: TimeMode;
  hour?: number;
  minute?: number;
  shichenIndex?: number; // 0..11 (Zi..Hai)
  gender: Gender;
  tzOffsetHours?: number; // Defaults to 7 (Vietnam UTC+7)
}

export interface HiddenStemDetail {
  stemIndex: number;
  tier: QiTier;
  weight: number;
  tenGod: TenGodId;
}

export interface PillarData {
  position: PillarPosition;
  stemIndex: number;
  branchIndex: number;
  gzIndex: number;
  tenGod: TenGodId | "self";
  hiddenStems: HiddenStemDetail[];
  naYinIndex: number;
  lifeStageIndex: number;
}

export interface ElementStat {
  element: ElementKey;
  visibleCount: number;
  weightedScore: number;
  percentage: number;
}

export interface DayMasterAnalysis {
  stemIndex: number;
  element: ElementKey;
  inSeason: boolean;
  hasRoot: boolean;
  hasSupport: boolean;
  strength: "strong" | "balanced" | "weak";
  favorableElements: ElementKey[];
}

export type InteractionType =
  | "stem_combine"
  | "branch_six_combine"
  | "branch_three_harmony"
  | "branch_half_harmony"
  | "branch_directional"
  | "branch_hidden_combine"
  | "branch_clash"
  | "branch_punishment"
  | "branch_harm";

export interface ChartInteraction {
  type: InteractionType;
  tone: "harmony" | "tension";
  positions: PillarPosition[];
  label: BilingualText;
  resultElement?: ElementKey;
}

export interface ShenShaHit {
  id: string;
  category: ShenShaCategory;
  positions: PillarPosition[];
}

export interface AnnualPillar {
  year: number;
  age: number;
  stemIndex: number;
  branchIndex: number;
  tenGod: TenGodId;
}

export interface LuckCycleStep {
  index: number; // 0 = pre-luck cycle, 1..8 = 10-year luck cycles
  isPreLuck: boolean;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  stemIndex: number;
  branchIndex: number;
  tenGod: TenGodId;
  naYinIndex: number;
  lifeStageIndex: number;
  annualPillars: AnnualPillar[];
}

export type WarningCode =
  | "unknown_hour"
  | "early_zi_assumed"
  | "late_zi_next_day"
  | "near_lichun"
  | "near_solar_term"
  | "near_hour_boundary";

export interface BaziChartResult {
  name: string;
  gender: Gender;
  tzOffsetHours: number;
  solarDate: CivilDate;
  lunarDate: LunarDate;
  timeMode: TimeMode;
  hour: number | null;
  minute: number | null;
  shichenIndex: number | null;
  zishiType: ZishiType;
  polarityLabel: BilingualText;
  solarTermIndex: number;
  lichunLocal: LocalDateTime;
  pillars: {
    year: PillarData;
    month: PillarData;
    day: PillarData;
    hour: PillarData | null;
  };
  voidBranches: [number, number];
  elements: {
    stats: ElementStat[];
    strongest: ElementKey;
    weakest: ElementKey;
    missingVisible: ElementKey[];
  };
  dayMaster: DayMasterAnalysis;
  interactions: ChartInteraction[];
  shenSha: ShenShaHit[];
  luckCycles: {
    forward: boolean;
    qiyunDays: number;
    startAgeYears: number;
    startAgeMonths: number;
    startMonth: number;
    steps: LuckCycleStep[];
  };
  warnings: WarningCode[];
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function gzIndexFromPair(stemIndex: number, branchIndex: number): number {
  for (let i = 0; i < 60; i++) {
    if (i % 10 === stemIndex && i % 12 === branchIndex) return i;
  }
  return 0;
}

export function yearGzIndex(baziYear: number): number {
  return mod(baziYear - 4, 60);
}

// Day pillar anchor: 1990-05-15 = Geng Chen (index 16).
export function dayGzIndex(year: number, month: number, day: number): number {
  return mod(jdn(year, month, day) + 49, 60);
}

export function getTenGod(dayStemIndex: number, otherStemIndex: number): TenGodId {
  const rel = mod(
    Math.floor(otherStemIndex / 2) - Math.floor(dayStemIndex / 2),
    5,
  );
  const samePolarity = dayStemIndex % 2 === otherStemIndex % 2;
  return samePolarity
    ? TEN_GOD_SAME_POLARITY[rel]
    : TEN_GOD_DIFF_POLARITY[rel];
}

export function getLifeStageIndex(stemIndex: number, branchIndex: number): number {
  const start = LIFE_STAGE_START_BRANCH[stemIndex];
  const isYang = stemIndex % 2 === 0;
  return isYang ? mod(branchIndex - start, 12) : mod(start - branchIndex, 12);
}

export function getVoidBranches(stemIndex: number, branchIndex: number): [number, number] {
  const start = mod(branchIndex - stemIndex, 12);
  return [mod(start - 2, 12), mod(start - 1, 12)];
}

export function hourToShichenIndex(hour: number): number {
  if (hour === 23 || hour === 0) return 0; // Zi
  return mod(Math.floor((hour + 1) / 2), 12);
}

function isNearShichenBoundary(hour: number, minute: number): boolean {
  const total = hour * 60 + minute;
  const boundaries = [60, 180, 300, 420, 540, 660, 780, 900, 1020, 1140, 1260, 1380];
  return boundaries.some((b) => Math.abs(total - b) <= 15);
}

function buildPillar(
  position: PillarPosition,
  stemIndex: number,
  branchIndex: number,
  dayStemIndex: number,
): PillarData {
  const gzIndex = gzIndexFromPair(stemIndex, branchIndex);
  const branch = BRANCHES[branchIndex];
  return {
    position,
    stemIndex,
    branchIndex,
    gzIndex,
    tenGod: position === "day" ? "self" : getTenGod(dayStemIndex, stemIndex),
    hiddenStems: branch.hiddenStems.map((hs) => ({
      stemIndex: hs.stemIndex,
      tier: hs.tier,
      weight: hs.weight,
      tenGod: getTenGod(dayStemIndex, hs.stemIndex),
    })),
    naYinIndex: Math.floor(gzIndex / 2),
    lifeStageIndex: getLifeStageIndex(dayStemIndex, branchIndex),
  };
}

// Element relationship helper: 0 same, 1 generated by self, 2 controlled by self, 3 controls self, 4 generates self.
function elementRelationIndex(from: ElementKey, to: ElementKey): number {
  const a = ELEMENT_ORDER.indexOf(from);
  const b = ELEMENT_ORDER.indexOf(to);
  return mod(b - a, 5);
}

function elementAtOffset(el: ElementKey, offset: number): ElementKey {
  const idx = ELEMENT_ORDER.indexOf(el);
  return ELEMENT_ORDER[mod(idx + offset, 5)];
}

function computeElementsAndDayMaster(
  pillars: PillarData[],
  dayStemIndex: number,
): {
  elements: BaziChartResult["elements"];
  dayMaster: DayMasterAnalysis;
} {
  const visibleMap: Record<ElementKey, number> = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };
  const weightedMap: Record<ElementKey, number> = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };

  for (const pillar of pillars) {
    const stemEl = STEMS[pillar.stemIndex].element;
    const branchEl = BRANCHES[pillar.branchIndex].element;
    visibleMap[stemEl] += 1;
    visibleMap[branchEl] += 1;

    // Visible stem contributes 100; month branch gets 1.5x seasonal weight.
    const branchMultiplier = pillar.position === "month" ? 1.5 : 1.0;
    weightedMap[stemEl] += 100;
    for (const hs of pillar.hiddenStems) {
      const hsEl = STEMS[hs.stemIndex].element;
      weightedMap[hsEl] += hs.weight * branchMultiplier;
    }
  }

  const totalWeight = Object.values(weightedMap).reduce((sum, v) => sum + v, 0) || 1;
  const stats: ElementStat[] = ELEMENT_ORDER.map((el) => ({
    element: el,
    visibleCount: visibleMap[el],
    weightedScore: Math.round(weightedMap[el]),
    percentage: Math.round((weightedMap[el] / totalWeight) * 1000) / 10,
  }));

  const sortedByScore = [...stats].sort((a, b) => b.weightedScore - a.weightedScore);
  const strongest = sortedByScore[0].element;
  const weakest = sortedByScore[sortedByScore.length - 1].element;
  const missingVisible = ELEMENT_ORDER.filter((el) => visibleMap[el] === 0);

  // Day Master strength assessment (De Ling / De Di / De Shi from Di Tian Sui).
  const dmElement = STEMS[dayStemIndex].element;
  const monthPillar = pillars.find((p) => p.position === "month")!;
  const monthEl = BRANCHES[monthPillar.branchIndex].element;
  const monthRel = elementRelationIndex(dmElement, monthEl);
  const inSeason = monthRel === 0 || monthRel === 4; // Same or generates DM

  const hasRoot = pillars.some((p) =>
    p.hiddenStems.some((hs) => {
      const el = STEMS[hs.stemIndex].element;
      const rel = elementRelationIndex(dmElement, el);
      return rel === 0 || rel === 4;
    }),
  );

  const otherStemsSupport = pillars
    .filter((p) => p.position !== "day")
    .filter((p) => {
      const rel = elementRelationIndex(dmElement, STEMS[p.stemIndex].element);
      return rel === 0 || rel === 4;
    }).length;
  const hasSupport = otherStemsSupport >= 1;

  const resourceEl = elementAtOffset(dmElement, 4); // Generates DM
  const outputEl = elementAtOffset(dmElement, 1);   // DM generates
  const wealthEl = elementAtOffset(dmElement, 2);   // DM controls
  const officerEl = elementAtOffset(dmElement, 3);  // Controls DM

  const supportRatio =
    (weightedMap[dmElement] + weightedMap[resourceEl]) / totalWeight;

  let strength: "strong" | "balanced" | "weak";
  if (supportRatio >= 0.56 || (inSeason && supportRatio >= 0.48)) {
    strength = "strong";
  } else if (supportRatio <= 0.36 || (!inSeason && supportRatio <= 0.42)) {
    strength = "weak";
  } else {
    strength = "balanced";
  }

  let favorableElements: ElementKey[];
  if (strength === "strong") {
    favorableElements = [outputEl, wealthEl, officerEl];
  } else if (strength === "weak") {
    favorableElements = [resourceEl, dmElement];
  } else {
    favorableElements = [weakest, resourceEl === weakest ? outputEl : resourceEl];
  }

  return {
    elements: {
      stats,
      strongest,
      weakest,
      missingVisible,
    },
    dayMaster: {
      stemIndex: dayStemIndex,
      element: dmElement,
      inSeason,
      hasRoot,
      hasSupport,
      strength,
      favorableElements,
    },
  };
}

// Stem & Branch interactions from bazi-skill references/wuxing-tables.md.
function computeInteractions(pillars: PillarData[]): ChartInteraction[] {
  const results: ChartInteraction[] = [];
  const posList = pillars.map((p) => p.position);
  const stems = pillars.map((p) => p.stemIndex);
  const branches = pillars.map((p) => p.branchIndex);

  // 1. Heavenly Stem Five Combinations (pair check).
  const stemCombines: [number, number, ElementKey][] = [
    [0, 5, "earth"], // Jia-Ji -> Earth
    [1, 6, "metal"], // Yi-Geng -> Metal
    [2, 7, "water"], // Bing-Xin -> Water
    [3, 8, "wood"],  // Ding-Ren -> Wood
    [4, 9, "fire"],  // Wu-Gui -> Fire
  ];
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const match = stemCombines.find(
        ([a, b]) =>
          (stems[i] === a && stems[j] === b) ||
          (stems[i] === b && stems[j] === a),
      );
      if (match) {
        const s1 = STEMS[stems[i]].name;
        const s2 = STEMS[stems[j]].name;
        results.push({
          type: "stem_combine",
          tone: "harmony",
          positions: [posList[i], posList[j]],
          resultElement: match[2],
          label: {
            vi: `Can hợp: ${s1.vi} – ${s2.vi}`,
            en: `Stem Combination: ${s1.en} – ${s2.en}`,
          },
        });
      }
    }
  }

  // 2. Earthly Branch Three Harmonies (San He) & Half Harmonies.
  const threeHarmonies: { branches: [number, number, number]; element: ElementKey }[] = [
    { branches: [8, 0, 4], element: "water" }, // Shen-Zi-Chen
    { branches: [11, 3, 7], element: "wood" }, // Hai-Mao-Wei
    { branches: [2, 6, 10], element: "fire" }, // Yin-Wu-Xu
    { branches: [5, 9, 1], element: "metal" }, // Si-You-Chou
  ];
  for (const group of threeHarmonies) {
    const matched = group.branches
      .map((b) => pillars.find((p) => p.branchIndex === b))
      .filter((p): p is PillarData => Boolean(p));

    if (matched.length === 3) {
      results.push({
        type: "branch_three_harmony",
        tone: "harmony",
        positions: matched.map((p) => p.position),
        resultElement: group.element,
        label: {
          vi: `Tam hợp: ${group.branches.map((b) => BRANCHES[b].name.vi).join(" – ")}`,
          en: `Three Harmony: ${group.branches.map((b) => BRANCHES[b].name.en).join(" – ")}`,
        },
      });
    } else if (matched.length === 2) {
      // Half harmony requires the peak (middle) branch of the trio.
      const peakBranch = group.branches[1];
      if (matched.some((p) => p.branchIndex === peakBranch)) {
        results.push({
          type: "branch_half_harmony",
          tone: "harmony",
          positions: matched.map((p) => p.position),
          resultElement: group.element,
          label: {
            vi: `Bán hợp: ${matched.map((p) => BRANCHES[p.branchIndex].name.vi).join(" – ")}`,
            en: `Half Harmony: ${matched.map((p) => BRANCHES[p.branchIndex].name.en).join(" – ")}`,
          },
        });
      }
    }
  }

  // 3. Directional Combinations (San Hui).
  const directionals: { branches: [number, number, number]; element: ElementKey }[] = [
    { branches: [2, 3, 4], element: "wood" },   // Yin-Mao-Chen
    { branches: [5, 6, 7], element: "fire" },   // Si-Wu-Wei
    { branches: [8, 9, 10], element: "metal" }, // Shen-You-Xu
    { branches: [11, 0, 1], element: "water" }, // Hai-Zi-Chou
  ];
  for (const group of directionals) {
    const matched = group.branches
      .map((b) => pillars.find((p) => p.branchIndex === b))
      .filter((p): p is PillarData => Boolean(p));
    if (matched.length === 3) {
      results.push({
        type: "branch_directional",
        tone: "harmony",
        positions: matched.map((p) => p.position),
        resultElement: group.element,
        label: {
          vi: `Tam hội: ${group.branches.map((b) => BRANCHES[b].name.vi).join(" – ")}`,
          en: `Directional Trio: ${group.branches.map((b) => BRANCHES[b].name.en).join(" – ")}`,
        },
      });
    }
  }

  // 4. Branch Pairwise Relations: Six Combines, Six Clashes, Six Harms, Punishments.
  const sixCombines: [number, number, ElementKey][] = [
    [0, 1, "earth"],  // Zi-Chou
    [2, 11, "wood"],  // Yin-Hai
    [3, 10, "fire"],  // Mao-Xu
    [4, 9, "metal"],  // Chen-You
    [5, 8, "water"],  // Si-Shen
    [6, 7, "fire"],   // Wu-Wei
  ];
  const sixClashes: [number, number][] = [
    [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11],
  ];
  const sixHarms: [number, number][] = [
    [0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10],
  ];
  const selfPunishments = new Set([4, 6, 9, 11]); // Chen, Wu, You, Hai
  const hiddenCombines: [number, number][] = [
    [2, 1], // Yin-Chou
    [3, 8], // Mao-Shen
    [6, 11], // Wu-Hai
  ];

  const seenPairs = new Set<string>();
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const b1 = branches[i];
      const b2 = branches[j];
      const pairKey = `${Math.min(b1, b2)}-${Math.max(b1, b2)}`;

      const sixCombine = sixCombines.find(
        ([a, b]) => (b1 === a && b2 === b) || (b1 === b && b2 === a),
      );
      if (sixCombine && !seenPairs.has(`6c:${pairKey}`)) {
        seenPairs.add(`6c:${pairKey}`);
        results.push({
          type: "branch_six_combine",
          tone: "harmony",
          positions: [posList[i], posList[j]],
          resultElement: sixCombine[2],
          label: {
            vi: `Lục hợp: ${BRANCHES[b1].name.vi} – ${BRANCHES[b2].name.vi}`,
            en: `Six Harmony: ${BRANCHES[b1].name.en} – ${BRANCHES[b2].name.en}`,
          },
        });
      }

      const isHiddenCombine = hiddenCombines.some(
        ([a, b]) => (b1 === a && b2 === b) || (b1 === b && b2 === a),
      );
      if (isHiddenCombine && !seenPairs.has(`hc:${pairKey}`)) {
        seenPairs.add(`hc:${pairKey}`);
        results.push({
          type: "branch_hidden_combine",
          tone: "harmony",
          positions: [posList[i], posList[j]],
          label: {
            vi: `Ám hợp: ${BRANCHES[b1].name.vi} – ${BRANCHES[b2].name.vi}`,
            en: `Hidden Combine: ${BRANCHES[b1].name.en} – ${BRANCHES[b2].name.en}`,
          },
        });
      }

      const isClash = sixClashes.some(
        ([a, b]) => (b1 === a && b2 === b) || (b1 === b && b2 === a),
      );
      if (isClash && !seenPairs.has(`cl:${pairKey}`)) {
        seenPairs.add(`cl:${pairKey}`);
        results.push({
          type: "branch_clash",
          tone: "tension",
          positions: [posList[i], posList[j]],
          label: {
            vi: `Lục xung: ${BRANCHES[b1].name.vi} – ${BRANCHES[b2].name.vi}`,
            en: `Clash: ${BRANCHES[b1].name.en} – ${BRANCHES[b2].name.en}`,
          },
        });
      }

      const isHarm = sixHarms.some(
        ([a, b]) => (b1 === a && b2 === b) || (b1 === b && b2 === a),
      );
      if (isHarm && !seenPairs.has(`hm:${pairKey}`)) {
        seenPairs.add(`hm:${pairKey}`);
        results.push({
          type: "branch_harm",
          tone: "tension",
          positions: [posList[i], posList[j]],
          label: {
            vi: `Tương hại: ${BRANCHES[b1].name.vi} – ${BRANCHES[b2].name.vi}`,
            en: `Harm: ${BRANCHES[b1].name.en} – ${BRANCHES[b2].name.en}`,
          },
        });
      }

      // Zi-Mao punishment or self-punishment.
      if (((b1 === 0 && b2 === 3) || (b1 === 3 && b2 === 0)) && !seenPairs.has("pn:0-3")) {
        seenPairs.add("pn:0-3");
        results.push({
          type: "branch_punishment",
          tone: "tension",
          positions: [posList[i], posList[j]],
          label: {
            vi: "Tương hình: Tý – Mão",
            en: "Punishment: Zi – Mao",
          },
        });
      }
      if (b1 === b2 && selfPunishments.has(b1) && !seenPairs.has(`sp:${b1}`)) {
        seenPairs.add(`sp:${b1}`);
        results.push({
          type: "branch_punishment",
          tone: "tension",
          positions: [posList[i], posList[j]],
          label: {
            vi: `Tự hình: ${BRANCHES[b1].name.vi} – ${BRANCHES[b2].name.vi}`,
            en: `Self-Punishment: ${BRANCHES[b1].name.en} – ${BRANCHES[b2].name.en}`,
          },
        });
      }
    }
  }

  // Three Punishments (Yin-Si-Shen and Chou-Xu-Wei).
  const threePunishments: [number, number, number][] = [
    [2, 5, 8],
    [1, 10, 7],
  ];
  for (const trio of threePunishments) {
    const matched = trio
      .map((b) => pillars.find((p) => p.branchIndex === b))
      .filter((p): p is PillarData => Boolean(p));
    const trioNameVi = trio.map((b) => BRANCHES[b].name.vi).join("–");
    const trioNameEn = trio.map((b) => BRANCHES[b].name.en).join("–");
    if (matched.length === 3) {
      results.push({
        type: "branch_punishment",
        tone: "tension",
        positions: matched.map((p) => p.position),
        label: {
          vi: `Tam hình: ${trioNameVi}`,
          en: `Three Punishment: ${trioNameEn}`,
        },
      });
    } else if (matched.length === 2) {
      // Partial trio: flag the pair as a punishment (e.g., Wei-Xu within Chou-Xu-Wei).
      const [p1, p2] = matched;
      results.push({
        type: "branch_punishment",
        tone: "tension",
        positions: [p1.position, p2.position],
        label: {
          vi: `Tương hình: ${BRANCHES[p1.branchIndex].name.vi} – ${BRANCHES[p2.branchIndex].name.vi} (${trioNameVi})`,
          en: `Punishment: ${BRANCHES[p1.branchIndex].name.en} – ${BRANCHES[p2.branchIndex].name.en} (${trioNameEn})`,
        },
      });
    }
  }

  return results;
}

// Exact 22 Shen Sha rules ported directly from jinchenma94/bazi-skill pai_pan.py.
function computeShenSha(
  yearPillar: PillarData,
  monthPillar: PillarData,
  dayPillar: PillarData,
  hourPillar: PillarData | null,
  gender: Gender,
): ShenShaHit[] {
  const allPillars: PillarData[] = hourPillar
    ? [yearPillar, monthPillar, dayPillar, hourPillar]
    : [yearPillar, monthPillar, dayPillar];
  const mdhPillars: PillarData[] = hourPillar
    ? [monthPillar, dayPillar, hourPillar]
    : [monthPillar, dayPillar];

  const yg = yearPillar.stemIndex;
  const yz = yearPillar.branchIndex;
  const mz = monthPillar.branchIndex;
  const dg = dayPillar.stemIndex;
  const dz = dayPillar.branchIndex;

  const hits: ShenShaHit[] = [];

  const matchBranches = (targets: number[], list = allPillars): PillarPosition[] => {
    const set = new Set(targets);
    return list.filter((p) => set.has(p.branchIndex)).map((p) => p.position);
  };
  const matchStems = (targets: number[], list = allPillars): PillarPosition[] => {
    const set = new Set(targets);
    return list.filter((p) => set.has(p.stemIndex)).map((p) => p.position);
  };
  const addHit = (id: string, positions: PillarPosition[]) => {
    if (positions.length > 0) {
      hits.push({
        id,
        category: SHEN_SHA_META[id].category,
        positions,
      });
    }
  };

  // Tianyi Nobleman (Year or Day Stem -> Branch).
  const TIANYI: number[][] = [
    [1, 7],       // Jia
    [0, 8],       // Yi
    [11, 9],      // Bing
    [11, 9],      // Ding
    [1, 7],       // Wu
    [0, 8],       // Ji
    [1, 7, 2, 6], // Geng (union of classical mnemonics per bazi-skill)
    [2, 6],       // Xin
    [3, 5],       // Ren
    [3, 5],       // Gui
  ];
  addHit("tianyi", matchBranches([...TIANYI[yg], ...TIANYI[dg]]));

  // Tiande (Month Branch -> Stem or Branch).
  const TIANDE: Array<{ kind: "stem" | "branch"; idx: number }> = [
    { kind: "stem", idx: 5 },   // Zi -> Ji
    { kind: "stem", idx: 6 },   // Chou -> Geng
    { kind: "stem", idx: 3 },   // Yin -> Ding
    { kind: "branch", idx: 8 }, // Mao -> Shen
    { kind: "stem", idx: 8 },   // Chen -> Ren
    { kind: "stem", idx: 7 },   // Si -> Xin
    { kind: "branch", idx: 11 },// Wu -> Hai
    { kind: "stem", idx: 0 },   // Wei -> Jia
    { kind: "stem", idx: 9 },   // Shen -> Gui
    { kind: "branch", idx: 2 }, // You -> Yin
    { kind: "stem", idx: 2 },   // Xu -> Bing
    { kind: "stem", idx: 1 },   // Hai -> Yi
  ];
  const td = TIANDE[mz];
  addHit(
    "tiande",
    td.kind === "stem" ? matchStems([td.idx]) : matchBranches([td.idx]),
  );

  // Guoyin Seal (Year or Day Stem -> Branch).
  const GUOYIN = [10, 11, 1, 2, 1, 2, 4, 5, 7, 8];
  addHit("guoyin", matchBranches([GUOYIN[yg], GUOYIN[dg]]));

  // Kuigang (Day Pillar is Geng Chen, Geng Xu, Ren Chen, or Wu Xu).
  const KUIGANG: Array<[number, number]> = [[6, 4], [6, 10], [8, 4], [4, 10]];
  if (KUIGANG.some(([s, b]) => s === dg && b === dz)) {
    addHit("kuigang", ["day"]);
  }

  // Yuede (Month Branch Three Harmony -> Stem).
  const YUEDE: number[] = [8, 6, 2, 0, 8, 6, 2, 0, 8, 6, 2, 0];
  addHit("yuede", matchStems([YUEDE[mz]]));

  // Wenchang, Xuetang, Ciguan.
  const WENCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  const XUETANG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
  const CIGUAN = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  addHit("wenchang", matchBranches([WENCHANG[yg], WENCHANG[dg]]));
  addHit("xuetang", matchBranches([XUETANG[dg]]));
  addHit("ciguan", matchBranches([CIGUAN[dg]]));

  // Three Harmony derived stars (Year or Day Branch).
  // Group: 0=Water(Shen/Zi/Chen), 1=Wood(Hai/Mao/Wei), 2=Fire(Yin/Wu/Xu), 3=Metal(Si/You/Chou).
  const SANHE_GROUP = [0, 3, 2, 1, 0, 3, 2, 1, 0, 3, 2, 1];
  const sanheTargets = (table: [number, number, number, number]) => [
    table[SANHE_GROUP[yz]],
    table[SANHE_GROUP[dz]],
  ];

  addHit("jiangxing", matchBranches(sanheTargets([0, 3, 6, 9])));
  addHit("huagai", matchBranches(sanheTargets([4, 7, 10, 1])));
  addHit("yima", matchBranches(sanheTargets([2, 5, 8, 11])));

  // Tianyi (Heavenly Doctor): previous branch of month branch.
  addHit("tianyi_doctor", matchBranches([mod(mz - 1, 12)]));

  // Lushen (same as Ciguan), Jinyu, Yangren.
  const JINYU = [4, 5, 7, 8, 7, 8, 10, 11, 1, 2];
  const YANGREN = [3, 2, 6, 5, 6, 5, 9, 0, 0, 11];
  addHit("lushen", matchBranches([CIGUAN[dg]]));
  addHit("jinyu", matchBranches([JINYU[dg]]));
  addHit("yangren", matchBranches([YANGREN[dg]]));

  addHit("jiesha", matchBranches(sanheTargets([5, 8, 11, 2])));
  addHit("zaisha", matchBranches(sanheTargets([6, 9, 0, 3])));
  addHit("wangshen", matchBranches(sanheTargets([11, 2, 5, 8])));
  addHit("taohua", matchBranches(sanheTargets([9, 0, 3, 6])));

  // Guchen & Guasu (Year Branch).
  const GUCHEN = [2, 2, 5, 5, 5, 8, 8, 8, 11, 11, 11, 2];
  const GUASU = [10, 10, 1, 1, 1, 4, 4, 4, 7, 7, 7, 10];
  addHit("guchen", matchBranches([GUCHEN[yz]]));
  addHit("guasu", matchBranches([GUASU[yz]]));

  // Kongwang (Day Pillar void).
  addHit("kongwang", matchBranches(getVoidBranches(dg, dz)));

  // Yuanchen (Year Branch + Yang/Yin Gender, checked on Month/Day/Hour branches).
  const yangYear = yg % 2 === 0;
  const forward = yangYear === (gender === "male");
  const YUANCHEN_FWD = [7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6];
  const YUANCHEN_REV = [5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4];
  addHit(
    "yuanchen",
    matchBranches([forward ? YUANCHEN_FWD[yz] : YUANCHEN_REV[yz]], mdhPillars),
  );

  // Xueren (Month Branch).
  const XUEREN = [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3];
  addHit("xueren", matchBranches([XUEREN[mz]]));

  return hits;
}

function qiyunFromDays(days: number): { years: number; months: number } {
  const absDays = Math.abs(days);
  const whole = Math.floor(absDays);
  const frac = absDays - whole;
  let years = Math.floor(whole / 3);
  const rem = whole % 3;
  let months = rem * 4 + Math.round(frac * 4);
  if (months >= 12) {
    years += Math.floor(months / 12);
    months %= 12;
  }
  return { years, months };
}

function buildAnnualPillars(
  startYear: number,
  endYear: number,
  birthSolarYear: number,
  dayStemIndex: number,
): AnnualPillar[] {
  const list: AnnualPillar[] = [];
  for (let y = startYear; y <= endYear; y++) {
    const gz = yearGzIndex(y);
    const stemIndex = gz % 10;
    const branchIndex = gz % 12;
    list.push({
      year: y,
      age: y - birthSolarYear + 1, // East Asian nominal age
      stemIndex,
      branchIndex,
      tenGod: getTenGod(dayStemIndex, stemIndex),
    });
  }
  return list;
}

export function calculateBaziChart(input: BaziInput): BaziChartResult {
  const tzOffsetHours = input.tzOffsetHours ?? 7;
  const warnings: WarningCode[] = [];

  // 1. Resolve solar and lunar dates.
  let solarDate: CivilDate;
  let lunarDate: LunarDate;
  if (input.calendarType === "lunar") {
    solarDate = lunarToSolar(
      input.year,
      input.month,
      input.day,
      Boolean(input.isLeapMonth),
      tzOffsetHours,
    );
    lunarDate = {
      year: input.year,
      month: input.month,
      day: input.day,
      isLeap: Boolean(input.isLeapMonth),
    };
  } else {
    solarDate = { year: input.year, month: input.month, day: input.day };
    lunarDate = solarToLunar(
      solarDate.year,
      solarDate.month,
      solarDate.day,
      tzOffsetHours,
    );
  }

  // 2. Resolve birth clock time & shichen.
  let hour: number | null = null;
  let minute: number | null = null;
  let shichenIndex: number | null = null;
  let calcHour = 12;
  let calcMinute = 0;

  if (input.timeMode === "exact") {
    hour = input.hour ?? 12;
    minute = input.minute ?? 0;
    calcHour = hour;
    calcMinute = minute;
    shichenIndex = hourToShichenIndex(hour);
    if (isNearShichenBoundary(hour, minute)) {
      warnings.push("near_hour_boundary");
    }
  } else if (input.timeMode === "shichen") {
    shichenIndex = input.shichenIndex ?? 6;
    calcHour = BRANCHES[shichenIndex].midHour;
    calcMinute = 0;
  } else {
    warnings.push("unknown_hour");
  }

  const birthUtcMs = localToUtcMs(
    solarDate.year,
    solarDate.month,
    solarDate.day,
    calcHour,
    calcMinute,
    0,
    tzOffsetHours,
  );

  // 3. Year Pillar (exact Lichun boundary).
  const lichunUtcMs = solarTermUtcMs(solarDate.year, 315);
  const baziYear = birthUtcMs >= lichunUtcMs ? solarDate.year : solarDate.year - 1;
  const yGz = yearGzIndex(baziYear);
  const yearStem = yGz % 10;
  const yearBranch = yGz % 12;

  // 4. Month Pillar (12 Jie solar terms + Five Tiger Escaping).
  const jieEvents = jieEventsAround(solarDate.year, tzOffsetHours);
  let currentJie = jieEvents[0];
  let nextJie = jieEvents[jieEvents.length - 1];
  for (let i = 0; i < jieEvents.length; i++) {
    if (jieEvents[i].utcMs <= birthUtcMs) {
      currentJie = jieEvents[i];
    } else {
      nextJie = jieEvents[i];
      break;
    }
  }
  const monthBranch = currentJie.branchIndex;
  const monthStep = mod(monthBranch - 2, 12);
  const monthStem = mod(MONTH_STEM_YIN[yearStem] + monthStep, 10);

  // 5. Day Pillar (Early / Late Zi hour boundary at 23:00).
  let dayUsedDate = solarDate;
  let zishiType: ZishiType = "none";
  if (input.timeMode === "exact" && hour !== null) {
    if (hour >= 23) {
      dayUsedDate = addDaysToCivilDate(solarDate, 1);
      zishiType = "late";
      warnings.push("late_zi_next_day");
    } else if (hour === 0) {
      zishiType = "early";
    }
  } else if (input.timeMode === "shichen" && shichenIndex === 0) {
    zishiType = "early";
    warnings.push("early_zi_assumed");
  }
  const dGz = dayGzIndex(dayUsedDate.year, dayUsedDate.month, dayUsedDate.day);
  const dayStem = dGz % 10;
  const dayBranch = dGz % 12;

  // 6. Hour Pillar (Five Rat Escaping).
  let hourPillar: PillarData | null = null;
  if (shichenIndex !== null) {
    const hourStem = mod(HOUR_STEM_ZI[dayStem] + shichenIndex, 10);
    hourPillar = buildPillar("hour", hourStem, shichenIndex, dayStem);
  }

  const yearPillar = buildPillar("year", yearStem, yearBranch, dayStem);
  const monthPillar = buildPillar("month", monthStem, monthBranch, dayStem);
  const dayPillar = buildPillar("day", dayStem, dayBranch, dayStem);

  const activePillars = hourPillar
    ? [yearPillar, monthPillar, dayPillar, hourPillar]
    : [yearPillar, monthPillar, dayPillar];

  // 7. Boundary warnings (within 24 hours of Jie or Lichun).
  const DAY_MS = 86_400_000;
  if (
    Math.abs(birthUtcMs - currentJie.utcMs) <= DAY_MS ||
    Math.abs(birthUtcMs - nextJie.utcMs) <= DAY_MS
  ) {
    warnings.push("near_solar_term");
  }
  for (const checkYear of [solarDate.year - 1, solarDate.year, solarDate.year + 1]) {
    if (Math.abs(birthUtcMs - solarTermUtcMs(checkYear, 315)) <= DAY_MS) {
      warnings.push("near_lichun");
      break;
    }
  }

  // 8. Polarity & Luck Cycles (Da Yun + Liu Nian).
  const yangYear = yearStem % 2 === 0;
  const forward = input.gender === "male" ? yangYear : !yangYear;
  const polarityLabel: BilingualText =
    input.gender === "male"
      ? yangYear
        ? { vi: "Dương Nam", en: "Yang Male" }
        : { vi: "Âm Nam", en: "Yin Male" }
      : yangYear
        ? { vi: "Dương Nữ", en: "Yang Female" }
        : { vi: "Âm Nữ", en: "Yin Female" };

  const targetJieMs = forward ? nextJie.utcMs : currentJie.utcMs;
  const diffDays = Math.abs(targetJieMs - birthUtcMs) / DAY_MS;
  const { years: startAgeYears, months: startAgeMonths } = qiyunFromDays(diffDays);

  // Luck start uses nominal age (tuoi mu): age 1 = birth year, so the first cycle
  // begins in year (birthYear + startAgeYears - 1), at birth month + startAgeMonths.
  const rawStartMonth = solarDate.month + startAgeMonths;
  const monthCarry = rawStartMonth > 12 ? 1 : 0;
  const startMonth = rawStartMonth > 12 ? rawStartMonth - 12 : rawStartMonth;
  const firstLuckYear = Math.max(
    solarDate.year,
    solarDate.year + startAgeYears - 1 + monthCarry,
  );
  const firstLuckAge = firstLuckYear - solarDate.year + 1;

  const steps: LuckCycleStep[] = [];

  if (firstLuckYear > solarDate.year) {
    const preEndYear = firstLuckYear - 1;
    steps.push({
      index: 0,
      isPreLuck: true,
      startAge: 1,
      endAge: preEndYear - solarDate.year + 1,
      startYear: solarDate.year,
      endYear: preEndYear,
      stemIndex: monthStem,
      branchIndex: monthBranch,
      tenGod: getTenGod(dayStem, monthStem),
      naYinIndex: monthPillar.naYinIndex,
      lifeStageIndex: getLifeStageIndex(dayStem, monthBranch),
      annualPillars: buildAnnualPillars(
        solarDate.year,
        preEndYear,
        solarDate.year,
        dayStem,
      ),
    });
  }

  const delta = forward ? 1 : -1;
  let curStem = monthStem;
  let curBranch = monthBranch;
  for (let stepIdx = 1; stepIdx <= 8; stepIdx++) {
    curStem = mod(curStem + delta, 10);
    curBranch = mod(curBranch + delta, 12);
    const startAge = firstLuckAge + (stepIdx - 1) * 10;
    const endAge = startAge + 9;
    const startYear = firstLuckYear + (stepIdx - 1) * 10;
    const endYear = startYear + 9;
    const gz = gzIndexFromPair(curStem, curBranch);

    steps.push({
      index: stepIdx,
      isPreLuck: false,
      startAge,
      endAge,
      startYear,
      endYear,
      stemIndex: curStem,
      branchIndex: curBranch,
      tenGod: getTenGod(dayStem, curStem),
      naYinIndex: Math.floor(gz / 2),
      lifeStageIndex: getLifeStageIndex(dayStem, curBranch),
      annualPillars: buildAnnualPillars(
        startYear,
        endYear,
        solarDate.year,
        dayStem,
      ),
    });
  }

  // 9. Elements, Day Master strength, Interactions, and Shen Sha.
  const { elements, dayMaster } = computeElementsAndDayMaster(
    activePillars,
    dayStem,
  );
  const interactions = computeInteractions(activePillars);
  const shenSha = computeShenSha(
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    input.gender,
  );

  // Deduplicate warnings while preserving order.
  const uniqueWarnings = Array.from(new Set(warnings));

  return {
    name: input.name?.trim() || "",
    gender: input.gender,
    tzOffsetHours,
    solarDate,
    lunarDate,
    timeMode: input.timeMode,
    hour,
    minute,
    shichenIndex,
    zishiType,
    polarityLabel,
    solarTermIndex: currentJie.termIndex,
    lichunLocal: utcMsToLocal(lichunUtcMs, tzOffsetHours),
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    voidBranches: getVoidBranches(dayStem, dayBranch),
    elements,
    dayMaster,
    interactions,
    shenSha,
    luckCycles: {
      forward,
      qiyunDays: diffDays,
      startAgeYears,
      startAgeMonths,
      startMonth,
      steps,
    },
    warnings: uniqueWarnings,
  };
}

export {
  BRANCHES,
  JIE_TERMS,
  LIFE_STAGES,
  NA_YIN_LIST,
  SHEN_SHA_META,
  STEMS,
  TEN_GODS,
} from "./constants";
