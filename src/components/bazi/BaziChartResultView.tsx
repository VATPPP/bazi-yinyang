"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, Check, ChevronLeft, Download } from "lucide-react";
import { toPng } from "html-to-image";
import { useAuth } from "@/components/AuthProvider";
import { usePreferences } from "@/components/PreferencesProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSavedChart } from "@/lib/supabase/saved-charts";
import {
  BRANCHES,
  LIFE_STAGES,
  NA_YIN_LIST,
  SHEN_SHA_META,
  STEMS,
  TEN_GODS,
  type BaziChartResult,
  type BaziInput,
  type PillarData,
} from "@/lib/bazi/engine";
import type { PillarPosition } from "@/lib/bazi/constants";
import {
  ELEMENT_COLOR_VAR,
  ELEMENT_SHORT_NAME,
  PILLAR_LABELS,
  PILLAR_SHORT_LABELS,
  TEN_GOD_MINI,
  WARNING_MESSAGES,
  getBaziLabels,
  shortStarName,
} from "@/lib/bazi/labels";

interface BaziChartResultViewProps {
  chart: BaziChartResult;
  input?: BaziInput;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function BaziChartResultView({ chart, input }: BaziChartResultViewProps) {
  const { locale, theme } = usePreferences();
  const { configured, user } = useAuth();
  const L = getBaziLabels(locale);
  const currentYear = new Date().getFullYear();

  const mainLuckSteps = chart.luckCycles.steps.filter((s) => !s.isPreLuck);
  const currentLuckIdx = mainLuckSteps.findIndex(
    (s) => currentYear >= s.startYear && currentYear <= s.endYear,
  );
  const defaultLuckIdx = currentLuckIdx >= 0 ? currentLuckIdx : 0;

  const exportRef = useRef<HTMLDivElement>(null);
  const [exportStatus, setExportStatus] = useState<
    "idle" | "exporting" | "done" | "error"
  >("idle");
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [selectedLuckIdx, setSelectedLuckIdx] = useState<number | null>(
    () => defaultLuckIdx,
  );
  // Keep the last opened step rendered briefly so collapsing slides out smoothly.
  const [lastLuckIdx, setLastLuckIdx] = useState<number>(() => defaultLuckIdx);

  const isExpanded = selectedLuckIdx !== null;
  const activeLuckIdx =
    selectedLuckIdx === null
      ? null
      : selectedLuckIdx < mainLuckSteps.length
        ? selectedLuckIdx
        : defaultLuckIdx;
  const displayLuckIdx =
    activeLuckIdx !== null
      ? activeLuckIdx
      : lastLuckIdx < mainLuckSteps.length
        ? lastLuckIdx
        : defaultLuckIdx;
  const displayLuckStep = mainLuckSteps[displayLuckIdx] ?? null;

  const handleToggleLuck = (idx: number) => {
    setLastLuckIdx(idx);
    setSelectedLuckIdx((prev) => (prev === idx ? null : idx));
  };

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
    key: PillarPosition;
    data: PillarData | null;
  }> = [
    { key: "year", data: chart.pillars.year },
    { key: "month", data: chart.pillars.month },
    { key: "day", data: chart.pillars.day },
    { key: "hour", data: chart.pillars.hour },
  ];

