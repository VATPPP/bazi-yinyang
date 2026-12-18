"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, Check, Download } from "lucide-react";
import { toPng } from "html-to-image";
import { useAuth } from "@/components/AuthProvider";
import { usePreferences } from "@/components/PreferencesProvider";
import { BaziChartSheet } from "@/components/bazi/BaziChartSheet";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { createSavedChart } from "@/lib/supabase/saved-charts";
import {
  BRANCHES,
  SHEN_SHA_META,
  STEMS,
  type BaziChartResult,
  type BaziInput,
  type ChartInteraction,
} from "@/lib/bazi/engine";
import type { PillarPosition } from "@/lib/bazi/constants";
import {
  ELEMENT_COLOR_VAR,
  ELEMENT_SHORT_NAME,
  INTERACTION_TYPE_LABELS,
  PILLAR_SHORT_LABELS,
  WARNING_MESSAGES,
  getBaziLabels,
} from "@/lib/bazi/labels";
import type { Locale } from "@/lib/i18n";

interface BaziChartResultViewProps {
  chart: BaziChartResult;
  input?: BaziInput;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatInteractionLine(
  item: ChartInteraction,
  chart: BaziChartResult,
  locale: Locale,
): string {
  const isStem = item.type === "stem_combine";
  const pairText = item.positions
    .map((pos: PillarPosition) => {
      const p = chart.pillars[pos];
      if (!p) return PILLAR_SHORT_LABELS[pos][locale];
      const charName = isStem
        ? STEMS[p.stemIndex].name[locale]
        : BRANCHES[p.branchIndex].name[locale];
      return `${PILLAR_SHORT_LABELS[pos][locale]}(${charName})`;
    })
    .join("-");

  const typeLabel = INTERACTION_TYPE_LABELS[item.type][locale].toUpperCase();
  const elementSuffix = item.resultElement
    ? ` ${ELEMENT_SHORT_NAME[item.resultElement][locale]}`
    : "";

  // Preserve trio context for punishment (e.g., "(Sửu–Tuất–Mùi)").
  const trioMatch = item.label[locale].match(/\(([^)]+)\)$/);
  const trioSuffix = trioMatch ? ` (${trioMatch[1]})` : "";

  return `${pairText}: ${typeLabel}${elementSuffix}${trioSuffix}`;
}

