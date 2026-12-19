"use client";

import Link from "next/link";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { ElementsCategorySidebar } from "@/components/ElementsCategorySidebar";
import { usePreferences } from "@/components/PreferencesProvider";
import {
  ELEMENTS_MENU_ITEMS,
  type UpcomingFeatureSlug,
} from "@/lib/site-config";

interface ComingSoonFeatureViewProps {
  slug: UpcomingFeatureSlug;
}

export function ComingSoonFeatureView({ slug }: ComingSoonFeatureViewProps) {
  const { locale, t } = usePreferences();
  const item = ELEMENTS_MENU_ITEMS.find((entry) => entry.key === slug);
  const title = item ? item.label[locale] : t.elements.comingSoonBadge;
  const teaser = item?.teaser?.[locale];

  return (
    <div className="grid gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:items-start">
      <ElementsCategorySidebar />

      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[radial-gradient(ellipse_at_top,_rgba(198,154,75,0.14),_transparent_58%),var(--panel-body)] px-6 py-12 text-center sm:px-10 sm:py-14">
        <div className="animate-soft-float mx-auto mb-5 inline-flex h-13 w-13 items-center justify-center rounded-2xl border border-[#c69a4b]/35 bg-[#c69a4b]/15 text-[#9a7228] dark:text-[#e0ba72]">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c69a4b]/35 bg-[#c69a4b]/12 px-4 py-1 text-[12.5px] font-semibold text-[#9a7228] dark:text-[#e0ba72]">
            {t.elements.comingSoonBadge}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          {title}
        </h1>

        {teaser && (
          <p className="mx-auto mt-4 max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 px-5 py-4 text-[15px] leading-relaxed font-medium text-[var(--ink)]">
            {teaser}
          </p>
        )}

        <p className="mx-auto mt-4 max-w-md text-[14.5px] leading-relaxed text-[var(--muted)]">
          {t.elements.comingSoonDesc}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/lap-la-so"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--jade)] px-5 py-2.5 text-[14.5px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            <span>{t.elements.goToChart}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/ngu-hanh"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-[14.5px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            <Compass className="h-4 w-4 text-[var(--jade)]" aria-hidden="true" />
            <span>{t.elements.backToElements}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