  const getPillarStars = (pos: PillarPosition) =>
    chart.shenSha
      .filter((hit) => hit.positions.includes(pos))
      .sort(
        (a, b) =>
          Number(b.category === "auspicious") - Number(a.category === "auspicious"),
      );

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
        filter: (node) =>
          !(node instanceof HTMLElement && node.dataset.exportHide === "true"),
      });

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
          (result) =>
            result ? resolve(result) : reject(new Error("PNG blob creation failed")),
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

      // Use Blob URL instead of data: URL so Android DownloadManager accepts the file.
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
    <div className="space-y-5 sm:space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-start justify-end gap-2.5 sm:gap-3">
        {configured &&
          input &&
          (user ? (
            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={() => void handleSaveChart()}
                disabled={saveStatus === "saving" || saveStatus === "saved"}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-[13.5px] font-semibold transition-colors disabled:opacity-75 sm:px-4 sm:text-[14px] ${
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
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel-body)] px-3.5 py-2 text-[13.5px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--jade)]/60 hover:bg-[var(--surface-muted)] sm:px-4 sm:text-[14px]"
            >
              <Bookmark className="h-4 w-4 text-[var(--muted)]" />
              {L.signInToSave}
            </Link>
          ))}

        <div className="flex flex-col items-end gap-1">
          <button
            type="button"
            onClick={handleExportPng}
            disabled={exportStatus === "exporting"}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-[13.5px] font-semibold transition-colors disabled:opacity-60 sm:px-4 sm:text-[14px] ${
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

      {/* Exportable Chart (Four Pillars + Luck Cycles & Annual) */}
      <div ref={exportRef} className="space-y-5 rounded-2xl">
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
          {/* Chart Metadata Header */}
          <div className="space-y-2 border-b border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-3 text-[12px] sm:px-6 sm:py-3.5 sm:text-[13px]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)]/70 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-serif text-[14.5px] font-bold text-[var(--ink)] sm:text-[16px]">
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
              <div className="flex items-center gap-1.5 text-[var(--muted)]">
                <span>{L.dayMasterLabel}:</span>
                <strong
                  className="font-semibold"
                  style={{ color: ELEMENT_COLOR_VAR[chart.dayMaster.element] }}
                >
                  {STEMS[chart.dayMaster.stemIndex].name[locale]} (
                  {ELEMENT_SHORT_NAME[chart.dayMaster.element][locale]})
                </strong>
              </div>
            </div>
          </div>

          {/* Four Pillars Table */}
          <table className="w-full table-fixed border-collapse text-center">
            <colgroup>
              <col className="w-[58px] sm:w-[116px]" />
              <col />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="divide-x divide-[var(--border)] border-b border-[var(--border)] text-[11px] font-semibold text-[var(--muted)] sm:text-[13px]">
                <th className="bg-[var(--surface-muted)]/60 px-2 py-2.5 text-left font-semibold sm:px-4 sm:py-3">
                  {locale === "vi" ? "Tứ Trụ" : "Pillars"}
                </th>
                {pillarsOrdered.map(({ key }) => (
                  <th
                    key={key}
                    className={`px-1 py-2.5 font-semibold sm:px-3 sm:py-3 ${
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
              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-2 py-2 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-3 sm:text-[13px]">
                  {L.rowTenGod}
                </td>
                {pillarsOrdered.map(({ key, data }) => (
                  <td
                    key={key}
                    className={`px-1 py-2 leading-tight font-semibold sm:px-3 sm:py-3 ${
                      key === "day" ? "bg-[var(--jade-soft)]/25" : ""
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

              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-2 py-2.5 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-4 sm:text-[13px]">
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
                        key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                      }`}
                    >
                      <div
                        className="font-serif text-[21px] leading-tight font-bold sm:text-[30px]"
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

              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-2 py-2.5 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-4 sm:text-[13px]">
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
                        key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                      }`}
                    >
                      <div
                        className="font-serif text-[21px] leading-tight font-bold sm:text-[30px]"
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

              {/* Compact Hidden Stems */}
              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-2 py-2.5 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-3 sm:text-[13px]">
                  {L.rowHidden}
                </td>
                {pillarsOrdered.map(({ key, data }) => (
                  <td
                    key={key}
                    className={`px-1.5 py-2.5 sm:px-3 sm:py-3 ${
                      key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                    }`}
                  >
                    {!data ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11.5px] font-semibold sm:gap-x-3 sm:text-[13.5px]">
                        {data.hiddenStems.map((hs) => {
                          const stem = STEMS[hs.stemIndex];
                          return (
                            <span
                              key={`${hs.stemIndex}-${hs.tier}`}
                              style={{ color: ELEMENT_COLOR_VAR[stem.element] }}
                            >
                              {stem.name[locale]}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </td>
                ))}
              </tr>

              {/* Balanced centered Shen Sha grid */}
              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-2 py-2.5 text-left text-[10.5px] leading-tight font-semibold text-[var(--muted)] sm:px-4 sm:py-3.5 sm:text-[13px]">
                  {L.rowShenSha}
                </td>
                {pillarsOrdered.map(({ key, data }) => {
                  const stars = data ? getPillarStars(key) : [];
                  const isTwoCol = stars.length > 3;
                  const isOdd = stars.length % 2 === 1;

                  return (
                    <td
                      key={key}
                      className={`px-1.5 py-2.5 align-middle sm:px-2.5 sm:py-3.5 ${
                        key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                      }`}
                    >
                      {stars.length === 0 ? (
                        <span className="text-[var(--muted)]">—</span>
                      ) : (
                        <div
                          className={`grid gap-y-0.5 text-center text-[10px] leading-snug font-medium sm:text-[12.5px] ${
                            isTwoCol
                              ? "grid-cols-1 sm:grid-cols-2 sm:gap-x-2"
                              : "grid-cols-1"
                          }`}
                        >
                          {stars.map((hit, starIdx) => (
                            <span
                              key={hit.id}
                              className={`${
                                hit.category === "auspicious"
                                  ? "text-[var(--cinnabar)]"
                                  : "text-[var(--muted)]"
                              } ${
                                isTwoCol && isOdd && starIdx === stars.length - 1
                                  ? "sm:col-span-2"
                                  : ""
                              }`}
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

        {/* Luck Cycles & Annual Pillars: square/rect tiles squeeze left to reveal Annual panel */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-3 sm:px-6">
          <div className="space-y-0.5">
            <h3 className="font-serif text-[16px] font-bold text-[var(--ink)] sm:text-[18px]">
              {L.luckSectionTitle}
            </h3>
            <p className="text-[11.5px] leading-snug text-[var(--muted)] sm:text-[13px]">
              {L.qiyunFactor} ={" "}
              <span className="tabular-nums font-medium text-[var(--ink)]">
                {chart.luckCycles.qiyunDays.toFixed(4)}
              </span>{" "}
              · {L.startAgeLabel}{" "}
              <strong className="font-semibold text-[var(--ink)]">
                {chart.luckCycles.startAgeYears} {L.yearUnit}
                {chart.luckCycles.startAgeMonths > 0
                  ? ` ${chart.luckCycles.startAgeMonths} ${L.monthUnit}`
                  : ""}
              </strong>{" "}
              · {L.luckDirection}:{" "}
              <strong className="font-semibold text-[var(--ink)]">
                {chart.luckCycles.forward ? L.forward : L.reverse}
              </strong>
            </p>
          </div>

          {isExpanded && (
            <button
              type="button"
              data-export-hide="true"
              onClick={() => setSelectedLuckIdx(null)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--panel-body)] px-2.5 py-1 text-[12px] font-semibold text-[var(--muted)] transition-colors hover:border-[var(--jade)]/60 hover:text-[var(--ink)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              {L.collapseHint}
            </button>
          )}
        </div>

        <div className="p-2.5 sm:p-5">
          {!isExpanded && (
            <p
              data-export-hide="true"
              className="mb-2 text-[11.5px] text-[var(--muted)] sm:mb-2.5 sm:text-[12.5px]"
            >
              {L.tapLuckHint}
            </p>
          )}

          <div
            className={`flex items-start transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isExpanded ? "gap-2 sm:gap-4 lg:gap-5" : "gap-0"
            }`}
          >
            {/* Left: Compact square/rectangular Luck Cycle tiles */}
            <div
              className={`min-w-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isExpanded
                  ? "w-[118px] shrink-0 min-[400px]:w-[136px] sm:w-[228px] lg:w-[280px]"
                  : "w-full"
              }`}
            >
              <div
                className={`grid transition-all duration-300 ${
                  isExpanded
                    ? "grid-cols-2 gap-1.5 sm:gap-2 lg:gap-2.5"
                    : "grid-cols-4 gap-1.5 sm:gap-2.5 lg:grid-cols-8"
                }`}
              >
                {mainLuckSteps.map((step, idx) => {
                  const stem = STEMS[step.stemIndex];
                  const branch = BRANCHES[step.branchIndex];
                  const isSelected = idx === activeLuckIdx;
                  const isCurrentCycle = idx === currentLuckIdx;

                  return (
                    <button
                      key={step.index}
                      type="button"
                      aria-expanded={isSelected}
                      onClick={() => handleToggleLuck(idx)}
                      className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border text-center transition-all duration-200 ${
                        isExpanded
                          ? "px-1 py-2 sm:px-2 sm:py-2.5 lg:px-2.5 lg:py-3"
                          : "px-1 py-2.5 sm:px-2 sm:py-3"
                      } ${
                        isSelected && isCurrentCycle
                          ? "border-2 border-[var(--jade)] bg-[var(--jade-soft)]/80 shadow-xs"
                          : isSelected
                            ? "border-2 border-[var(--jade)] bg-[var(--jade-soft)]/60 shadow-xs"
                            : isCurrentCycle
                              ? "border-[var(--cinnabar)]/70 bg-[var(--cinnabar)]/[0.07] hover:border-[var(--cinnabar)]"
                              : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--jade)]/55 hover:bg-[var(--surface-muted)]/60"
                      }`}
                    >
                      {isCurrentCycle && (
                        <span
                          aria-hidden="true"
                          className={`absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full sm:top-2 sm:right-2 sm:h-2 sm:w-2 ${
                            isSelected ? "bg-[var(--jade)]" : "bg-[var(--cinnabar)]"
                          }`}
                        />
                      )}

                      <span
                        className={`tabular-nums leading-tight text-[var(--muted)] ${
                          isExpanded
                            ? "text-[9px] min-[400px]:text-[9.5px] sm:text-[11px]"
                            : "text-[9.5px] sm:text-[11px]"
                        }`}
                      >
                        {pad2(chart.luckCycles.startMonth)}/{step.startYear}
                      </span>

                      <div
                        className={`mt-1 font-serif leading-[1.1] font-bold ${
                          isExpanded
                            ? "text-[13.5px] min-[400px]:text-[14.5px] sm:text-[17px] lg:text-[19px]"
                            : "text-[15px] sm:text-[18px]"
                        }`}
                      >
                        <div style={{ color: ELEMENT_COLOR_VAR[stem.element] }}>
                          {stem.name[locale]}
                        </div>
                        <div style={{ color: ELEMENT_COLOR_VAR[branch.element] }}>
                          {branch.name[locale]}
                        </div>
                      </div>

                      <div
                        className={`mt-1 flex flex-col items-center justify-center leading-tight font-semibold sm:flex-row sm:gap-1 ${
                          isExpanded
                            ? "text-[8.5px] min-[400px]:text-[9.5px] sm:text-[11px]"
                            : "text-[9px] sm:text-[11px]"
                        }`}
                      >
                        <span
                          className={`tabular-nums ${
                            isCurrentCycle
                              ? isSelected
                                ? "text-[var(--jade)]"
                                : "text-[var(--cinnabar)]"
                              : "text-[var(--muted)]"
                          }`}
                        >
                          {step.startAge}–{step.endAge}
                          {L.ageSuffix}
                        </span>
                        <span className="hidden text-[var(--border)] sm:inline">
                          ·
                        </span>
                        <span className="text-[var(--ink)]/85">
                          {TEN_GOD_MINI[step.tenGod][locale]}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Vertical Annual Pillars card */}
            <div
              aria-hidden={!isExpanded}
              className={`min-w-0 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isExpanded
                  ? "max-h-[920px] flex-1 translate-x-0 opacity-100"
                  : "pointer-events-none max-h-0 w-0 flex-none translate-x-4 opacity-0"
              }`}
            >
              {displayLuckStep && (
                <div
                  key={displayLuckStep.index}
                  className="animate-luck-panel overflow-hidden rounded-xl border border-[var(--jade)]/65 bg-[var(--surface)]"
                >
                  {/* Selected Luck Cycle Header */}
                  <div className="border-b border-[var(--border)] bg-[var(--surface-muted)]/85 px-2.5 py-2 sm:px-4 sm:py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <span className="tabular-nums text-[12px] font-bold text-[var(--ink)] sm:text-[14px]">
                        {pad2(chart.luckCycles.startMonth)}/
                        {displayLuckStep.startYear} ·{" "}
                        <span className="text-[var(--cinnabar)]">
                          {displayLuckStep.startAge}
                          {L.ageSuffix}–{displayLuckStep.endAge}
                          {L.ageSuffix}
                        </span>
                      </span>
                      <span className="hidden tabular-nums text-[11.5px] font-medium text-[var(--muted)] sm:inline">
                        {displayLuckStep.startYear}–{displayLuckStep.endYear}
                      </span>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <span className="font-serif text-[14px] leading-tight font-bold sm:text-[17px]">
                        <span
                          style={{
                            color:
                              ELEMENT_COLOR_VAR[
                                STEMS[displayLuckStep.stemIndex].element
                              ],
                          }}
                        >
                          {STEMS[displayLuckStep.stemIndex].name[locale]}
                        </span>{" "}
                        <span
                          style={{
                            color:
                              ELEMENT_COLOR_VAR[
                                BRANCHES[displayLuckStep.branchIndex].element
                              ],
                          }}
                        >
                          {BRANCHES[displayLuckStep.branchIndex].name[locale]}
                        </span>
                        <span className="font-sans text-[11.5px] font-semibold text-[var(--ink)] sm:hidden">
                          {" "}
                          - {TEN_GOD_MINI[displayLuckStep.tenGod][locale]}
                        </span>
                        <span className="hidden font-sans text-[13px] font-semibold text-[var(--ink)] sm:inline">
                          {" "}
                          — {TEN_GODS[displayLuckStep.tenGod].short[locale]}
                        </span>
                      </span>

                      <span className="hidden text-[12px] font-medium text-[var(--muted)] sm:inline">
                        {NA_YIN_LIST[displayLuckStep.naYinIndex].name[locale]} ·{" "}
                        {
                          LIFE_STAGES[displayLuckStep.lifeStageIndex].name[
                            locale
                          ]
                        }
                      </span>
                    </div>
                  </div>

                  {/* 10 Annual Pillars Vertical List (balanced proportions, no Na Yin) */}
                  <ul className="divide-y divide-[var(--border)]/60">
                    {displayLuckStep.annualPillars.map((ap) => {
                      const stem = STEMS[ap.stemIndex];
                      const branch = BRANCHES[ap.branchIndex];
                      const isCurrentYear = ap.year === currentYear;

                      return (
                        <li
                          key={ap.year}
                          className={`relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 px-2 py-1.5 transition-colors sm:grid-cols-[minmax(100px,auto)_minmax(0,1fr)_minmax(0,1fr)_52px] sm:gap-3 sm:px-4 sm:py-2 ${
                            isCurrentYear
                              ? "bg-[var(--jade-soft)] font-semibold"
                              : "hover:bg-[var(--surface-muted)]/45"
                          }`}
                        >
                          {isCurrentYear && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-0 left-0 w-[3px] bg-[var(--jade)]"
                            />
                          )}
                          {/* Mobile compact single-line format */}
                          <div className="flex min-w-0 items-center gap-1 text-[11px] sm:hidden">
                            {isCurrentYear && (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--jade)]"
                              />
                            )}
                            <span
                              className={`tabular-nums font-medium ${
                                isCurrentYear
                                  ? "font-bold text-[var(--jade)]"
                                  : "text-[var(--ink)]"
                              }`}
                            >
                              {ap.year}
                            </span>
                            <span className="text-[var(--muted)]">-</span>
                            <span className="font-serif text-[12px] leading-tight font-bold whitespace-nowrap">
                              <span
                                style={{ color: ELEMENT_COLOR_VAR[stem.element] }}
                              >
                                {stem.name[locale]}
                              </span>{" "}
                              <span
                                style={{
                                  color: ELEMENT_COLOR_VAR[branch.element],
                                }}
                              >
                                {branch.name[locale]}
                              </span>
                            </span>
                          </div>
                          <span
                            className={`shrink-0 text-right text-[10.5px] sm:hidden ${
                              isCurrentYear
                                ? "font-semibold text-[var(--jade)]"
                                : "font-medium text-[var(--muted)]"
                            }`}
                          >
                            {TEN_GOD_MINI[ap.tenGod][locale]}
                          </span>

                          {/* Tablet & Desktop 4-column ledger */}
                          <div className="hidden items-center gap-2 sm:flex">
                            <span
                              className={`tabular-nums text-[13.5px] font-semibold ${
                                isCurrentYear
                                  ? "font-bold text-[var(--jade)]"
                                  : "text-[var(--ink)]"
                              }`}
                            >
                              {ap.year}
                            </span>
                            {isCurrentYear && (
                              <span className="rounded-full border border-[var(--jade)] bg-[var(--panel-body)] px-2 py-0.5 text-[10.5px] leading-none font-semibold text-[var(--jade)]">
                                {L.currentTag}
                              </span>
                            )}
                          </div>
                          <span className="hidden font-serif text-[15.5px] leading-tight font-bold whitespace-nowrap sm:inline">
                            <span
                              style={{ color: ELEMENT_COLOR_VAR[stem.element] }}
                            >
                              {stem.name[locale]}
                            </span>{" "}
                            <span
                              style={{
                                color: ELEMENT_COLOR_VAR[branch.element],
                              }}
                            >
                              {branch.name[locale]}
                            </span>
                          </span>
                          <span className="hidden text-[13px] font-medium text-[var(--ink)]/85 sm:inline">
                            {TEN_GODS[ap.tenGod].short[locale]}
                          </span>
                          <span
                            className={`hidden tabular-nums text-right text-[12.5px] sm:inline ${
                              isCurrentYear
                                ? "font-bold text-[var(--jade)]"
                                : "text-[var(--muted)]"
                            }`}
                          >
                            {ap.age}
                            {L.ageSuffix}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <p className="text-center text-[11px] text-[var(--muted)] sm:text-[12px]">
        {L.watermarkFooter}
      </p>
      </div>
    </div>
  );
}
