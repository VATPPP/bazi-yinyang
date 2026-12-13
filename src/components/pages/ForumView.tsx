"use client";

import { usePreferences } from "@/components/PreferencesProvider";

export function ForumView() {
  const { t } = usePreferences();

  return (
    <div className="space-y-8">
      <header className="max-w-2xl space-y-2.5">
        <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
          {t.forum.title}
        </h1>
        <p className="text-[16px] leading-relaxed text-[var(--muted)]">
          {t.forum.subtitle}
        </p>
      </header>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-4">
        {t.forum.topics.map((topic, index) => (
          <span
            key={topic}
            className={`rounded-md px-3.5 py-1.5 text-[14px] font-medium ${
              index === 0
                ? "bg-[var(--jade)] text-white"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            {topic}
          </span>
        ))}
      </div>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] px-6 py-10 text-center">
        <p className="font-serif text-lg font-bold text-[var(--ink)]">
          {t.forum.emptyTitle}
        </p>
        <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[var(--muted)]">
          {t.forum.emptyDesc}
        </p>
      </section>
    </div>
  );
}
