"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { usePreferences } from "@/components/PreferencesProvider";

export function Footer() {
  const { t } = usePreferences();

  const navItems = [
    { label: t.nav.about, href: "/" },
    { label: t.nav.chart, href: "/lap-la-so" },
    { label: t.nav.elements, href: "/ngu-hanh" },
    { label: t.nav.forum, href: "/dien-dan" },
    { label: t.nav.account, href: "/tai-khoan" },
  ];

  const socialButtons = [
    {
      key: "facebook",
      label: "Facebook",
      href: siteConfig.socials.find((s) => s.key === "facebook")!.href,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4.5 w-4.5" aria-hidden="true">
          <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
        </svg>
      ),
    },
    {
      key: "zalo",
      label: "Zalo",
      href: siteConfig.contact.zaloHref,
      icon: (
        <span className="text-[11.5px] leading-none font-bold tracking-tight" aria-hidden="true">
          Zalo
        </span>
      ),
    },
    {
      key: "messenger",
      label: "Messenger",
      href: siteConfig.contact.messengerHref,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4.5 w-4.5" aria-hidden="true">
          <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.02.57.61.94 1.13.71l1.98-.87c.17-.08.36-.1.55-.06.91.25 1.87.38 2.88.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2Zm6.01 7.45-2.93 4.65c-.47.74-1.46.92-2.16.4l-2.33-1.75a.6.6 0 0 0-.72 0l-3.15 2.39c-.42.32-.97-.18-.69-.63l2.93-4.65c.47-.74 1.46-.92 2.16-.4l2.33 1.75a.6.6 0 0 0 .72 0l3.15-2.39c.42-.32.97.18.69.63Z" />
        </svg>
      ),
    },
    {
      key: "tiktok",
      label: "TikTok",
      href: siteConfig.socials.find((s) => s.key === "tiktok")!.href,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4.5 w-4.5" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V9.04a6.34 6.34 0 0 0-.96-.08A6.33 6.33 0 0 0 3.16 15.3 6.33 6.33 0 0 0 9.49 21.6a6.33 6.33 0 0 0 6.33-6.33V8.76a8.28 8.28 0 0 0 4.82 1.54V6.86a4.8 4.8 0 0 1-1.05-.17Z" />
        </svg>
      ),
    },
  ];

  return (
    <footer
      id="footer-contact"
      className="mt-auto w-full overflow-x-clip border-t border-[var(--border)] bg-[var(--surface)]/95"
    >
      <div className="mx-auto max-w-[1120px] px-5 py-10 sm:px-8">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1.05fr_0.95fr] md:items-center">
          {/* Prominent brand identity */}
          <div className="flex items-center gap-4 sm:gap-5">
            <Image
              src="/images/logo.png"
              alt={t.brand}
              width={96}
              height={96}
              unoptimized
              className="h-20 w-20 shrink-0 rounded-full object-cover shadow-sm ring-2 ring-[#c69a4b]/45 sm:h-24 sm:w-24"
            />
            <div className="space-y-1.5">
              <p className="font-serif text-[22px] leading-tight font-bold text-[var(--ink)] sm:text-[26px]">
                {t.brand}
              </p>
              <p className="text-[14px] leading-relaxed text-[var(--muted)]">
                {t.footer.tagline}
              </p>
            </div>
          </div>

          {/* Direct phone & email */}
          <div className="space-y-3 text-[15px]">
            <a
              href={siteConfig.contact.phoneHref}
              className="flex items-center gap-3 font-medium text-[var(--ink)] transition-colors hover:text-[var(--jade)]"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--jade-soft)] text-[var(--jade)]">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{siteConfig.contact.phone}</span>
            </a>
            <a
              href={siteConfig.contact.emailHref}
              className="flex items-center gap-3 font-medium text-[var(--ink)] transition-colors hover:text-[var(--jade)]"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--jade-soft)] text-[var(--jade)]">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="break-all">{siteConfig.contact.email}</span>
            </a>
          </div>

          {/* Social channels */}
          <div className="space-y-3 md:justify-self-end">
            <p className="text-[13px] font-bold tracking-wider text-[var(--ink)] uppercase">
              {t.footer.connectTitle}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {socialButtons.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className="inline-flex h-10.5 w-10.5 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--panel-body)] text-[var(--ink)] transition-all hover:border-[var(--jade)] hover:bg-[var(--jade-soft)] hover:text-[var(--jade)]"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom navigation & copyright */}
        <div className="mt-8 flex flex-col gap-3 border-t border-[var(--border)] pt-5 text-[13px] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2027 {t.brand} · {t.footer.disclaimer}
          </p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[var(--jade)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