export function BaziChartResultView({ chart, input }: BaziChartResultViewProps) {
  const { locale, theme } = usePreferences();
  const { configured, user } = useAuth();
  const L = getBaziLabels(locale);
  const currentYear = new Date().getFullYear();

  const posterRef = useRef<HTMLDivElement>(null);
  const [exportStatus, setExportStatus] = useState<
    "idle" | "exporting" | "done" | "error"
  >("idle");
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  const stemInteractions = chart.interactions.filter(
    (item) => item.type === "stem_combine",
  );
  const branchInteractions = chart.interactions.filter(
    (item) => item.type !== "stem_combine",
  );
  const auspiciousStars = chart.shenSha.filter((s) => s.category === "auspicious");
  const otherStars = chart.shenSha.filter((s) => s.category !== "auspicious");

  const handleExportPng = async () => {
    if (!posterRef.current || exportStatus === "exporting") return;
    setExportStatus("exporting");
    try {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        await document.fonts.ready;
      }
      const bgColor = theme === "dark" ? "#1e2321" : "#f1efea";
      const pixelRatio = 2;
      const rawDataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio,
        backgroundColor: bgColor,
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

      {/* Main mobile-first Bazi chart sheet (Header + Four Pillars + Luck Cycles) */}
      <BaziChartSheet chart={chart} locale={locale} currentYear={currentYear} />

      {/* Off-screen fixed-width poster container for consistent 4-column PNG export on mobile & desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-[-9999px] w-[960px]"
      >
        <div ref={posterRef} className="space-y-4">
          <BaziChartSheet
            chart={chart}
            locale={locale}
            currentYear={currentYear}
            poster
          />
          <p className="text-center text-[12px] text-[var(--muted)]">
            {L.watermarkFooter}
          </p>
        </div>
      </div>

      {/* Stem & Branch Relations */}
      <section className="space-y-3">
        <h3 className="font-serif text-[18px] font-bold text-[var(--ink)] sm:text-[20px]">
          {L.relationsTitle}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-4 sm:p-5">
            <h4 className="text-[13.5px] font-bold text-[var(--ink)] sm:text-[14px]">
              {L.stemRelations}
            </h4>
            {stemInteractions.length === 0 ? (
              <p className="mt-2 text-[13px] text-[var(--muted)]">{L.noneValue}</p>
            ) : (
              <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-[var(--ink)] sm:text-[13.5px]">
                {stemInteractions.map((item, idx) => (
                  <li key={`${item.type}-${idx}`}>
                    {formatInteractionLine(item, chart, locale)}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-4 sm:p-5">
            <h4 className="text-[13.5px] font-bold text-[var(--ink)] sm:text-[14px]">
              {L.branchRelations}
            </h4>
            {branchInteractions.length === 0 ? (
              <p className="mt-2 text-[13px] text-[var(--muted)]">{L.noneValue}</p>
            ) : (
              <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-[var(--ink)] sm:text-[13.5px]">
                {branchInteractions.map((item, idx) => (
                  <li key={`${item.type}-${idx}`}>
                    {formatInteractionLine(item, chart, locale)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Five Elements Distribution & Day Master Overview */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
        <div className="flex flex-col justify-between gap-1 border-b border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 sm:flex-row sm:items-center sm:px-6 sm:py-3.5">
          <h3 className="font-serif text-[17px] font-bold text-[var(--ink)] sm:text-lg">
            {L.elementsTitle}
          </h3>
          <span className="text-[12px] text-[var(--muted)] sm:text-[12.5px]">
            {L.elementsNote}
          </span>
        </div>

        <div className="grid gap-6 p-4 sm:gap-8 sm:p-6 md:grid-cols-2">
          {/* Element Bars */}
          <div className="space-y-3">
            {chart.elements.stats.map((stat) => (
              <div key={stat.element} className="space-y-1">
                <div className="flex items-center justify-between text-[13px] sm:text-[13.5px]">
                  <span className="inline-flex items-center gap-2 font-semibold text-[var(--ink)]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: ELEMENT_COLOR_VAR[stat.element],
                      }}
                    />
                    {ELEMENT_SHORT_NAME[stat.element][locale]}
                  </span>
                  <span className="text-[12.5px] text-[var(--muted)] sm:text-[13px]">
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
          <div className="space-y-3.5">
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

            <dl className="divide-y divide-[var(--border)] text-[13.5px] sm:text-[14px]">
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
                <dd className="flex flex-wrap items-center justify-end gap-1.5 text-[12px] font-semibold sm:text-[12.5px]">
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
      </section>

      {/* Symbolic Stars Glossary (collapsible so main chart stays compact on mobile) */}
      {chart.shenSha.length > 0 && (
        <details className="group rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3.5 text-[14.5px] font-semibold text-[var(--ink)] select-none sm:px-6">
            <span className="font-serif text-[16px] font-bold">
              {L.shenShaTitle} ({chart.shenSha.length})
            </span>
            <span className="text-[12.5px] font-medium text-[var(--muted)] transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>

          <div className="space-y-5 border-t border-[var(--border)] p-4 sm:p-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <h4 className="text-[13.5px] font-semibold text-[var(--cinnabar)]">
                  {L.auspiciousGroup} ({auspiciousStars.length})
                </h4>
                {auspiciousStars.length === 0 ? (
                  <p className="text-[13px] text-[var(--muted)]">—</p>
                ) : (
                  <ul className="divide-y divide-[var(--border)]">
                    {auspiciousStars.map((hit) => {
                      const meta = SHEN_SHA_META[hit.id];
                      return (
                        <li key={hit.id} className="space-y-1 py-2.5 first:pt-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[14px] font-semibold text-[var(--ink)]">
                              {meta.name[locale]}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {hit.positions.map((pos) => (
                                <span
                                  key={pos}
                                  className="rounded-md bg-[var(--jade-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--jade)]"
                                >
                                  {PILLAR_SHORT_LABELS[pos][locale]}
                                </span>
                              ))}
                            </div>
                          </div>
                          <p className="text-[12.5px] leading-relaxed text-[var(--muted)]">
                            {meta.meaning[locale]}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="space-y-3">
                <h4 className="text-[13.5px] font-semibold text-[var(--muted)]">
                  {L.cautionGroup} ({otherStars.length})
                </h4>
                {otherStars.length === 0 ? (
                  <p className="text-[13px] text-[var(--muted)]">—</p>
                ) : (
                  <ul className="divide-y divide-[var(--border)]">
                    {otherStars.map((hit) => {
                      const meta = SHEN_SHA_META[hit.id];
                      return (
                        <li key={hit.id} className="space-y-1 py-2.5 first:pt-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[14px] font-semibold text-[var(--ink)]">
                              {meta.name[locale]}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {hit.positions.map((pos) => (
                                <span
                                  key={pos}
                                  className="rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]"
                                >
                                  {PILLAR_SHORT_LABELS[pos][locale]}
                                </span>
                              ))}
                            </div>
                          </div>
                          <p className="text-[12.5px] leading-relaxed text-[var(--muted)]">
                            {meta.meaning[locale]}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <p className="border-t border-[var(--border)] pt-3.5 text-[12px] text-[var(--muted)]">
              {L.shenShaDisclaimer}
            </p>
          </div>
        </details>
      )}
    </div>
  );
}
