"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { ELEMENTS_MENU_ITEMS } from "@/lib/site-config";
import { usePreferences } from "@/components/PreferencesProvider";

export function ElementsCategorySidebar() {
  const pathname = usePathname();
  const { locale, t } = usePreferences();

  return (
    <aside
      aria-label={locale === "vi" ? "Chuyên mục luận giải" : "Topics"}
      className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-2.5 shadow-xs"
    >
      <ul className="flex flex-col gap-1">
        {ELEMENTS_MENU_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                className={`flex min-h-[44px] items-center justify-between gap-2.5 rounded-xl px-3.5 py-2 text-[14.5px] transition-colors ${
                  active
                    ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                    : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span className="whitespace-nowrap">{item.label[locale]}</span>
                {!item.available && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#c69a4b]/35 bg-[#c69a4b]/12 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-[#9a7228] dark:text-[#e0ba72]">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    {t.elements.upcomingTag}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
