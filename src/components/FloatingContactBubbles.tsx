"use client";

import { siteConfig } from "@/lib/site-config";

export function FloatingContactBubbles() {
  return (
    <div
      aria-label="Quick contact shortcuts"
      className="fixed right-4 bottom-5 z-40 flex flex-col gap-3 sm:right-6 sm:bottom-6"
    >
      <a
        href={siteConfig.contact.zaloHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat via Zalo"
        title="Zalo: 0708 763 253"
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#0068FF] text-white shadow-lg ring-2 ring-white/85 transition-transform duration-150 hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0068FF] dark:ring-black/30 sm:h-13 sm:w-13"
      >
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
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

      <a
        href={siteConfig.contact.messengerHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat via Messenger"
        title="Facebook Messenger"
        className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-[#0084FF] via-[#0099FF] to-[#A033FF] text-white shadow-lg ring-2 ring-white/85 transition-transform duration-150 hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0084FF] dark:ring-black/30 sm:h-13 sm:w-13"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true">
          <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.02.57.61.94 1.13.71l1.98-.87c.17-.08.36-.1.55-.06.91.25 1.87.38 2.88.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2Zm6.01 7.45-2.93 4.65c-.47.74-1.46.92-2.16.4l-2.33-1.75a.6.6 0 0 0-.72 0l-3.15 2.39c-.42.32-.97-.18-.69-.63l2.93-4.65c.47-.74 1.46-.92 2.16-.4l2.33 1.75a.6.6 0 0 0 .72 0l3.15-2.39c.42-.32.97.18.69.63Z" />
        </svg>
      </a>
    </div>
  );
}
