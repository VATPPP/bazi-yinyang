"use client";

import { usePreferences } from "@/components/PreferencesProvider";

export function AccountView() {
  const { t } = usePreferences();

  return (
    <div className="mx-auto max-w-md space-y-6">
      <header className="space-y-2">
        <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
          {t.account.title}
        </h1>
        <p className="text-[15px] text-[var(--muted)]">{t.account.subtitle}</p>
      </header>

      <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-6">
        <p className="text-[14px] leading-relaxed text-[var(--muted)]">
          {t.account.note}
        </p>

        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-lg bg-[var(--jade)]/55 px-5 py-2.5 text-[14px] font-semibold text-white"
        >
          {t.account.button}
        </button>
      </section>
    </div>
  );
}
