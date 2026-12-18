"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, Check, Download } from "lucide-react";
import { toPng } from "html-to-image";
import { useAuth } from "@/components/AuthProvider";
import { usePreferences } from "@/components/PreferencesProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSavedChart } from "@/lib/supabase/saved-charts";
import {
  BRANCHES,
  JIE_TERMS,
  LIFE_STAGES,
  NA_YIN_LIST,
  SHEN_SHA_META,
  STEMS,
  TEN_GODS,
  type BaziChartResult,
  type BaziInput,
  type PillarData,
} from "@/lib/bazi/engine";
import {
  ELEMENT_COLOR_VAR,
  ELEMENT_SHORT_NAME,
  PILLAR_LABELS,
  PILLAR_SHORT_LABELS,
  WARNING_MESSAGES,
  getBaziLabels,
} from "@/lib/bazi/labels";

interface BaziChartResultViewProps {
  chart: BaziChartResult;
  input?: BaziInput;
}

type DetailTab = "luck" | "interactions" | "shensha";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function getDefaultLuckIndex(chart: BaziChartResult, currentYear: number): number {
  const matchIdx = chart.luckCycles.steps.findIndex(
    (s) => currentYear >= s.startYear && currentYear <= s.endYear,
  );
  if (matchIdx >= 0) return matchIdx;
  const firstMain = chart.luckCycles.steps.findIndex((s) => !s.isPreLuck);
  return firstMain >= 0 ? firstMain : 0;
}

