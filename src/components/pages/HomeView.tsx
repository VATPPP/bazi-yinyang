"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePreferences } from "@/components/PreferencesProvider";
import { BaziForm } from "@/components/bazi/BaziForm";
import { BaziChartResultView } from "@/components/bazi/BaziChartResultView";
import { calculateBaziChart, type BaziInput } from "@/lib/bazi/engine";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { savedChartToBaziInput } from "@/lib/supabase/types";

const DEFAULT_INPUT: BaziInput = {
  name: "",
  calendarType: "solar",
  year: 1995,
  month: 5,
  day: 15,
  isLeapMonth: false,
  timeMode: "exact",
  hour: 10,
  minute: 30,
  shichenIndex: 5,
  gender: "male",
  tzOffsetHours: 7,
};

export function HomeView() {
  const { t } = usePreferences();
  const [input, setInput] = useState<BaziInput | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [formSeed, setFormSeed] = useState<{ key: string; value: BaziInput }>({
    key: "default",
    value: DEFAULT_INPUT,
  });

  const handleCalculate = (next: BaziInput) => {
    setInput(next);
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  // Load a saved chart when navigated from /tai-khoan with ?chart=<id>.
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const params = new URLSearchParams(window.location.search);
    const chartId = params.get("chart");
    if (!chartId) return;

    let active = true;
    const loadSaved = async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("saved_charts")
          .select("*")
          .eq("id", chartId)
          .maybeSingle();
        if (error || !data || !active) return;
        const nextInput = savedChartToBaziInput(data);
        setFormSeed({ key: data.id, value: nextInput });
        setInput(nextInput);
      } catch {
        // Ignore invalid or unauthorized chart IDs silently.
      }
    };
    void loadSaved();
    return () => {
      active = false;
    };
  }, []);

  const chart = useMemo(() => (input ? calculateBaziChart(input) : null), [input]);
  const chartKey = chart
    ? `${chart.solarDate.year}-${chart.solarDate.month}-${chart.solarDate.day}-${chart.timeMode}-${chart.hour}-${chart.minute}-${chart.shichenIndex}-${chart.gender}-${chart.name}`
    : "";

  return (
    <div className="space-y-9">
      <section className="animate-about-rise space-y-3.5">
        <h1 className="font-serif text-[28px] leading-snug font-bold text-[var(--ink)] sm:text-[36px] lg:text-[40px] lg:whitespace-nowrap">
          {t.home.title}
        </h1>
        <p className="text-[16px] leading-relaxed text-[var(--muted)] sm:text-[17px]">
          {t.home.subtitle}
        </p>
        <div className="flex flex-wrap items-center gap-3.5 pt-1">
          <Link
            href="/ngu-hanh"
            className="rounded-lg bg-[var(--jade)] px-6 py-3 text-[16px] font-semibold text-[var(--jade-fg)] transition-opacity hover:opacity-90"
          >
            {t.home.primaryCta}
          </Link>
          <Link
            href="/#footer-contact"
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-[16px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            {t.home.secondaryCta}
          </Link>
        </div>
      </section>

      <div
        style={{ animationDelay: "90ms" }}
        className="animate-about-rise"
      >
        <BaziForm
          key={formSeed.key}
          initialValue={formSeed.value}
          onCalculate={handleCalculate}
        />
      </div>

      {chart && input && (
        <div ref={resultRef} className="scroll-mt-24 animate-page-enter">
          <BaziChartResultView key={chartKey} chart={chart} input={input} />
        </div>
      )}
    </div>
  );
}
