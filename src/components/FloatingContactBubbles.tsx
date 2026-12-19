"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, ChevronUp, Copy, CupSoda, MessageCircle, X } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import { siteConfig } from "@/lib/site-config";

export function FloatingContactBubbles() {
  const { locale, t } = usePreferences();
  const D = t.donate;
  const [expanded, setExpanded] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleLabel = expanded
    ? locale === "vi"
      ? "Thu gọn tiện ích"
      : "Collapse shortcuts"
    : locale === "vi"
      ? "Liên hệ & ủng hộ"
      : "Contact & support";

  useEffect(() => {
    if (!donateOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDonateOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [donateOpen]);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.donate.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      {/* Unified collapsible quick-action dock (Donate QR, Zalo, Messenger) */}
      <div
        data-export-hide="true"
        aria-label={toggleLabel}
        className="fixed right-3 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6"
      >
        <div
          aria-hidden={!expanded}
          className={`flex flex-col items-end gap-2.5 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            expanded
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-3 scale-95 opacity-0"
          }`}
        >
          {/* Donate QR */}
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[var(--border)] bg-[var(--panel-body)]/95 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap text-[var(--ink)] shadow-sm backdrop-blur-xs sm:text-[12px]">
              {D.shortLabel}
            </span>
            <button
              type="button"
              tabIndex={expanded ? 0 : -1}
              onClick={() => {
                setDonateOpen(true);
                setExpanded(false);
              }}
              aria-label={D.buttonLabel}
              title={D.buttonLabel}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-gradient-to-tr from-[#c28a2e] to-[#dfb058] text-white shadow-lg ring-2 ring-white/85 transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c28a2e] dark:ring-black/30 sm:h-12 sm:w-12"
            >
              <CupSoda className="h-5 w-5 sm:h-5.5 sm:w-5.5" aria-hidden="true" />
            </button>
          </div>

          {/* Zalo */}
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[var(--border)] bg-[var(--panel-body)]/95 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap text-[var(--ink)] shadow-sm backdrop-blur-xs sm:text-[12px]">
              Zalo
            </span>
            <a
              tabIndex={expanded ? 0 : -1}
              href={siteConfig.contact.zaloHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat via Zalo"
              title="Zalo: 0708 763 253"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0068FF] text-white shadow-lg ring-2 ring-white/85 transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0068FF] dark:ring-black/30 sm:h-12 sm:w-12"
            >
              <svg viewBox="0 0 36 36" className="h-6.5 w-6.5 sm:h-7 sm:w-7" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M18 4C10.27 4 4 9.73 4 16.8c0 3.74 1.76 7.11 4.57 9.45-.19 1.65-.89 3.31-1.92 4.49-.18.21-.01.53.27.49 2.32-.32 4.86-1.15 6.45-2.21 1.46.38 3.01.58 4.63.58 7.73 0 14-5.73 14-12.8S25.73 4 18 4Z"
                />
                <text
                  x="18"
                  y="20.6"
                  textAnchor="middle"
                  fill="#0068FF"
                  fontSize="10.2"
                  fontWeight="800"
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  Zalo
                </text>
              </svg>
            </a>
          </div>

          {/* Messenger */}
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[var(--border)] bg-[var(--panel-body)]/95 px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap text-[var(--ink)] shadow-sm backdrop-blur-xs sm:text-[12px]">
              Messenger
            </span>
            <a
              tabIndex={expanded ? 0 : -1}
              href={siteConfig.contact.messengerHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat via Messenger"
              title="Facebook Messenger"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#0084FF] via-[#0099FF] to-[#A033FF] text-white shadow-lg ring-2 ring-white/85 transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0084FF] dark:ring-black/30 sm:h-12 sm:w-12"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5.5 w-5.5 sm:h-6 sm:w-6" aria-hidden="true">
                <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.02.57.61.94 1.13.71l1.98-.87c.17-.08.36-.1.55-.06.91.25 1.87.38 2.88.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2Zm6.01 7.45-2.93 4.65c-.47.74-1.46.92-2.16.4l-2.33-1.75a.6.6 0 0 0-.72 0l-3.15 2.39c-.42.32-.97-.18-.69-.63l2.93-4.65c.47-.74 1.46-.92 2.16-.4l2.33 1.75a.6.6 0 0 0 .72 0l3.15-2.39c.42-.32.97.18.69.63Z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Toggle button */}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label={toggleLabel}
          title={toggleLabel}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--jade)] text-white shadow-lg ring-2 ring-white/85 transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jade)] dark:ring-black/30 sm:h-12 sm:w-12"
        >
          {expanded ? (
            <ChevronUp className="h-5 w-5 rotate-180 transition-transform duration-200" aria-hidden="true" />
          ) : (
            <MessageCircle className="h-5 w-5 transition-transform duration-200" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Donate QR Modal */}
      {donateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="donate-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setDonateOpen(false)}
        >
          <div
            className="animate-modal-in relative w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--panel-body)] p-6 text-center shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDonateOpen(false)}
              aria-label={D.closeLabel}
              className="absolute top-4 right-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#c69a4b]/35 bg-[#c69a4b]/15 text-[#9a7228] dark:text-[#e0ba72]">
              <CupSoda className="h-5.5 w-5.5" aria-hidden="true" />
            </div>

            <h2
              id="donate-modal-title"
              className="mt-3 font-serif text-xl font-bold text-[var(--ink)]"
            >
              {D.title}
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted)]">
              {D.subtitle}
            </p>

            {/* Keep QR on a pure white frame so banking apps scan reliably in both themes */}
            <div className="mx-auto mt-5 w-fit rounded-2xl border border-[#e5dfd2] bg-white p-3 shadow-xs">
              <Image
                src={siteConfig.donate.qrImage}
                alt={D.title}
                width={220}
                height={220}
                unoptimized
                className="h-52 w-52 object-contain sm:h-56 sm:w-56"
              />
            </div>

            <p className="mt-2.5 text-[12px] text-[var(--muted)]">{D.scanHint}</p>

            <div className="mt-4 space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left text-[13.5px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--muted)]">{D.accountHolder}</span>
                <span className="font-semibold text-[var(--ink)]">
                  {siteConfig.donate.accountName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[var(--border)]/70 pt-2">
                <span className="text-[var(--muted)]">{D.accountNumber}</span>
                <div className="flex items-center gap-2">
                  <span className="tabular-nums font-semibold text-[var(--ink)]">
                    {siteConfig.donate.accountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyAccount()}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11.5px] font-semibold transition-colors ${
                      copied
                        ? "border-[var(--jade)] bg-[var(--jade-soft)] text-[var(--jade)]"
                        : "border-[var(--border)] bg-[var(--panel-body)] text-[var(--ink)] hover:border-[var(--jade)]/60"
                    }`}
                  >
                    {copied ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    {copied ? D.copiedBtn : D.copyBtn}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
