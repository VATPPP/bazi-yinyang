"use client";

import Link from "next/link";
import { SocialLinks } from "@/components/SocialLinks";
import { usePreferences } from "@/components/PreferencesProvider";

export function Footer() {
  const { t } = usePreferences();

  const navItems = [
    { label: t.nav.chart, href: "/" },
    { label: t.nav.elements, href: "/ngu-hanh" },
    { label: t.nav.forum, href: "/dien-dan" },
    { label: t.nav.about, href: "/gioi-thieu" },
    { label: t.nav.account, href: "/tai-khoan" },
  ];

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)]/90">
      <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8">
        <div className="grid gap-8 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div className="space-y-2">
            <p className="font-serif text-[16px] font-bold text-[var(--ink)]">
              {t.brand}
            </p>
            <p className="text-[14px] leading-relaxed text-[var(--muted)]">
              {t.footer.tagline} {t.footer.disclaimer}
            </p>
          </div>

          <div>
            <p className="mb-2.5 text-[14px] font-semibold text-[var(--ink)]">
              {t.footer.menu}
            </p>
            <ul className="space-y-2 text-[14px]">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[var(--muted)] transition-colors hover:text-[var(--jade)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2.5 text-[14px] font-semibold text-[var(--ink)]">
              {t.footer.contact}
            </p>
            <SocialLinks variant="compact" />
          </div>
        </div>

        <p className="mt-8 border-t border-[var(--border)] pt-5 text-[13px] text-[var(--muted)]">
          © 2026 {t.brand}
        </p>
      </div>
    </footer>
  );
}
