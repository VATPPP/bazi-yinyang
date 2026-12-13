"use client";

import Link from "next/link";
import { usePreferences } from "@/components/PreferencesProvider";

export function HomeView() {
  const { t } = usePreferences();

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="font-serif text-[28px] leading-snug font-bold text-[var(--ink)] sm:text-[36px] lg:text-[40px] lg:whitespace-nowrap">
          {t.home.title}
        </h1>
        <p className="text-[16px] leading-relaxed text-[var(--muted)] sm:text-[17px]">
          {t.home.subtitle}
        </p>
        <div className="flex flex-wrap items-center gap-3.5 pt-2">
          <Link
            href="/ngu-hanh"
            className="rounded-lg bg-[var(--jade)] px-6 py-3 text-[16px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            {t.home.primaryCta}
          </Link>
          <Link
            href="/gioi-thieu"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-[16px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            {t.home.secondaryCta}
          </Link>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-muted)]/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <h2 className="font-serif text-lg font-bold text-[var(--ink)]">
            {t.home.previewTitle}
          </h2>
          <span className="text-[13px] font-medium text-[var(--muted)]">
            {t.home.previewStatus}
          </span>
        </div>

        <div className="grid grid-cols-2 divide-x divide-y divide-[var(--border)] sm:grid-cols-4 sm:divide-y-0">
          {t.home.pillars.map((pillar) => (
            <div key={pillar.label} className="px-4 py-6 text-center">
              <p className="text-[13px] font-semibold text-[var(--muted)]">
                {pillar.label}
              </p>
              <p className="mt-2 font-serif text-2xl font-bold text-[var(--ink)]">
                {pillar.stem}
              </p>
              <p className="font-serif text-2xl font-bold text-[var(--jade)]">
                {pillar.branch}
              </p>
              <p className="mt-2 text-[13px] text-[var(--muted)]">
                {pillar.element}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--border)] px-5 py-3.5 text-[13px] text-[var(--muted)] sm:px-6">
          {t.home.previewFooter}
        </div>
      </section>
    </div>
  );
}
