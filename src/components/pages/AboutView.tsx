"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Quote, Sparkles, Star } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";

function LotusDivider() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto mt-10 flex max-w-lg items-center gap-4"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#c69a4b]/45 to-[#c69a4b]/75" />
      <svg
        viewBox="0 0 36 20"
        fill="none"
        className="h-5 w-9 shrink-0 text-[#b88938] dark:text-[#e0ba72]"
      >
        <path
          d="M18 3C16.2 7.5 16.2 12 18 16C19.8 12 19.8 7.5 18 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M18 16C14.2 14.8 11.8 11.6 12.2 7.2C14.8 8.3 16.8 11 18 16Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M18 16C21.8 14.8 24.2 11.6 23.8 7.2C21.2 8.3 19.2 11 18 16Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 15.5C9.5 15.5 12 16 18 16C24 16 26.5 15.5 29.5 15.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#c69a4b]/45 to-[#c69a4b]/75" />
    </div>
  );
}

export function AboutView() {
  const { t } = usePreferences();
  const A = t.about;

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Borderless hero blending directly into the page canvas */}
      <section className="relative px-2 pt-3 pb-1 text-center sm:pt-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-0 mx-auto h-72 max-w-3xl bg-[radial-gradient(ellipse_at_center,_rgba(43,107,132,0.09)_0%,_rgba(198,154,75,0.07)_42%,_transparent_74%)]"
        />

        <div className="relative z-10">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-[#c69a4b]/35 bg-[#c69a4b]/10 px-4 py-1 text-[12.5px] font-semibold tracking-wide text-[#9a7228] dark:text-[#e0ba72]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{A.heroBadge}</span>
          </div>

          <div className="mx-auto mt-5 max-w-2xl">
            <Image
              src="/images/about-banner.png"
              alt={A.bannerAlt}
              width={1139}
              height={643}
              priority
              unoptimized
              className="mx-auto h-auto w-full object-contain drop-shadow-[0_6px_18px_rgba(31,74,62,0.08)]"
            />
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/lap-la-so"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--jade)] px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <span>{A.ctaChart}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/ngu-hanh"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel-body)] px-6 py-3 text-[15px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--jade)]/50 hover:bg-[var(--jade-soft)]/50"
            >
              <Compass className="h-4 w-4 text-[var(--jade)]" aria-hidden="true" />
              <span>{A.ctaElements}</span>
            </Link>
          </div>

          <LotusDivider />
        </div>
      </section>

      {/* 1. Introduction (soft jade-to-warm-gold gradient) */}
      <section className="rounded-3xl border border-[var(--jade)]/20 bg-[linear-gradient(135deg,var(--jade-soft)_0%,var(--panel-body)_55%,rgba(198,154,75,0.10)_100%)] px-6 py-7 shadow-xs sm:px-9 sm:py-8">
        <div className="max-w-3xl space-y-3.5">
          <span className="inline-block rounded-full bg-[var(--panel-body)]/85 px-3 py-0.5 text-[12px] font-semibold tracking-wider text-[var(--jade)] uppercase">
            {A.introTag}
          </span>
          <h2 className="font-serif text-2xl font-bold text-[var(--ink)] sm:text-[26px]">
            {A.introTitle}
          </h2>
          <div className="space-y-2.5 border-l-2 border-[var(--jade)] pl-5 text-[15.5px] leading-relaxed text-[var(--ink)]">
            <p>{A.introP1}</p>
            <p className="font-semibold text-[var(--jade)]">{A.introP2}</p>
          </div>
        </div>
      </section>

      {/* 2. Founding Story */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--panel-body)] p-6 shadow-xs sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="space-y-3.5">
            <span className="inline-block rounded-full bg-[#c69a4b]/15 px-3 py-0.5 text-[12px] font-semibold tracking-wider text-[#9a7228] uppercase dark:text-[#e0ba72]">
              {A.storyTag}
            </span>
            <h2 className="font-serif text-2xl font-bold text-[var(--ink)] sm:text-[26px]">
              {A.storyTitle}
            </h2>
            <p className="text-[15.5px] font-semibold text-[var(--jade)]">
              {A.storyP1}
            </p>
            <p className="text-[15px] leading-relaxed text-[var(--muted)]">
              {A.storyP2}
            </p>
          </div>

          <blockquote className="rounded-2xl border border-[#c69a4b]/30 bg-[linear-gradient(150deg,rgba(198,154,75,0.10),var(--surface)_75%)] p-5 text-[15px] leading-relaxed font-medium text-[var(--ink)] sm:p-6">
            <Quote className="mb-2.5 h-5 w-5 text-[#c69a4b]" aria-hidden="true" />
            <p>{A.storyP3}</p>
          </blockquote>
        </div>
      </section>

      {/* 3. Experience (balanced horizontal stat + narrative card) */}
      <section className="rounded-3xl border border-[var(--jade)]/20 bg-[linear-gradient(150deg,var(--jade-soft)_0%,var(--panel-body)_65%)] p-6 shadow-xs sm:p-8">
        <div className="grid gap-6 md:grid-cols-[210px_minmax(0,1fr)] md:items-center">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--jade)]/20 bg-[var(--panel-body)]/90 px-5 py-6 text-center shadow-xs">
            <p className="font-serif text-3xl font-bold text-[var(--jade)] sm:text-[36px]">
              {A.expStat}
            </p>
            <p className="mt-1.5 text-[13px] leading-snug font-medium text-[var(--muted)]">
              {A.expStatLabel}
            </p>
          </div>

          <div className="space-y-3">
            <span className="inline-block rounded-full bg-[var(--panel-body)]/85 px-3 py-0.5 text-[12px] font-semibold tracking-wider text-[var(--jade)] uppercase">
              {A.expTag}
            </span>
            <h2 className="font-serif text-2xl font-bold text-[var(--ink)] sm:text-[26px]">
              {A.expTitle}
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[var(--ink)]">
              {A.expP1}
            </p>
          </div>
        </div>
      </section>

      {/* 4. Client Testimonials */}
      <section className="space-y-6">
        <div className="space-y-2 text-center">
          <span className="inline-block rounded-full bg-[var(--jade-soft)] px-3.5 py-0.5 text-[12px] font-semibold tracking-wider text-[var(--jade)] uppercase">
            {A.testimonialsTag}
          </span>
          <h2 className="font-serif text-2xl font-bold text-[var(--ink)] sm:text-[28px]">
            {A.testimonialsTitle}
          </h2>
          <p className="mx-auto max-w-2xl text-[15px] text-[var(--muted)]">
            {A.testimonialsSub}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {A.testimonials.map((item) => (
            <article
              key={item.name}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[linear-gradient(180deg,var(--jade-soft)_0%,var(--panel-body)_34%)] p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[var(--jade)]/45 hover:shadow-md"
            >
              <Quote
                aria-hidden="true"
                className="pointer-events-none absolute top-5 right-5 h-11 w-11 text-[var(--jade)] opacity-[0.07] transition-opacity duration-200 group-hover:opacity-[0.12]"
              />

              <div className="flex flex-col items-center text-center">
                <div className="relative h-22 w-22 overflow-hidden rounded-full shadow-sm ring-2 ring-[#c69a4b]/60 ring-offset-3 ring-offset-[var(--panel-body)] transition-transform duration-200 group-hover:scale-[1.03]">
                  <Image
                    src={item.avatar}
                    alt={item.name}
                    width={176}
                    height={176}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </div>

                <h3 className="mt-4 font-serif text-[18px] font-bold text-[var(--ink)]">
                  {item.name}
                </h3>
                <p className="mt-0.5 text-[13px] font-medium text-[var(--muted)]">
                  {item.role}
                </p>

                <div
                  aria-label="5 out of 5 stars"
                  className="mt-2.5 flex items-center gap-0.5 text-[#c69a4b]"
                >
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-3.5 w-3.5 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              <p className="mt-4 flex-1 border-t border-[var(--border)]/75 pt-4 text-[14.5px] leading-relaxed text-[var(--ink)]/90">
                “{item.quote}”
              </p>

              <div className="mt-5 flex justify-center">
                <span className="inline-flex items-center rounded-full border border-[var(--jade)]/20 bg-[var(--jade-soft)]/70 px-3 py-1 text-[12px] font-semibold text-[var(--jade)]">
                  {item.tag}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
