// Astronomical solar terms (Meeus AA Ch. 25) and lunar calendar (Meeus AA Ch. 49).
// Ported from jinchenma94/bazi-skill and generalized for Vietnam timezone (UTC+7).

import { JIE_TERMS } from "./constants";

const J2000 = 2451545.0;
const UNIX_JD = 2440587.5; // 1970-01-01 00:00:00 UTC
const MS_PER_DAY = 86_400_000;
const DEG2RAD = Math.PI / 180;

const ZHONGQI_LONGS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export interface CivilDate {
  year: number;
  month: number;
  day: number;
}

export interface LocalDateTime extends CivilDate {
  hour: number;
  minute: number;
  second: number;
}

export interface LunarDate {
  year: number;
  month: number;
  day: number;
  isLeap: boolean;
}

export interface LunarMonthInfo {
  year: number;
  month: number;
  isLeap: boolean;
  startJdn: number;
  startDate: CivilDate;
  days: number;
  shuoJd: number;
}

export interface JieEvent {
  utcMs: number;
  local: LocalDateTime;
  longitude: number;
  branchIndex: number;
  termIndex: number;
  year: number;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

// Espenak/Meeus Delta-T polynomial (TT - UTC in seconds), accurate to <1 min for 1900-2100.
export function deltaTSeconds(year: number): number {
  const y = year;
  const t = y - 2000.0;
  if (y < 1920) {
    const t1 = y - 1900.0;
    return -2.79 + 1.494119 * t1 - 0.0598939 * t1 ** 2 + 0.0061966 * t1 ** 3 - 0.000197 * t1 ** 4;
  }
  if (y < 1941) {
    const t1 = y - 1920.0;
    return 21.2 + 0.84493 * t1 - 0.0761 * t1 ** 2 + 0.0020936 * t1 ** 3;
  }
  if (y < 1961) {
    const t1 = y - 1950.0;
    return 29.07 + 0.407 * t1 - (t1 ** 2) / 233.0 + (t1 ** 3) / 2547.0;
  }
  if (y < 1986) {
    const t1 = y - 1975.0;
    return 45.45 + 1.067 * t1 - (t1 ** 2) / 260.0 - (t1 ** 3) / 718.0;
  }
  if (y < 2005) {
    const t1 = y - 2000.0;
    return (
      63.86 +
      0.3345 * t1 -
      0.060374 * t1 ** 2 +
      0.0017275 * t1 ** 3 +
      0.000651814 * t1 ** 4 +
      0.00002373599 * t1 ** 5
    );
  }
  if (y < 2050) {
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  return -20.0 + 32.0 * ((y - 1820.0) / 100.0) ** 2 - 0.5628 * (2150.0 - y);
}

// Gregorian Julian Day Number (integer noon JDN).
export function jdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function jdnToCivilDate(jdNum: number): CivilDate {
  const a = jdNum + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

export function addDaysToCivilDate(date: CivilDate, deltaDays: number): CivilDate {
  return jdnToCivilDate(jdn(date.year, date.month, date.day) + deltaDays);
}

export function daysInSolarMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function localToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0,
  tzOffsetHours = 7,
): number {
  return (
    Date.UTC(year, month - 1, day, hour, minute, second) -
    tzOffsetHours * 3600 * 1000
  );
}

export function utcMsToLocal(utcMs: number, tzOffsetHours = 7): LocalDateTime {
  const shifted = new Date(utcMs + tzOffsetHours * 3600 * 1000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
  };
}

export function jdTtToUtcMs(jdTt: number): number {
  const year = 2000.0 + (jdTt - J2000) / 365.242189;
  const utcJd = jdTt - deltaTSeconds(year) / 86400.0;
  return (utcJd - UNIX_JD) * MS_PER_DAY;
}

// Apparent solar longitude in degrees (Meeus AA Ch. 25).
export function sunApparentLongitude(jdTt: number): number {
  const T = (jdTt - J2000) / 36525.0;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const mr = M * DEG2RAD;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2.0 * mr) +
    0.000289 * Math.sin(3.0 * mr);
  const omega = 125.04 - 1934.136 * T;
  const lam = L0 + C - 0.00569 - 0.00478 * Math.sin(omega * DEG2RAD);
  return mod(lam, 360.0);
}

function lonDelta(actual: number, target: number): number {
  return mod(actual - target + 180.0, 360.0) - 180.0;
}

const solarTermCache = new Map<string, number>();

// Exact TT Julian Day when apparent solar longitude reaches `longitude` in `year`.
export function solarTermJd(year: number, longitude: number): number {
  const lon = mod(longitude, 360.0);
  const key = `${year}:${lon}`;
  const cached = solarTermCache.get(key);
  if (cached !== undefined) return cached;

  const deltaLon = mod(lon - 280.46646, 360.0);
  const jd0 = J2000 + (year - 2000) * 365.242189 + deltaLon / 0.98564736;
  let lo = jd0 - 8.0;
  let hi = jd0 + 8.0;
  for (let i = 0; i < 52; i++) {
    const mid = (lo + hi) / 2.0;
    if (lonDelta(sunApparentLongitude(mid), lon) < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const result = (lo + hi) / 2.0;
  solarTermCache.set(key, result);
  return result;
}

export function solarTermUtcMs(year: number, longitude: number): number {
  return jdTtToUtcMs(solarTermJd(year, longitude));
}

export function jieEventsAround(year: number, tzOffsetHours = 7): JieEvent[] {
  const events: JieEvent[] = [];
  for (const y of [year - 1, year, year + 1]) {
    JIE_TERMS.forEach((term, termIndex) => {
      const utcMs = solarTermUtcMs(y, term.longitude);
      events.push({
        utcMs,
        local: utcMsToLocal(utcMs, tzOffsetHours),
        longitude: term.longitude,
        branchIndex: term.branchIndex,
        termIndex,
        year: y,
      });
    });
  }
  events.sort((a, b) => a.utcMs - b.utcMs);
  return events;
}

// New Moon JDE (Meeus AA Ch. 49), precision ~1-2 minutes.
export function newMoonJde(k: number): number {
  const T = k / 1236.85;
  let jde =
    2451550.09766 +
    29.530588861 * k +
    0.00015437 * T * T -
    0.00000015 * T ** 3 +
    0.00000000073 * T ** 4;

  const E = 1.0 - 0.002516 * T - 0.0000074 * T * T;
  const M =
    (2.5534 + 29.1053567 * k - 0.0000014 * T * T - 0.00000011 * T ** 3) *
    DEG2RAD;
  const Mp =
    (201.5643 +
      385.81693528 * k +
      0.0107582 * T * T +
      0.00001238 * T ** 3 -
      0.000000058 * T ** 4) *
    DEG2RAD;
  const F =
    (160.7108 +
      390.67050284 * k -
      0.0016118 * T * T -
      0.00000227 * T ** 3 +
      0.000000011 * T ** 4) *
    DEG2RAD;
  const omega =
    (124.7746 -
      1.56375588 * k +
      0.0020672 * T * T +
      0.00000215 * T ** 3) *
    DEG2RAD;

  const args = [
    Mp,
    M,
    2 * Mp,
    2 * F,
    Mp - M,
    Mp + M,
    2 * M,
    Mp - 2 * F,
    Mp + 2 * F,
    2 * Mp + M,
    3 * Mp,
    M + 2 * F,
    M - 2 * F,
    2 * Mp - M,
    omega,
    Mp + 2 * M,
    2 * Mp - 2 * F,
    3 * M,
    Mp + M - 2 * F,
    2 * Mp + 2 * F,
    Mp + M + 2 * F,
    Mp - M + 2 * F,
    Mp - M - 2 * F,
    3 * Mp + M,
    4 * Mp,
  ];
  const coef = [
    -0.4072,
    0.17241 * E,
    0.01608,
    0.01039,
    0.00739 * E,
    -0.00514 * E,
    0.00208 * E * E,
    -0.00111,
    -0.00057,
    0.00056 * E,
    -0.00042,
    0.00042 * E,
    0.00038 * E,
    -0.00024 * E,
    -0.00017,
    -0.00007,
    0.00004,
    0.00004,
    0.00003,
    0.00003,
    -0.00003,
    0.00003,
    -0.00002,
    -0.00002,
    0.00002,
  ];
  for (let i = 0; i < args.length; i++) {
    jde += coef[i] * Math.sin(args[i]);
  }

  const A = [
    299.77 + 0.107408 * k - 0.009173 * T * T,
    251.88 + 0.016321 * k,
    251.83 + 26.651886 * k,
    349.42 + 36.412478 * k,
    84.66 + 18.206239 * k,
    141.74 + 53.303771 * k,
    207.14 + 2.453732 * k,
    154.84 + 7.30686 * k,
    34.52 + 27.261239 * k,
    207.19 + 0.121824 * k,
    291.34 + 1.844379 * k,
    161.72 + 24.198154 * k,
    239.56 + 25.513099 * k,
    331.55 + 3.592518 * k,
  ];
  const Ac = [325, 165, 164, 126, 110, 62, 60, 56, 47, 42, 40, 37, 35, 23];
  for (let i = 0; i < A.length; i++) {
    jde += Ac[i] * 1e-6 * Math.sin(A[i] * DEG2RAD);
  }
  return jde;
}

function lastNewMoonKOnOrBefore(jdTt: number): number {
  let k = Math.round((jdTt - 2451550.09766) / 29.530588861);
  while (newMoonJde(k) > jdTt) k -= 1;
  while (newMoonJde(k + 1) <= jdTt) k += 1;
  return k;
}

function zhongqiJds(year: number): number[] {
  const out: number[] = [];
  for (const y of [year - 1, year, year + 1]) {
    for (const lon of ZHONGQI_LONGS) {
      out.push(solarTermJd(y, lon));
    }
  }
  return out;
}

const lunarSegmentCache = new Map<string, LunarMonthInfo[]>();

// Lunar months from Winter Solstice month (month 11) of `dongzhiYear` to the next Winter Solstice.
export function lunarMonthsBetweenDongzhi(
  dongzhiYear: number,
  tzOffsetHours = 7,
): LunarMonthInfo[] {
  const key = `${dongzhiYear}:${tzOffsetHours}`;
  const cached = lunarSegmentCache.get(key);
  if (cached) return cached;

  const dz0 = solarTermJd(dongzhiYear, 270);
  const dz1 = solarTermJd(dongzhiYear + 1, 270);

  // Use local civil date comparison for Winter Solstice boundary in the target timezone.
  const dz0Local = utcMsToLocal(jdTtToUtcMs(dz0), tzOffsetHours);
  const dz0DateJdn = jdn(dz0Local.year, dz0Local.month, dz0Local.day);
  const dz1Local = utcMsToLocal(jdTtToUtcMs(dz1), tzOffsetHours);
  const dz1DateJdn = jdn(dz1Local.year, dz1Local.month, dz1Local.day);

  let k0 = lastNewMoonKOnOrBefore(dz0);
  while (
    (() => {
      const d = utcMsToLocal(jdTtToUtcMs(newMoonJde(k0)), tzOffsetHours);
      return jdn(d.year, d.month, d.day) > dz0DateJdn;
    })()
  ) {
    k0 -= 1;
  }
  while (
    (() => {
      const d = utcMsToLocal(jdTtToUtcMs(newMoonJde(k0 + 1)), tzOffsetHours);
      return jdn(d.year, d.month, d.day) <= dz0DateJdn;
    })()
  ) {
    k0 += 1;
  }

  let k1 = lastNewMoonKOnOrBefore(dz1);
  while (
    (() => {
      const d = utcMsToLocal(jdTtToUtcMs(newMoonJde(k1)), tzOffsetHours);
      return jdn(d.year, d.month, d.day) > dz1DateJdn;
    })()
  ) {
    k1 -= 1;
  }
  while (
    (() => {
      const d = utcMsToLocal(jdTtToUtcMs(newMoonJde(k1 + 1)), tzOffsetHours);
      return jdn(d.year, d.month, d.day) <= dz1DateJdn;
    })()
  ) {
    k1 += 1;
  }

  const moons: number[] = [];
  const moonJdns: number[] = [];
  for (let k = k0; k <= k1; k++) {
    const mJd = newMoonJde(k);
    moons.push(mJd);
    const loc = utcMsToLocal(jdTtToUtcMs(mJd), tzOffsetHours);
    moonJdns.push(jdn(loc.year, loc.month, loc.day));
  }

  const count = moons.length - 1;
  const zhongJdns = zhongqiJds(dongzhiYear).map((z) => {
    const loc = utcMsToLocal(jdTtToUtcMs(z), tzOffsetHours);
    return jdn(loc.year, loc.month, loc.day);
  });

  let leapIndex: number | null = null;
  if (count === 13) {
    for (let i = 0; i < count; i++) {
      const hasZhongqi = zhongJdns.some(
        (zj) => zj >= moonJdns[i] && zj < moonJdns[i + 1],
      );
      if (!hasZhongqi) {
        leapIndex = i;
        break;
      }
    }
  }

  const months: LunarMonthInfo[] = [];
  let monthNum = 11;
  let lunarYear = dongzhiYear;

  for (let i = 0; i < count; i++) {
    const isLeap = leapIndex !== null && i === leapIndex;
    if (i > 0 && !isLeap) {
      monthNum += 1;
      if (monthNum === 13) {
        monthNum = 1;
        lunarYear = dongzhiYear + 1;
      }
    }
    const startJdn = moonJdns[i];
    const nextJdn = moonJdns[i + 1];
    months.push({
      year: lunarYear,
      month: monthNum,
      isLeap,
      startJdn,
      startDate: jdnToCivilDate(startJdn),
      days: nextJdn - startJdn,
      shuoJd: moons[i],
    });
  }

  lunarSegmentCache.set(key, months);
  return months;
}

export function solarToLunar(
  year: number,
  month: number,
  day: number,
  tzOffsetHours = 7,
): LunarDate {
  const targetJdn = jdn(year, month, day);
  const candidates = [
    ...lunarMonthsBetweenDongzhi(year - 2, tzOffsetHours),
    ...lunarMonthsBetweenDongzhi(year - 1, tzOffsetHours),
    ...lunarMonthsBetweenDongzhi(year, tzOffsetHours),
  ];

  for (const info of candidates) {
    if (targetJdn >= info.startJdn && targetJdn < info.startJdn + info.days) {
      return {
        year: info.year,
        month: info.month,
        day: targetJdn - info.startJdn + 1,
        isLeap: info.isLeap,
      };
    }
  }

  throw new Error(`Unable to convert solar date ${year}-${month}-${day} to lunar.`);
}

export function getLunarMonthInfo(
  lunarYear: number,
  lunarMonth: number,
  isLeap = false,
  tzOffsetHours = 7,
): LunarMonthInfo | null {
  const months = [
    ...lunarMonthsBetweenDongzhi(lunarYear - 1, tzOffsetHours),
    ...lunarMonthsBetweenDongzhi(lunarYear, tzOffsetHours),
  ];
  return (
    months.find(
      (m) =>
        m.year === lunarYear &&
        m.month === lunarMonth &&
        m.isLeap === isLeap,
    ) ?? null
  );
}

export function getLeapMonthOfLunarYear(
  lunarYear: number,
  tzOffsetHours = 7,
): number | null {
  const months = [
    ...lunarMonthsBetweenDongzhi(lunarYear - 1, tzOffsetHours),
    ...lunarMonthsBetweenDongzhi(lunarYear, tzOffsetHours),
  ];
  const leap = months.find((m) => m.year === lunarYear && m.isLeap);
  return leap ? leap.month : null;
}

export function lunarToSolar(
  lunarYear: number,
  lunarMonth: number,
  lunarDay: number,
  isLeap = false,
  tzOffsetHours = 7,
): CivilDate {
  const info = getLunarMonthInfo(lunarYear, lunarMonth, isLeap, tzOffsetHours);
  if (!info) {
    throw new Error(
      isLeap
        ? `Lunar year ${lunarYear} does not have leap month ${lunarMonth}.`
        : `Lunar month ${lunarYear}-${lunarMonth} not found.`,
    );
  }
  if (lunarDay < 1 || lunarDay > info.days) {
    throw new Error(
      `Lunar ${lunarYear}-${lunarMonth}${isLeap ? " (leap)" : ""} only has ${info.days} days.`,
    );
  }
  return jdnToCivilDate(info.startJdn + lunarDay - 1);
}
