"use client";

import { siteConfig, type SocialLink } from "@/lib/site-config";
import { usePreferences } from "@/components/PreferencesProvider";

function SocialIcon({ type }: { type: SocialLink["key"] }) {
  if (type === "facebook") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-4.5 w-4.5 shrink-0 text-[#1877F2]"
      >
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
      </svg>
    );
  }

  if (type === "tiktok") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-4.5 w-4.5 shrink-0 text-[var(--ink)]"
      >
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V9.04a6.34 6.34 0 0 0-.96-.08A6.33 6.33 0 0 0 3.16 15.3 6.33 6.33 0 0 0 9.49 21.6a6.33 6.33 0 0 0 6.33-6.33V8.76a8.28 8.28 0 0 0 4.82 1.54V6.86a4.8 4.8 0 0 1-1.05-.17Z" />
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[5px] bg-[#0068FF] text-[10px] leading-none font-bold text-white"
    >
      Z
    </span>
  );
}

interface SocialLinksProps {
  variant?: "compact" | "detailed";
}

export function SocialLinks({ variant = "compact" }: SocialLinksProps) {
  const { t } = usePreferences();

  if (variant === "detailed") {
    return (
      <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
        {siteConfig.socials.map((social) => (
          <a
            key={social.key}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-5 py-4 transition-colors hover:bg-[var(--surface-muted)]/60"
          >
            <div className="flex items-center gap-3.5">
              <SocialIcon type={social.key} />
              <div>
                <p className="text-[15px] font-semibold text-[var(--ink)]">
                  {social.label}
                </p>
                <p className="text-sm text-[var(--muted)]">
                  {t.socials[social.key]}
                </p>
              </div>
            </div>
            <span className="text-sm font-medium text-[var(--jade)]">
              {t.socials.open}
            </span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <ul className="space-y-2.5 text-[14px]">
      {siteConfig.socials.map((social) => (
        <li key={social.key}>
          <a
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 font-medium text-[var(--ink)] transition-colors hover:text-[var(--jade)]"
          >
            <SocialIcon type={social.key} />
            <span>{social.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
