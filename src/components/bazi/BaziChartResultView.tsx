"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, Check, Download } from "lucide-react";
import { toPng } from "html-to-image";
import { useAuth } from "@/components/AuthProvider";
import { usePreferences } from "@/components/PreferencesProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSavedChart } from "@/lib/supabase/saved-charts";
import type { ElementKey } from "@/lib/elements-data";
import {
  BRANCHES,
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

  const exportRef = useRef<HTMLDivElement>(null);
  const [exportStatus, setExportStatus] = useState<
    "idle" | "exporting" | "done" | "error"
  >("idle");
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [activeElement, setActiveElement] = useState<ElementKey | null>(null);

  const elDimClass = (el: ElementKey) =>
    activeElement && activeElement !== el
      ? "opacity-20 transition-opacity duration-200"
      : "opacity-100 transition-opacity duration-200";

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

  const elementLegendItems = (["metal", "wood", "water", "fire", "earth"] as const).map(
    (el) => {
      const isSelected = activeElement === el;
      return (
        <button
          key={el}
          type="button"
          onClick={() => setActiveElement((prev) => (prev === el ? null : el))}
          onMouseEnter={() => setActiveElement(el)}
          onMouseLeave={() => setActiveElement(null)}
          aria-pressed={isSelected}
          title={ELEMENT_SHORT_NAME[el][locale]}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold transition-all duration-150 sm:text-[12px] ${
            isSelected
              ? "bg-[var(--panel-body)] text-[var(--ink)] shadow-2xs ring-1 ring-[var(--border)]"
              : activeElement
                ? "text-[var(--muted)] opacity-45"
                : "text-[var(--ink)] hover:bg-[var(--panel-body)]/70"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ring-1 ring-black/15 transition-transform duration-150 dark:ring-white/25 sm:h-2.5 sm:w-2.5 ${
              isSelected ? "scale-125" : ""
            }`}
            style={{ backgroundColor: ELEMENT_COLOR_VAR[el] }}
          />
          <span>{ELEMENT_SHORT_NAME[el][locale]}</span>
        </button>
      );
    },
  );

  const getPillarHeaderValue = (pos: PillarPosition): string => {
    if (pos === "year") return String(chart.solarDate.year);
    if (pos === "month") return pad2(chart.solarDate.month);
    if (pos === "day") return pad2(chart.solarDate.day);
    if (chart.timeMode === "exact" && chart.hour !== null && chart.minute !== null) {
      return `${pad2(chart.hour)}:${pad2(chart.minute)}`;
    }
    if (chart.timeMode === "shichen" && chart.shichenIndex !== null) {
      return BRANCHES[chart.shichenIndex].name[locale];
    }
    return "—";
  };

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
      const bgColor = theme === "dark" ? "#1e2321" : "#ebe4d5";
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
    <div className="space-y-3 sm:space-y-6">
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
      <div ref={exportRef} className="space-y-2.5 rounded-2xl sm:space-y-5">
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
          {/* Chart Metadata Header */}
          <div className="space-y-1 border-b border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-2 text-[10.5px] sm:space-y-2 sm:px-6 sm:py-3.5 sm:text-[13px]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)]/70 pb-1.5 sm:pb-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3">
                <span className="font-serif text-[13px] font-bold text-[var(--ink)] sm:text-[17px]">
                  {chart.name ? chart.name : L.chartTitle}
                </span>
                <span className="rounded-full bg-[var(--jade-soft)] px-2 py-0 text-[10px] font-semibold text-[var(--jade)] sm:px-2.5 sm:py-0.5 sm:text-[12px]">
                  {chart.polarityLabel[locale]}
                </span>
                <div className="hidden flex-wrap items-center gap-x-3.5 gap-y-0.5 border-l border-[var(--border)]/80 pl-3 sm:flex">
                  {elementLegendItems}
                </div>
              </div>
              <span className="text-[10.5px] font-medium text-[var(--muted)] sm:text-[12.5px]">
                {locale === "vi" ? "Bát Tự Vương Giả" : "Vuong Gia Bazi"}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 leading-tight sm:gap-x-5 sm:gap-y-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[var(--ink)] sm:gap-x-4 sm:gap-y-1">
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
              <div className="flex items-center gap-1 text-[var(--muted)] sm:gap-1.5">
                <span>{L.dayMasterLabel}:</span>
                <strong
                  className={`font-semibold ${elDimClass(chart.dayMaster.element)}`}
                  style={{ color: ELEMENT_COLOR_VAR[chart.dayMaster.element] }}
                >
                  {STEMS[chart.dayMaster.stemIndex].name[locale]} (
                  {ELEMENT_SHORT_NAME[chart.dayMaster.element][locale]})
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 border-t border-[var(--border)]/60 pt-1 sm:hidden">
              {elementLegendItems}
            </div>
          </div>

          {/* Four Pillars Table */}
          <table className="w-full table-fixed border-collapse text-center">
            <colgroup>
              <col className="w-[48px] sm:w-[116px]" />
              <col />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="divide-x divide-[var(--border)] border-b border-[var(--border)] text-[11px] font-bold text-[var(--ink)] sm:text-[16px]">
                <th className="bg-[var(--surface-muted)]/60 px-1 py-1.5 text-center text-[9.5px] font-semibold text-[var(--muted)] sm:px-3 sm:py-3 sm:text-[14px]">
                  {locale === "vi" ? "Tứ Trụ" : "Pillars"}
                </th>
                {pillarsOrdered.map(({ key }) => (
                  <th
                    key={key}
                    className={`px-1 py-1.5 tabular-nums font-bold sm:px-3 sm:py-3 ${
                      key === "day"
                        ? "bg-[var(--jade-soft)]/55 text-[var(--jade)]"
                        : ""
                    }`}
                  >
                    {getPillarHeaderValue(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-[10.5px] sm:text-[15px]">
              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-1 py-1.5 text-center text-[9.5px] leading-tight font-semibold text-[var(--muted)] sm:px-3 sm:py-3 sm:text-[14px]">
                  {L.rowTenGod}
                </td>
                {pillarsOrdered.map(({ key, data }) => (
                  <td
                    key={key}
                    className={`px-1 py-1.5 leading-tight font-semibold sm:px-3 sm:py-3 ${
                      key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                    }`}
                  >
                    {!data ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : data.tenGod === "self" ? (
                      <span className="inline-block rounded-full bg-[var(--jade-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--jade)] sm:px-3 sm:py-0.5 sm:text-[13px]">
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
                <td className="bg-[var(--surface-muted)]/45 px-1 py-1.5 text-center text-[9.5px] leading-tight font-semibold text-[var(--muted)] sm:px-3 sm:py-4 sm:text-[14px]">
                  {L.rowStem}
                </td>
                {pillarsOrdered.map(({ key, data }, colIdx) => {
                  if (!data) {
                    return (
                      <td
                        key={key}
                        className="px-1 py-1.5 font-serif text-lg font-bold text-[var(--muted)] sm:px-3 sm:py-4 sm:text-2xl"
                      >
                        ?
                      </td>
                    );
                  }
                  const stem = STEMS[data.stemIndex];
                  return (
                    <td
                      key={key}
                      className={`px-1 py-1.5 sm:px-3 sm:py-3.5 ${
                        key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                      }`}
                    >
                      <div
                        style={{
                          color: ELEMENT_COLOR_VAR[stem.element],
                          animationDelay: `${colIdx * 95}ms`,
                        }}
                        className={`animate-pillar-drop font-serif text-[22px] leading-tight font-bold sm:text-[38px] ${elDimClass(
                          stem.element,
                        )}`}
                      >
                        {stem.name[locale]}
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-1 py-1.5 text-center text-[9.5px] leading-tight font-semibold text-[var(--muted)] sm:px-3 sm:py-4 sm:text-[14px]">
                  {L.rowBranch}
                </td>
                {pillarsOrdered.map(({ key, data }, colIdx) => {
                  if (!data) {
                    return (
                      <td
                        key={key}
                        className="px-1 py-1.5 font-serif text-lg font-bold text-[var(--muted)] sm:px-3 sm:py-4 sm:text-2xl"
                      >
                        ?
                      </td>
                    );
                  }
                  const branch = BRANCHES[data.branchIndex];
                  return (
                    <td
                      key={key}
                      className={`px-1 py-1.5 sm:px-3 sm:py-3.5 ${
                        key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                      }`}
                    >
                      <div
                        style={{
                          color: ELEMENT_COLOR_VAR[branch.element],
                          animationDelay: `${colIdx * 95 + 60}ms`,
                        }}
                        className={`animate-pillar-drop font-serif text-[22px] leading-tight font-bold sm:text-[38px] ${elDimClass(
                          branch.element,
                        )}`}
                      >
                        {branch.name[locale]}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Compact Hidden Stems */}
              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-1 py-1.5 text-center text-[9.5px] leading-tight font-semibold text-[var(--muted)] sm:px-3 sm:py-3 sm:text-[14px]">
                  {L.rowHidden}
                </td>
                {pillarsOrdered.map(({ key, data }) => (
                  <td
                    key={key}
                    className={`px-1 py-1.5 sm:px-3 sm:py-3 ${
                      key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                    }`}
                  >
                    {!data ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0 text-[10.5px] font-semibold sm:gap-x-3.5 sm:gap-y-0.5 sm:text-[15px]">
                        {data.hiddenStems.map((hs) => {
                          const stem = STEMS[hs.stemIndex];
                          return (
                            <span
                              key={`${hs.stemIndex}-${hs.tier}`}
                              className={elDimClass(stem.element)}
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

              {/* Sub Stars matching hidden stems */}
              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-1 py-1.5 text-center text-[9.5px] leading-tight font-semibold text-[var(--muted)] sm:px-3 sm:py-3 sm:text-[14px]">
                  {L.rowSubStars}
                </td>
                {pillarsOrdered.map(({ key, data }) => (
                  <td
                    key={key}
                    className={`px-1 py-1.5 sm:px-3 sm:py-3 ${
                      key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                    }`}
                  >
                    {!data ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0 text-[9.5px] leading-tight font-semibold text-[var(--ink)] sm:gap-x-3.5 sm:gap-y-0.5 sm:text-[14px]">
                        {data.hiddenStems.map((hs) => (
                          <span key={`${hs.stemIndex}-${hs.tier}`}>
                            {TEN_GOD_MINI[hs.tenGod][locale]}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                ))}
              </tr>

              {/* Balanced centered Shen Sha grid */}
              <tr className="divide-x divide-[var(--border)]">
                <td className="bg-[var(--surface-muted)]/45 px-1 py-1.5 text-center text-[9.5px] leading-tight font-semibold text-[var(--muted)] sm:px-3 sm:py-3.5 sm:text-[14px]">
                  {L.rowShenSha}
                </td>
                {pillarsOrdered.map(({ key, data }) => {
                  const stars = data ? getPillarStars(key) : [];
                  const isTwoCol = stars.length > 3;
                  const isOdd = stars.length % 2 === 1;

                  return (
                    <td
                      key={key}
                      className={`px-0.5 py-1.5 align-middle sm:px-2.5 sm:py-3.5 ${
                        key === "day" ? "bg-[var(--jade-soft)]/25" : ""
                      }`}
                    >
                      {stars.length === 0 ? (
                        <span className="text-[var(--muted)]">—</span>
                      ) : (
                        <div
                          className={`grid gap-y-0.5 text-center text-[8.5px] leading-[1.2] font-medium sm:gap-y-1 sm:text-[13.5px] sm:leading-snug ${
                            isTwoCol
                              ? "grid-cols-2 gap-x-0.5 sm:gap-x-2"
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
                                  ? "col-span-2"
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

        {/* Luck Cycles & Annual Pillars (full 4x2 desktop, 2x4 mobile) */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
          <div className="border-b border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 sm:px-6 sm:py-3">
            <h3 className="font-serif text-[13.5px] font-bold text-[var(--ink)] sm:text-[18px]">
              {L.luckSectionTitle}
            </h3>
            <p className="text-[10.5px] leading-tight text-[var(--muted)] sm:text-[13.5px] sm:leading-snug">
              <span className="hidden sm:inline">
                {L.qiyunFactor} ={" "}
                <span className="tabular-nums font-medium text-[var(--ink)]">
                  {chart.luckCycles.qiyunDays.toFixed(4)}
                </span>{" "}
                ·{" "}
              </span>
              {L.startAgeLabel}{" "}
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
            <p
              data-export-hide="true"
              className="mt-0.5 text-[9.5px] italic text-[var(--muted)]/85 sm:hidden"
            >
              {locale === "vi"
                ? "Mẹo: Xoay ngang màn hình hoặc bấm Tải Lá Số để xem chữ to rõ hơn."
                : "Tip: Rotate screen or tap Download Chart for a larger view."}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-[3px] p-1 sm:gap-2 sm:p-2.5 lg:gap-2.5 lg:p-4">
            {mainLuckSteps.map((step, idx) => {
              const stem = STEMS[step.stemIndex];
              const branch = BRANCHES[step.branchIndex];
              const isCurrentCycle = idx === currentLuckIdx;

              return (
                <div
                  key={step.index}
                  className={`min-w-0 overflow-hidden rounded-lg border bg-[var(--surface)] sm:rounded-xl ${
                    isCurrentCycle
                      ? "border-[var(--cinnabar)]"
                      : "border-[var(--border)]"
                  }`}
                >
                  <div className="border-b border-[var(--border)] bg-[var(--surface-muted)] px-[clamp(3px,1vw,12px)] py-[clamp(4px,0.7vw,8px)] leading-tight">
                    <div className="flex items-baseline justify-between gap-0.5 tabular-nums text-[clamp(7px,1.95vw,11.5px)] font-bold tracking-[-0.03em] text-[var(--ink)] sm:gap-1 sm:tracking-normal lg:text-[13px]">
                      <span>
                        {pad2(chart.luckCycles.startMonth)}/{step.startYear}
                      </span>
                      <span className="text-[var(--cinnabar)]">
                        {step.startAge}
                        {L.ageSuffix}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-baseline justify-between gap-0.5 text-[clamp(7px,1.95vw,11.5px)] leading-tight font-semibold tracking-[-0.03em] sm:gap-1 sm:font-serif sm:font-bold sm:tracking-normal lg:text-[14px]">
                      <span className="whitespace-nowrap">
                        <span
                          className={elDimClass(stem.element)}
                          style={{ color: ELEMENT_COLOR_VAR[stem.element] }}
                        >
                          {stem.name[locale]}
                        </span>{" "}
                        <span
                          className={elDimClass(branch.element)}
                          style={{ color: ELEMENT_COLOR_VAR[branch.element] }}
                        >
                          {branch.name[locale]}
                        </span>
                      </span>
                      <span className="shrink-0 font-sans text-[clamp(6.3px,1.7vw,10.5px)] font-semibold text-[var(--muted)] lg:text-[12.5px]">
                        {TEN_GOD_MINI[step.tenGod][locale]}
                      </span>
                    </div>
                  </div>

                  <ul className="py-0.5 sm:py-1 lg:py-1.5">
                    {step.annualPillars.map((ap) => {
                      const apStem = STEMS[ap.stemIndex];
                      const apBranch = BRANCHES[ap.branchIndex];
                      const isCurrentYear = ap.year === currentYear;

                      return (
                        <li
                          key={ap.year}
                          className={`relative flex items-baseline justify-between gap-0.5 px-[clamp(3px,1vw,12px)] py-[clamp(2px,0.55vw,6px)] leading-[1.26] sm:gap-1 ${
                            isCurrentYear
                              ? "bg-[var(--jade-soft)] font-bold"
                              : ""
                          }`}
                        >
                          {isCurrentYear && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-0 left-0 w-[2.5px] bg-[var(--jade)]"
                            />
                          )}
                          <span
                            className={`shrink-0 tabular-nums text-[clamp(6.8px,1.88vw,11px)] tracking-[-0.04em] sm:tracking-normal lg:text-[13px] ${
                              isCurrentYear
                                ? "font-bold text-[var(--jade)]"
                                : "font-medium text-[var(--muted)]"
                            }`}
                          >
                            {ap.year}
                          </span>
                          <span className="whitespace-nowrap text-[clamp(7px,1.95vw,11.5px)] font-semibold tracking-[-0.03em] sm:font-serif sm:font-bold sm:tracking-normal lg:text-[14.5px]">
                            <span
                              className={elDimClass(apStem.element)}
                              style={{ color: ELEMENT_COLOR_VAR[apStem.element] }}
                            >
                              {apStem.name[locale]}
                            </span>{" "}
                            <span
                              className={elDimClass(apBranch.element)}
                              style={{ color: ELEMENT_COLOR_VAR[apBranch.element] }}
                            >
                              {apBranch.name[locale]}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <p className="text-center text-[9.5px] leading-tight text-[var(--muted)] sm:text-[12px]">
          {L.watermarkFooter}
        </p>
      </div>
    </div>
  );
}
