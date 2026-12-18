import {
  BRANCHES,
  NA_YIN_LIST,
  SHEN_SHA_META,
  STEMS,
  type BaziChartResult,
  type PillarData,
} from "@/lib/bazi/engine";
import type { PillarPosition } from "@/lib/bazi/constants";
import {
  ELEMENT_COLOR_VAR,
  ELEMENT_LEGEND_ORDER,
  ELEMENT_SHORT_NAME,
  TEN_GOD_MINI,
  getBaziLabels,
  shortStarName,
} from "@/lib/bazi/labels";
import type { Locale } from "@/lib/i18n";

interface BaziChartSheetProps {
  chart: BaziChartResult;
  locale: Locale;
  currentYear: number;
  /** Poster mode renders the brand header and credit line for PNG export. */
  poster?: boolean;
}

const PILLAR_KEYS: PillarPosition[] = ["year", "month", "day", "hour"];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function colorOf(kind: "stem" | "branch", index: number): string {
  const element = kind === "stem" ? STEMS[index].element : BRANCHES[index].element;
  return ELEMENT_COLOR_VAR[element];
}

/**
 * Four Pillars sheet laid out like a classical chart (rows: solar date, main star,
 * pillars, hidden stems, sub stars, symbolic stars) followed by the luck grid.
 * Sizing uses container queries so the same markup fits phones and the wide PNG poster.
 */