export function BaziChartResultView({ chart, input }: BaziChartResultViewProps) {
  const { locale, theme } = usePreferences();
  const { configured, user } = useAuth();
  const L = getBaziLabels(locale);
  const currentYear = new Date().getFullYear();

  const exportRef = useRef<HTMLDivElement>(null);
  const [exportStatus, setExportStatus] = useState<
    "idle" | "exporting" | "done" | "error"
  >("idle");
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [activeTab, setActiveTab] = useState<DetailTab>("luck");
  const [selectedLuckIdx, setSelectedLuckIdx] = useState<number>(() =>
    getDefaultLuckIndex(chart, new Date().getFullYear()),
  );

  // Guard index if chart length changed.
  const safeLuckIdx =
    selectedLuckIdx < chart.luckCycles.steps.length
      ? selectedLuckIdx
      : getDefaultLuckIndex(chart, currentYear);
  const activeLuckStep = chart.luckCycles.steps[safeLuckIdx];

  const solarStr = `${pad2(chart.solarDate.day)}/${pad2(chart.solarDate.month)}/${chart.solarDate.year}`;
  const lunarStr = `${pad2(chart.lunarDate.day)}/${pad2(chart.lunarDate.month)}${
    chart.lunarDate.isLeap ? ` ${L.leapSuffix}` : ""
  }/${chart.lunarDate.year}`;

  const timeStr =
    chart.timeMode === "exact" && chart.hour !== null && chart.minute !== null
      ? `${pad2(chart.hour)}:${pad2(chart.minute)} (${BRANCHES[chart.shichenIndex ?? 0].name[locale]})`
      : chart.timeMode === "shichen" && chart.shichenIndex !== null
        ? `${BRANCHES[chart.shichenIndex].name[locale]} (${BRANCHES[chart.shichenIndex].timeRange})`
        : L.timeUnknownValue;

  const pillarsOrdered: Array<{
    key: "year" | "month" | "day" | "hour";
    data: PillarData | null;
  }> = [
    { key: "year", data: chart.pillars.year },
    { key: "month", data: chart.pillars.month },
    { key: "day", data: chart.pillars.day },
    { key: "hour", data: chart.pillars.hour },
  ];

  const auspiciousStars = chart.shenSha.filter((s) => s.category === "auspicious");
  const otherStars = chart.shenSha.filter((s) => s.category !== "auspicious");

  const handleExportPng = async () => {
    if (!exportRef.current || exportStatus === "exporting") return;
    setExportStatus("exporting");
    try {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        await document.fonts.ready;
      }
      const bgColor = theme === "dark" ? "#1e2321" : "#f1efea";
      const pixelRatio = 2;
      const rawDataUrl = await toPng(exportRef.current, {
        cacheBust: true,
        pixelRatio,
        backgroundColor: bgColor,
      });

      // Add a crisp poster margin on canvas so html-to-image never clips the bottom edge.
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Image load failed"));
        img.src = rawDataUrl;
      });
      const pad = 24 * pixelRatio;
      const canvas = document.createElement("canvas");
      canvas.width = img.width + pad * 2;
      canvas.height = img.height + pad * 2;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, pad, pad);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => (result ? resolve(result) : reject(new Error("PNG blob creation failed"))),
          "image/png",
        );
      });

      const slug = chart.name
        ? chart.name
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
        : `${chart.solarDate.year}-${pad2(chart.solarDate.month)}-${pad2(chart.solarDate.day)}`;
      const filename = `bat-tu-vuong-gia-${slug || "export"}.png`;

      // Use Blob URL instead of data: URL so Android browsers/DownloadManager accept the download.
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.style.display = "none";
      link.download = filename;
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      setExportStatus("done");
      window.setTimeout(() => setExportStatus("idle"), 2000);
    } catch {
      setExportStatus("error");
      window.setTimeout(() => setExportStatus("idle"), 3000);
    }
  };

  const handleSaveChart = async () => {
    if (!input || !user || saveStatus === "saving" || saveStatus === "saved") {
      return;
    }
    setSaveStatus("saving");
    try {
      const supabase = createSupabaseBrowserClient();
      await createSavedChart(supabase, input, { chart });
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
      window.setTimeout(() => setSaveStatus("idle"), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-start justify-end gap-3">
        {configured && input && (
          user ? (
            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={() => void handleSaveChart()}
                disabled={saveStatus === "saving" || saveStatus === "saved"}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-[14px] font-semibold transition-colors disabled:opacity-75 ${
                  saveStatus === "saved"
                    ? "border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]"
                    : "border-[var(--border)] bg-[var(--panel-body)] text-[var(--ink)] hover:border-[var(--jade)]/60 hover:bg-[var(--surface-muted)]"
                }`}
              >
                {saveStatus === "saved" ? (
                  <Check className="h-4 w-4 text-[var(--jade)]" />
                ) : (
                  <Bookmark className="h-4 w-4 text-[var(--jade)]" />
                )}
                {saveStatus === "saving"
                  ? L.savingChart
                  : saveStatus === "saved"
                    ? L.savedChart
                    : L.saveChart}
              </button>
              {saveStatus === "error" && (
                <span className="text-[12px] text-[var(--cinnabar)]">
                  {L.saveError}
                </span>
              )}
            </div>
          ) : (
            <Link
              href="/tai-khoan"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel-body)] px-4 py-2 text-[14px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--jade)]/60 hover:bg-[var(--surface-muted)]"
            >
              <Bookmark className="h-4 w-4 text-[var(--muted)]" />
              {L.signInToSave}
            </Link>
          )
        )}
        <div className="flex flex-col items-end gap-1">
          <button
            type="button"
            onClick={handleExportPng}
            disabled={exportStatus === "exporting"}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-[14px] font-semibold transition-colors disabled:opacity-60 ${
              exportStatus === "done"
                ? "border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]"
                : "border-[var(--border)] bg-[var(--panel-body)] text-[var(--ink)] hover:border-[var(--jade)]/60 hover:bg-[var(--surface-muted)]"
            }`}
          >
            {exportStatus === "done" ? (
              <Check className="h-4 w-4 text-[var(--jade)]" />
            ) : (
              <Download className="h-4 w-4 text-[var(--jade)]" />
            )}
            {exportStatus === "exporting"
              ? L.exporting
              : exportStatus === "done"
                ? L.exported
                : L.exportPng}
          </button>
          {exportStatus === "error" && (
            <span className="text-[12px] text-[var(--cinnabar)]">
              {L.exportError}
            </span>
          )}
        </div>
      </div>

      {/* Boundary warnings if any */}
      {chart.warnings.length > 0 && (
        <div className="space-y-1.5 rounded-xl border-l-2 border-[var(--el-kim)] bg-[var(--surface-muted)] px-4 py-3 text-[13px] text-[var(--ink)]">
          <p className="font-semibold text-[var(--ink)]">{L.warningsTitle}</p>
          <ul className="space-y-1 text-[var(--muted)]">
            {chart.warnings.map((code) => (
              <li key={code}>• {WARNING_MESSAGES[code][locale]}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Exportable core chart (Four Pillars + Five Elements) */}
      <div
        ref={exportRef}
        className="space-y-5 rounded-2xl"
      >
        {/* Four Pillars Table */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
          {/* Chart Metadata Header (included in PNG export) */}
          <div className="space-y-2 border-b border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-3 text-[12px] sm:px-6 sm:py-3.5 sm:text-[13px]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)]/70 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-serif text-[14.5px] font-bold text-[var(--ink)] sm:text-[15.5px]">
                  {chart.name ? chart.name : L.chartTitle}
                </span>
                <span className="rounded-full bg-[var(--jade-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--jade)] sm:text-[11.5px]">
                  {chart.polarityLabel[locale]}
                </span>
              </div>
              <span className="text-[11.5px] font-medium text-[var(--muted)] sm:text-[12px]">
                {locale === "vi" ? "Bát Tự Vương Giả" : "Vuong Gia Bazi"}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--ink)]">
                <span>
                  <strong className="font-semibold text-[var(--muted)]">
                    {L.solarShort}:{" "}
                  </strong>
                  {solarStr} · {timeStr}
                </span>
                <span>
                  <strong className="font-semibold text-[var(--muted)]">
                    {L.lunarShort}:{" "}
                  </strong>
                  {lunarStr}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--muted)]">
                <span>
                  {L.termLabel}:{" "}
                  <strong className="font-semibold text-[var(--ink)]">
                    {JIE_TERMS[chart.solarTermIndex].name[locale]}
                  </strong>
                </span>
                <span>
                  {L.voidLabel}:{" "}
                  <strong className="font-semibold text-[var(--ink)]">
                    {BRANCHES[chart.voidBranches[0]].name[locale]} ·{" "}
                    {BRANCHES[chart.voidBranches[1]].name[locale]}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Pillars Grid (fits all 4 pillars cleanly on mobile without horizontal overflow) */}
          <table className="w-full table-fixed border-collapse text-center">
            <colgroup>
              <col className="w-[54px] sm:w-[116px]" />
              <col />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="border-b border-[var(--border)] text-[11px] font-semibold text-[var(--muted)] sm:text-[13px]">
                <th className="px-2 py-2 text-left font-semibold sm:px-4 sm:py-3">
                  {locale === "vi" ? "Tứ Trụ" : "Pillars"}
                </th>
                {pillarsOrdered.map(({ key }) => (
                  <th
                    key={key}
                    className={`px-1 py-2 font-semibold sm:px-3 sm:py-3 ${
                      key === "day"
                        ? "bg-[var(--jade-soft)]/55 text-[var(--jade)]"
                        : ""
                    }`}
                  >
                    <span className="sm:hidden">
                      {PILLAR_SHORT_LABELS[key][locale]}
                    </span>
                    <span className="hidden sm:inline">
                      {PILLAR_LABELS[key][locale]}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-[11px] sm:text-[14px]">
              <tr>
                <td className="px-2 py-2 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-3 sm:text-[13px]">
                  {L.rowTenGod}
                </td>
                {pillarsOrdered.map(({ key, data }) => (
                  <td
                    key={key}
                    className={`px-1 py-2 leading-tight font-semibold sm:px-3 sm:py-3 ${
                      key === "day" ? "bg-[var(--jade-soft)]/30" : ""
                    }`}
                  >
                    {!data ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : data.tenGod === "self" ? (
                      <span className="inline-block rounded-full bg-[var(--jade-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--jade)] sm:px-2.5 sm:text-[12px]">
                        {L.dayMasterBadge}
                      </span>
                    ) : (
                      <span className="text-[var(--ink)]">
                        {TEN_GODS[data.tenGod].short[locale]}
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-2 py-2.5 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-4 sm:text-[13px]">
                  {L.rowStem}
                </td>
                {pillarsOrdered.map(({ key, data }) => {
                  if (!data) {
                    return (
                      <td
                        key={key}
                        className="px-1 py-2.5 font-serif text-lg font-bold text-[var(--muted)] sm:px-3 sm:py-4 sm:text-xl"
                      >
                        ?
                      </td>
                    );
                  }
                  const stem = STEMS[data.stemIndex];
                  return (
                    <td
                      key={key}
                      className={`px-1 py-2.5 sm:px-3 sm:py-4 ${
                        key === "day" ? "bg-[var(--jade-soft)]/30" : ""
                      }`}
                    >
                      <div
                        className="font-serif text-[20px] leading-tight font-bold sm:text-[30px]"
                        style={{ color: ELEMENT_COLOR_VAR[stem.element] }}
                      >
                        {stem.name[locale]}
                      </div>
                      <div className="mt-0.5 text-[9.5px] leading-tight font-medium text-[var(--muted)] sm:mt-1 sm:text-[12px]">
                        {stem.polarity === "yang"
                          ? L.polarityYang
                          : L.polarityYin}{" "}
                        {ELEMENT_SHORT_NAME[stem.element][locale]}
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-2 py-2.5 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-4 sm:text-[13px]">
                  {L.rowBranch}
                </td>
                {pillarsOrdered.map(({ key, data }) => {
                  if (!data) {
                    return (
                      <td
                        key={key}
                        className="px-1 py-2.5 font-serif text-lg font-bold text-[var(--muted)] sm:px-3 sm:py-4 sm:text-xl"
                      >
                        ?
                      </td>
                    );
                  }
                  const branch = BRANCHES[data.branchIndex];
                  return (
                    <td
                      key={key}
                      className={`px-1 py-2.5 sm:px-3 sm:py-4 ${
                        key === "day" ? "bg-[var(--jade-soft)]/30" : ""
                      }`}
                    >
                      <div
                        className="font-serif text-[20px] leading-tight font-bold sm:text-[30px]"
                        style={{ color: ELEMENT_COLOR_VAR[branch.element] }}
                      >
                        {branch.name[locale]}
                      </div>
                      <div className="mt-0.5 text-[9.5px] leading-tight font-medium text-[var(--muted)] sm:mt-1 sm:text-[12px]">
                        {branch.polarity === "yang"
                          ? L.polarityYang
                          : L.polarityYin}{" "}
                        {ELEMENT_SHORT_NAME[branch.element][locale]}
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-2 py-2.5 text-left align-top text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-3.5 sm:text-[13px]">
                  {L.rowHidden}
                </td>
                {pillarsOrdered.map(({ key, data }) => (
                  <td
                    key={key}
                    className={`px-1 py-2.5 align-top sm:px-3 sm:py-3.5 ${
                      key === "day" ? "bg-[var(--jade-soft)]/30" : ""
                    }`}
                  >
                    {!data ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 sm:inline-flex sm:items-start sm:gap-1 sm:text-left">
                        {data.hiddenStems.map((hs) => {
                          const stem = STEMS[hs.stemIndex];
                          return (
                            <div
                              key={`${hs.stemIndex}-${hs.tier}`}
                              className="flex flex-col items-center leading-tight sm:flex-row sm:items-center sm:gap-1.5 sm:text-[12.5px]"
                            >
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className="hidden h-2 w-2 shrink-0 rounded-full sm:inline-block"
                                  style={{
                                    backgroundColor:
                                      ELEMENT_COLOR_VAR[stem.element],
                                  }}
                                />
                                <span
                                  className="text-[11px] font-semibold sm:text-[12.5px]"
                                  style={{
                                    color: ELEMENT_COLOR_VAR[stem.element],
                                  }}
                                >
                                  {stem.name[locale]}
                                </span>
                              </span>
                              <span className="text-[9.5px] text-[var(--muted)] sm:text-[12.5px]">
                                <span className="hidden sm:inline">· </span>
                                {TEN_GODS[hs.tenGod].short[locale]}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-2 py-2 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-3 sm:text-[13px]">
                  {L.rowNaYin}
                </td>
                {pillarsOrdered.map(({ key, data }) => {
                  if (!data) {
                    return (
                      <td
                        key={key}
                        className="px-1 py-2 text-[var(--muted)] sm:px-3 sm:py-3"
                      >
                        —
                      </td>
                    );
                  }
                  const ny = NA_YIN_LIST[data.naYinIndex];
                  return (
                    <td
                      key={key}
                      className={`px-1 py-2 text-[10px] leading-snug font-medium text-[var(--ink)] sm:px-3 sm:py-3 sm:text-[13px] ${
                        key === "day" ? "bg-[var(--jade-soft)]/30" : ""
                      }`}
                    >
                      <span className="inline-flex flex-col items-center gap-0.5 sm:flex-row sm:gap-1.5">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2"
                          style={{
                            backgroundColor: ELEMENT_COLOR_VAR[ny.element],
                          }}
                        />
                        <span>{ny.name[locale]}</span>
                      </span>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-2 py-2 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-3 sm:text-[13px]">
                  <span className="sm:hidden">
                    {locale === "vi" ? "Tr. Sinh" : "Stage"}
                  </span>
                  <span className="hidden sm:inline">{L.rowLifeStage}</span>
                </td>
                {pillarsOrdered.map(({ key, data }) => (
                  <td
                    key={key}
                    className={`px-1 py-2 text-[10.5px] leading-tight font-medium text-[var(--muted)] sm:px-3 sm:py-3 sm:text-[13px] ${
                      key === "day" ? "bg-[var(--jade-soft)]/30" : ""
                    }`}
                  >
                    {data ? LIFE_STAGES[data.lifeStageIndex].name[locale] : "—"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>

        {/* Five Elements Distribution & Day Master Overview */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
          <div className="flex flex-col justify-between gap-1 border-b border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3.5 sm:flex-row sm:items-center sm:px-6">
            <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
              {L.elementsTitle}
            </h3>
            <span className="text-[12.5px] text-[var(--muted)]">
              {L.elementsNote}
            </span>
          </div>

          <div className="grid gap-8 p-5 sm:p-6 md:grid-cols-2">
            {/* Bars */}
            <div className="space-y-3.5">
              {chart.elements.stats.map((stat) => (
                <div key={stat.element} className="space-y-1">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="inline-flex items-center gap-2 font-semibold text-[var(--ink)]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: ELEMENT_COLOR_VAR[stat.element],
                        }}
                      />
                      {ELEMENT_SHORT_NAME[stat.element][locale]}
                    </span>
                    <span className="text-[13px] text-[var(--muted)]">
                      {stat.visibleCount} {L.visibleUnit} ·{" "}
                      <strong className="font-semibold text-[var(--ink)]">
                        {stat.percentage.toFixed(1)}%
                      </strong>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(stat.percentage, stat.percentage > 0 ? 3 : 0)}%`,
                        backgroundColor: ELEMENT_COLOR_VAR[stat.element],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Day Master summary */}
            <div className="space-y-4">
              <p className="text-[14px] font-semibold text-[var(--ink)]">
                {L.dayMasterStatus} —{" "}
                <span
                  style={{
                    color: ELEMENT_COLOR_VAR[chart.dayMaster.element],
                  }}
                >
                  {STEMS[chart.dayMaster.stemIndex].name[locale]} (
                  {ELEMENT_SHORT_NAME[chart.dayMaster.element][locale]})
                </span>
              </p>

              <dl className="divide-y divide-[var(--border)] text-[14px]">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="shrink-0 text-[var(--muted)]">{L.strengthLabel}</dt>
                  <dd className="text-right font-semibold text-[var(--ink)]">
                    {L.strengthMap[chart.dayMaster.strength]}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="shrink-0 whitespace-nowrap text-[var(--muted)]">
                    {L.threeSupportsLabel}
                  </dt>
                  <dd className="flex flex-wrap items-center justify-end gap-1.5 text-[12.5px] font-semibold">
                    {(
                      [
                        [L.deLing, chart.dayMaster.inSeason],
                        [L.deDi, chart.dayMaster.hasRoot],
                        [L.deShi, chart.dayMaster.hasSupport],
                      ] as const
                    ).map(([lbl, ok]) => (
                      <span
                        key={lbl}
                        className={`whitespace-nowrap rounded-full px-2.5 py-0.5 ${
                          ok
                            ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                            : "bg-[var(--surface-muted)] text-[var(--muted)]"
                        }`}
                      >
                        {lbl}
                      </span>
                    ))}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="shrink-0 text-[var(--muted)]">{L.favorableLabel}</dt>
                  <dd className="flex flex-wrap justify-end gap-2">
                    {chart.dayMaster.favorableElements.map((el) => (
                      <span
                        key={el}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-[var(--ink)]"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: ELEMENT_COLOR_VAR[el] }}
                        />
                        {ELEMENT_SHORT_NAME[el][locale]}
                      </span>
                    ))}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="shrink-0 text-[var(--muted)]">{L.missingLabel}</dt>
                  <dd className="text-right font-medium text-[var(--ink)]">
                    {chart.elements.missingVisible.length === 0
                      ? L.noneMissing
                      : chart.elements.missingVisible
                          .map((el) => ELEMENT_SHORT_NAME[el][locale])
                          .join(" · ")}
                  </dd>
                </div>
              </dl>

              <Link
                href="/ngu-hanh"
                className="inline-block text-[13.5px] font-semibold text-[var(--jade)] hover:underline"
              >
                {L.elementsGuideLink}
              </Link>
            </div>
          </div>

          <div className="border-t border-[var(--border)] px-5 py-2.5 text-center text-[12px] text-[var(--muted)] sm:px-6">
            {L.watermarkFooter}
          </div>
        </section>
      </div>

      {/* Interactive Detailed Tabs: Luck Cycles, Interactions, Shen Sha */}
      <div className="space-y-4">
        <div
          role="tablist"
          className="inline-flex flex-wrap gap-1 rounded-2xl bg-[var(--surface-muted)] p-1.5"
        >
          {(
            [
              ["luck", L.tabLuck, null],
              ["interactions", L.tabInteractions, chart.interactions.length],
              ["shensha", L.tabShenSha, chart.shenSha.length],
            ] as const
          ).map(([tabKey, label, count]) => {
            const active = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tabKey)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[14px] font-semibold transition-all ${
                  active
                    ? "bg-[var(--panel-body)] text-[var(--ink)] shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {label}
                {count !== null && (
                  <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[12px] font-semibold text-[var(--muted)]">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Luck Cycles & Annual Pillars */}
        {activeTab === "luck" && (
          <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3.5 text-[13.5px] sm:px-6">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <span className="text-[var(--muted)]">
                  {L.luckDirection}:{" "}
                  <strong className="font-semibold text-[var(--ink)]">
                    {chart.luckCycles.forward ? L.forward : L.reverse}
                  </strong>
                </span>
                <span className="text-[var(--muted)]">
                  {L.startAgeLabel}:{" "}
                  <strong className="font-semibold text-[var(--ink)]">
                    {chart.luckCycles.startAgeYears} {L.yearUnit}
                    {chart.luckCycles.startAgeMonths > 0
                      ? ` ${chart.luckCycles.startAgeMonths} ${L.monthUnit}`
                      : ""}
                  </strong>
                </span>
              </div>
            </div>

            <div className="space-y-5 p-3.5 sm:space-y-6 sm:p-6">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-2.5 lg:grid-cols-9">
                {chart.luckCycles.steps.map((step, idx) => {
                  const stem = STEMS[step.stemIndex];
                  const branch = BRANCHES[step.branchIndex];
                  const selected = idx === safeLuckIdx;
                  return (
                    <button
                      key={`${step.index}-${step.startYear}`}
                      type="button"
                      onClick={() => setSelectedLuckIdx(idx)}
                      className={`cursor-pointer rounded-xl border px-1.5 py-2 text-center transition-all sm:px-2.5 sm:py-3 ${
                        selected
                          ? "border-[var(--jade)] bg-[var(--jade-soft)]/50 shadow-xs"
                          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--jade)]/50"
                      }`}
                    >
                      <div className="text-[10.5px] font-semibold text-[var(--muted)] sm:text-[11.5px]">
                        {step.isPreLuck
                          ? L.preLuckTitle
                          : `${L.stepPrefix} ${step.index}`}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-[var(--muted)] sm:text-[11.5px]">
                        {step.startYear}
                      </div>
                      <div
                        className="mt-1 font-serif text-[17px] leading-tight font-bold sm:mt-1.5 sm:text-[19px]"
                        style={{ color: ELEMENT_COLOR_VAR[stem.element] }}
                      >
                        {stem.name[locale]}
                      </div>
                      <div
                        className="font-serif text-[17px] leading-tight font-bold sm:text-[19px]"
                        style={{ color: ELEMENT_COLOR_VAR[branch.element] }}
                      >
                        {branch.name[locale]}
                      </div>
                      <div className="mt-0.5 text-[10.5px] font-medium text-[var(--muted)] sm:mt-1 sm:text-[11.5px]">
                        {step.startAge}–{step.endAge}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Annual pillars for selected luck cycle */}
              {activeLuckStep && (
                <div className="space-y-3 border-t border-[var(--border)] pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif text-base font-bold text-[var(--ink)]">
                      {L.annualTitle}:{" "}
                      {STEMS[activeLuckStep.stemIndex].name[locale]}{" "}
                      {BRANCHES[activeLuckStep.branchIndex].name[locale]} (
                      {activeLuckStep.startYear}–{activeLuckStep.endYear})
                    </h4>
                    <span className="text-[13px] text-[var(--muted)]">
                      {TEN_GODS[activeLuckStep.tenGod].short[locale]} ·{" "}
                      {NA_YIN_LIST[activeLuckStep.naYinIndex].name[locale]} ·{" "}
                      {LIFE_STAGES[activeLuckStep.lifeStageIndex].name[locale]}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    {activeLuckStep.annualPillars.map((ap) => {
                      const stem = STEMS[ap.stemIndex];
                      const branch = BRANCHES[ap.branchIndex];
                      const isCurrent = ap.year === currentYear;
                      return (
                        <div
                          key={ap.year}
                          className={`rounded-xl border px-3 py-2.5 text-center ${
                            isCurrent
                              ? "border-[var(--jade)] bg-[var(--jade-soft)]/40"
                              : "border-[var(--border)] bg-[var(--surface)]"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[12px] text-[var(--muted)]">
                            <span className="font-semibold text-[var(--ink)]">
                              {ap.year}
                            </span>
                            <span>
                              {ap.age} {L.ageShort}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-center gap-1 font-serif text-lg font-bold">
                            <span
                              style={{
                                color: ELEMENT_COLOR_VAR[stem.element],
                              }}
                            >
                              {stem.name[locale]}
                            </span>
                            <span
                              style={{
                                color: ELEMENT_COLOR_VAR[branch.element],
                              }}
                            >
                              {branch.name[locale]}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11.5px] text-[var(--muted)]">
                            {TEN_GODS[ap.tenGod].short[locale]}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Tab 2: Interactions */}
        {activeTab === "interactions" && (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-5 sm:p-6">
            {chart.interactions.length === 0 ? (
              <p className="text-[14px] text-[var(--muted)]">
                {L.noInteractions}
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {chart.interactions.map((item, idx) => (
                  <li
                    key={`${item.type}-${idx}`}
                    className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                          item.tone === "harmony"
                            ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                            : "bg-[var(--cinnabar)]/15 text-[var(--cinnabar)]"
                        }`}
                      >
                        {item.tone === "harmony" ? L.harmonyTag : L.tensionTag}
                      </span>
                      <span className="text-[14.5px] font-semibold text-[var(--ink)]">
                        {item.label[locale]}
                      </span>
                      {item.resultElement && (
                        <span className="inline-flex items-center gap-1 text-[13px] text-[var(--muted)]">
                          →{" "}
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor:
                                ELEMENT_COLOR_VAR[item.resultElement],
                            }}
                          />
                          {ELEMENT_SHORT_NAME[item.resultElement][locale]}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.positions.map((pos) => (
                        <span
                          key={pos}
                          className="rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-[12px] font-medium text-[var(--muted)]"
                        >
                          {PILLAR_SHORT_LABELS[pos][locale]}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Tab 3: Shen Sha */}
        {activeTab === "shensha" && (
          <section className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-5 sm:p-6">
            {chart.shenSha.length === 0 ? (
              <p className="text-[14px] text-[var(--muted)]">{L.noShenSha}</p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {/* Auspicious Stars */}
                <div className="space-y-3">
                  <h4 className="text-[14px] font-semibold text-[var(--jade)]">
                    {L.auspiciousGroup} ({auspiciousStars.length})
                  </h4>
                  {auspiciousStars.length === 0 ? (
                    <p className="text-[13px] text-[var(--muted)]">—</p>
                  ) : (
                    <ul className="divide-y divide-[var(--border)]">
                      {auspiciousStars.map((hit) => {
                        const meta = SHEN_SHA_META[hit.id];
                        return (
                          <li key={hit.id} className="space-y-1 py-3 first:pt-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[14.5px] font-semibold text-[var(--ink)]">
                                {meta.name[locale]}
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {hit.positions.map((pos) => (
                                  <span
                                    key={pos}
                                    className="rounded-md bg-[var(--jade-soft)] px-2 py-0.5 text-[11.5px] font-semibold text-[var(--jade)]"
                                  >
                                    {PILLAR_SHORT_LABELS[pos][locale]}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <p className="text-[13px] leading-relaxed text-[var(--muted)]">
                              {meta.meaning[locale]}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Neutral & Caution Stars */}
                <div className="space-y-3">
                  <h4 className="text-[14px] font-semibold text-[var(--muted)]">
                    {L.cautionGroup} ({otherStars.length})
                  </h4>
                  {otherStars.length === 0 ? (
                    <p className="text-[13px] text-[var(--muted)]">—</p>
                  ) : (
                    <ul className="divide-y divide-[var(--border)]">
                      {otherStars.map((hit) => {
                        const meta = SHEN_SHA_META[hit.id];
                        return (
                          <li key={hit.id} className="space-y-1 py-3 first:pt-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[14.5px] font-semibold text-[var(--ink)]">
                                {meta.name[locale]}
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {hit.positions.map((pos) => (
                                  <span
                                    key={pos}
                                    className="rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-[11.5px] font-semibold text-[var(--muted)]"
                                  >
                                    {PILLAR_SHORT_LABELS[pos][locale]}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <p className="text-[13px] leading-relaxed text-[var(--muted)]">
                              {meta.meaning[locale]}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}

            <p className="border-t border-[var(--border)] pt-4 text-[12.5px] text-[var(--muted)]">
              {L.shenShaDisclaimer}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
