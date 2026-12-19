"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Quote, Star } from "lucide-react";

function BaguaIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polygon points="8.2,2.5 15.8,2.5 21.5,8.2 21.5,15.8 15.8,21.5 8.2,21.5 2.5,15.8 2.5,8.2" />
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 7.8a2.1 2.1 0 0 1 0 4.2 2.1 2.1 0 0 0 0 4.2" />
      <circle cx="12" cy="9.9" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="12" cy="14.1" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}
import { usePreferences } from "@/components/PreferencesProvider";

function Reveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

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
    <div className="w-full min-w-0 space-y-10 overflow-x-clip sm:space-y-12">
      {/* Borderless hero blending directly into the page canvas */}
      <section className="relative pt-3 pb-1 text-center sm:pt-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-0 mx-auto h-72 max-w-3xl bg-[radial-gradient(ellipse_at_center,_rgba(43,107,132,0.09)_0%,_rgba(198,154,75,0.07)_42%,_transparent_74%)]"
        />

        <div className="relative z-10">
          <div
            style={{ animationDelay: "0ms" }}
            className="animate-about-rise mx-auto inline-flex items-center gap-1.5 rounded-full border border-[var(--jade)]/30 bg-[linear-gradient(135deg,var(--jade-soft)_0%,var(--panel-body)_100%)] px-4 py-1 text-[12.5px] font-semibold tracking-wide text-[var(--jade)] shadow-2xs"
          >
            <BaguaIcon className="h-4 w-4" />
            <span>{A.heroBadge}</span>
          </div>

          <div
            style={{ animationDelay: "80ms" }}
            className="animate-about-rise mx-auto mt-5 max-w-3xl"
          >
            <div className="group relative overflow-hidden rounded-3xl border border-[#c69a4b]/35 bg-[#f7f0df] shadow-sm">
              <Image
                src="/images/founder.jpg"
                alt={A.founderAlt}
                width={1400}
                height={787}
                priority
                unoptimized
                className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 via-black/10 to-transparent"
              />
              <div className="absolute bottom-2.5 left-2.5 w-fit max-w-[calc(100%-20px)] rounded-xl border border-[var(--jade)]/30 bg-[linear-gradient(135deg,var(--jade-soft)_0%,var(--panel-body)_100%)] px-3 py-1.5 text-left shadow-xs backdrop-blur-sm sm:bottom-4 sm:left-4 sm:px-4 sm:py-2">
                <p className="font-serif text-[13px] leading-tight font-bold text-[var(--ink)] sm:text-[16px]">
                  {A.founderName}
                </p>
                <p className="mt-0.5 text-[10px] leading-tight font-medium text-[var(--jade)] sm:text-[12.5px]">
                  {A.founderRole}
                </p>
              </div>
            </div>
          </div>

          <div
            style={{ animationDelay: "160ms" }}
            className="animate-about-rise mt-7 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Link
              href="/lap-la-so"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--jade)] px-6 py-3 text-[15px] font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
            >
              <span>{A.ctaChart}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/ngu-hanh"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--jade)]/30 bg-[linear-gradient(135deg,var(--jade-soft)_0%,var(--panel-body)_100%)] px-6 py-3 text-[15px] font-semibold text-[var(--ink)] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--jade)]/60"
            >
              <Compass className="h-4 w-4 text-[var(--jade)]" aria-hidden="true" />
              <span>{A.ctaElements}</span>
            </Link>
          </div>

          <div style={{ animationDelay: "240ms" }} className="animate-about-rise">
            <LotusDivider />
          </div>
        </div>
      </section>

      {/* 1. Introduction */}
      <Reveal>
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
      </Reveal>

      {/* 2. Founding Story + Brand Banner */}
      <Reveal>
        <section className="rounded-3xl border border-[var(--jade)]/20 bg-[linear-gradient(135deg,var(--panel-body)_0%,var(--jade-soft)_60%,rgba(198,154,75,0.10)_100%)] p-5 shadow-xs sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_1.15fr] lg:items-center lg:gap-8">
            <div className="flex items-center justify-center rounded-2xl bg-[linear-gradient(150deg,var(--jade-soft)_0%,var(--panel-body)_65%,rgba(198,154,75,0.10)_100%)] p-4 sm:p-6">
              <Image
                src="/images/about-banner.png"
                alt={A.bannerAlt}
                width={1139}
                height={643}
                unoptimized
                className="mx-auto h-auto w-full object-contain drop-shadow-[0_6px_18px_rgba(31,74,62,0.08)]"
              />
            </div>

            <div className="space-y-4">
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[var(--panel-body)]/85 px-3 py-0.5 text-[12px] font-semibold tracking-wider text-[var(--jade)] uppercase">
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

              <blockquote className="rounded-2xl border border-[#c69a4b]/30 bg-[linear-gradient(150deg,rgba(198,154,75,0.10),var(--surface)_75%)] p-4.5 text-[14.5px] leading-relaxed font-medium text-[var(--ink)] sm:p-5 sm:text-[15px]">
                <Quote className="mb-2 h-4.5 w-4.5 text-[#c69a4b]" aria-hidden="true" />
                <p>{A.storyP3}</p>
              </blockquote>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 3. Experience */}
      <Reveal>
        <section className="rounded-3xl border border-[var(--jade)]/20 bg-[linear-gradient(150deg,var(--jade-soft)_0%,var(--panel-body)_65%)] p-6 shadow-xs sm:p-8">
          <div className="grid gap-6 md:grid-cols-[210px_minmax(0,1fr)] md:items-center">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--jade)]/20 bg-[var(--panel-body)]/90 px-5 py-6 text-center shadow-xs transition-transform duration-300 hover:scale-[1.02]">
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
      </Reveal>

      {/* 4. Client Testimonials */}
      <section className="space-y-6">
        <Reveal>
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
        </Reveal>

        <div className="grid min-w-0 gap-5 md:grid-cols-3 md:gap-6">
          {A.testimonials.map((item, idx) => (
            <Reveal key={item.name} delayMs={idx * 110} className="h-full min-w-0">
              <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[linear-gradient(180deg,var(--jade-soft)_0%,var(--panel-body)_34%)] p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[var(--jade)]/45 hover:shadow-md sm:p-6">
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
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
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
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