export function BaziChartSheet({ chart, locale, currentYear, poster = false }: BaziChartSheetProps) {
  const L = getBaziLabels(locale);
  const pillars: Record<PillarPosition, PillarData | null> = chart.pillars;

  const timeStr =
    chart.timeMode === "exact" && chart.hour !== null && chart.minute !== null
      ? `${pad2(chart.hour)}:${pad2(chart.minute)}`
      : chart.timeMode === "shichen" && chart.shichenIndex !== null
        ? BRANCHES[chart.shichenIndex].name[locale]
        : "";
  const solarStr = `${pad2(chart.solarDate.day)}/${pad2(chart.solarDate.month)}/${chart.solarDate.year}`;
  const lunarStr = `${pad2(chart.lunarDate.day)}/${pad2(chart.lunarDate.month)}${
    chart.lunarDate.isLeap ? ` ${L.leapSuffix}` : ""
  }/${chart.lunarDate.year}`;

  const solarCells: Record<PillarPosition, string> = {
    year: String(chart.solarDate.year),
    month: pad2(chart.solarDate.month),
    day: pad2(chart.solarDate.day),
    hour: timeStr || "—",
  };

  const starsByPillar = (pos: PillarPosition) =>
    chart.shenSha
      .filter((hit) => hit.positions.includes(pos))
      .sort((a, b) => Number(b.category === "auspicious") - Number(a.category === "auspicious"));

  const luckSteps = chart.luckCycles.steps.filter((s) => !s.isPreLuck);
  const labelCell =
    "border-r border-[var(--border)] bg-[var(--surface-muted)] px-1 py-2 text-center text-[10px] leading-tight font-bold tracking-wide text-[var(--muted)] uppercase @xl:px-2 @xl:text-[12px] @3xl:text-[13px]";
  const dayTint = (pos: PillarPosition) => (pos === "day" ? "bg-[var(--jade-soft)]/35" : "");

  return (
    <div className="@container space-y-5">
      {/* Header: identity and element legend */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
        <div className="flex flex-col gap-3 px-4 py-4 @2xl:flex-row @2xl:items-start @2xl:justify-between @2xl:px-6 @2xl:py-5">
          <div className="min-w-0">
            <h2 className="font-serif text-[22px] leading-tight font-bold tracking-wide text-[var(--ink)] uppercase @2xl:text-[28px]">
              {L.chartTitle}
            </h2>
            <p className="mt-1 text-[12px] text-[var(--muted)] @2xl:text-[13px]">
              {poster ? L.posterCredit : locale === "vi" ? "Bát Tự Vương Giả" : "Vuong Gia Bazi"}
            </p>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px] @2xl:min-w-[340px] @2xl:text-[14px]">
            {chart.name && (
              <>
                <dt className="font-semibold text-[var(--muted)]">{L.fullNameLabel}:</dt>
                <dd className="font-semibold text-[var(--ink)]">{chart.name}</dd>
              </>
            )}
            <dt className="font-semibold text-[var(--muted)]">{L.genderShort}:</dt>
            <dd className="text-[var(--ink)]">{chart.polarityLabel[locale]}</dd>
            <dt className="font-semibold text-[var(--muted)]">{L.solarShort}:</dt>
            <dd className="font-medium text-[var(--cinnabar)]">
              {timeStr ? `${timeStr} ` : ""}
              {solarStr}
            </dd>
            <dt className="font-semibold text-[var(--muted)]">{L.lunarShort}:</dt>
            <dd className="font-medium text-[var(--jade)]">
              {timeStr ? `${timeStr} ` : ""}
              {lunarStr}
            </dd>
            <dt className="font-semibold text-[var(--muted)]">{L.naYinLabel}:</dt>
            <dd className="text-[var(--ink)]">
              {NA_YIN_LIST[chart.pillars.year.naYinIndex].name[locale]}
            </dd>
          </dl>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 border-t border-[var(--border)] px-4 py-2 text-[12px] text-[var(--muted)] @2xl:px-6">
          {ELEMENT_LEGEND_ORDER.map((el) => (
            <span key={el} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: ELEMENT_COLOR_VAR[el] }} />
              {ELEMENT_SHORT_NAME[el][locale]}
            </span>
          ))}
        </div>
      </section>

      {/* Four Pillars table */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
        <table className="w-full table-fixed border-collapse text-center">
          <colgroup>
            <col className="w-[50px] @xl:w-[92px] @3xl:w-[120px]" />
            <col />
            <col />
            <col />
            <col />
          </colgroup>
          <tbody className="divide-y divide-[var(--border)]">
            <tr>
              <th scope="row" className={labelCell}>{L.rowSolar}</th>
              {PILLAR_KEYS.map((pos) => (
                <td key={pos} className={`px-1 py-2.5 text-[13px] font-medium text-[var(--ink)] @xl:text-[15px] ${dayTint(pos)}`}>
                  {solarCells[pos]}
                </td>
              ))}
            </tr>

            <tr>
              <th scope="row" className={labelCell}>{L.rowTenGod}</th>
              {PILLAR_KEYS.map((pos) => {
                const data = pillars[pos];
                return (
                  <td
                    key={pos}
                    className={`px-1 py-2.5 text-[11.5px] font-bold tracking-wide uppercase @xl:text-[14px] ${dayTint(pos)} ${
                      data?.tenGod === "self" ? "text-[var(--jade)]" : "text-[var(--ink)]"
                    }`}
                  >
                    {!data ? "—" : data.tenGod === "self" ? L.dayMasterBadge : TEN_GOD_MINI[data.tenGod][locale]}
                  </td>
                );
              })}
            </tr>

            <tr>
              <th scope="row" className={labelCell}>{L.rowBazi}</th>
              {PILLAR_KEYS.map((pos) => {
                const data = pillars[pos];
                return (
                  <td key={pos} className={`px-0.5 py-3 font-serif leading-tight font-bold uppercase @xl:py-4 ${dayTint(pos)}`}>
                    {!data ? (
                      <span className="text-[22px] text-[var(--muted)]">?</span>
                    ) : (
                      <>
                        <div className="text-[21px] @md:text-[24px] @xl:text-[30px] @3xl:text-[34px]" style={{ color: colorOf("stem", data.stemIndex) }}>
                          {STEMS[data.stemIndex].name[locale]}
                        </div>
                        <div className="mt-1 text-[21px] @md:text-[24px] @xl:text-[30px] @3xl:text-[34px]" style={{ color: colorOf("branch", data.branchIndex) }}>
                          {BRANCHES[data.branchIndex].name[locale]}
                        </div>
                      </>
                    )}
                  </td>
                );
              })}
            </tr>

            <tr>
              <th scope="row" className={labelCell}>{L.rowHidden}</th>
              {PILLAR_KEYS.map((pos) => {
                const data = pillars[pos];
                return (
                  <td key={pos} className={`px-1 py-2.5 ${dayTint(pos)}`}>
                    {!data ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[12px] font-medium @xl:text-[14.5px]">
                        {data.hiddenStems.map((hs) => (
                          <span key={`${hs.stemIndex}-${hs.tier}`} style={{ color: colorOf("stem", hs.stemIndex) }}>
                            {STEMS[hs.stemIndex].name[locale]}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>

            <tr>
              <th scope="row" className={labelCell}>{L.rowSubStars}</th>
              {PILLAR_KEYS.map((pos) => {
                const data = pillars[pos];
                return (
                  <td key={pos} className={`px-1 py-2.5 ${dayTint(pos)}`}>
                    {!data ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[11px] font-semibold tracking-wide text-[var(--ink)] uppercase @xl:text-[13px]">
                        {data.hiddenStems.map((hs) => (
                          <span key={`${hs.stemIndex}-${hs.tier}`}>{TEN_GOD_MINI[hs.tenGod][locale]}</span>
                        ))}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>

            <tr>
              <th scope="row" className={labelCell}>{L.rowShenSha}</th>
              {PILLAR_KEYS.map((pos) => {
                const stars = pillars[pos] ? starsByPillar(pos) : [];
                return (
                  <td key={pos} className={`px-1 py-2.5 align-middle ${dayTint(pos)}`}>
                    {stars.length === 0 ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <div
                        className={`grid gap-y-0.5 text-[10.5px] leading-snug @xl:text-[12.5px] ${
                          stars.length > 3 ? "@3xl:grid-cols-2 @3xl:gap-x-2 @3xl:text-left" : ""
                        }`}
                      >
                        {stars.map((hit) => (
                          <span
                            key={hit.id}
                            className={hit.category === "auspicious" ? "text-[var(--cinnabar)]" : "text-[var(--ink)]"}
                          >
                            {shortStarName(SHEN_SHA_META[hit.id].name[locale])}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </section>

      {/* Luck cycles with annual pillars */}
      <section className="space-y-3">
        <div>
          <h3 className="font-serif text-[18px] font-bold text-[var(--ink)] @2xl:text-[20px]">{L.luckTitle}</h3>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)] @2xl:text-[13.5px]">
            {L.qiyunFactor} = {chart.luckCycles.qiyunDays.toFixed(4)} · {L.startAgeLabel}{" "}
            {chart.luckCycles.startAgeYears} {L.yearUnit}
            {chart.luckCycles.startAgeMonths > 0 ? ` ${chart.luckCycles.startAgeMonths} ${L.monthUnit}` : ""} ·{" "}
            {L.luckDirection}: {chart.luckCycles.forward ? L.forward : L.reverse}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 @2xl:grid-cols-4 @2xl:gap-2.5">
          {luckSteps.map((step) => {
            const isCurrent = currentYear >= step.startYear && currentYear <= step.endYear;
            return (
              <div
                key={step.index}
                className={`overflow-hidden rounded-xl border bg-[var(--panel-body)] ${
                  isCurrent ? "border-2 border-[var(--cinnabar)]" : "border-[var(--border)]"
                }`}
              >
                <div className="border-b border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 leading-snug">
                  <div className="text-[13px] font-bold text-[var(--ink)] @2xl:text-[14px]">
                    {pad2(chart.luckCycles.startMonth)}/{step.startYear} -{" "}
                    <span className="text-[var(--cinnabar)]">
                      {step.startAge}
                      {L.ageSuffix}
                    </span>
                  </div>
                  <div className="text-[13px] font-bold @2xl:text-[14px]">
                    <span style={{ color: colorOf("stem", step.stemIndex) }}>{STEMS[step.stemIndex].name[locale]}</span>{" "}
                    <span style={{ color: colorOf("branch", step.branchIndex) }}>
                      {BRANCHES[step.branchIndex].name[locale]}
                    </span>
                    <span className="text-[var(--ink)]"> - {TEN_GOD_MINI[step.tenGod][locale]}</span>
                  </div>
                </div>
                <ul className={`py-1 text-[12px] @2xl:text-[13px] ${isCurrent ? "bg-[var(--el-kim)]/[0.07]" : ""}`}>
                  {step.annualPillars.map((ap) => (
                    <li
                      key={ap.year}
                      className={`flex items-center justify-between gap-1 px-2.5 py-[3px] ${
                        ap.year === currentYear ? "bg-[var(--el-kim)]/25 font-bold" : ""
                      }`}
                    >
                      <span className="truncate">
                        <span className="text-[var(--ink)]">{ap.year} - </span>
                        <span style={{ color: colorOf("stem", ap.stemIndex) }}>{STEMS[ap.stemIndex].name[locale]}</span>{" "}
                        <span style={{ color: colorOf("branch", ap.branchIndex) }}>
                          {BRANCHES[ap.branchIndex].name[locale]}
                        </span>
                      </span>
                      <span className="shrink-0 text-[var(--muted)]">{TEN_GOD_MINI[ap.tenGod][locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
