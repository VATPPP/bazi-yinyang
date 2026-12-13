"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";

function YinYangMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="16"
        cy="16"
        r="14.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M16 1.5A14.5 14.5 0 0 1 16 30.5A7.25 7.25 0 0 1 16 16A7.25 7.25 0 0 0 16 1.5Z"
        fill="currentColor"
      />
      <circle cx="16" cy="8.75" r="2.2" fill="currentColor" />
      <circle cx="16" cy="23.25" r="2.2" fill="var(--surface)" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { locale, t, theme, toggleLocale, toggleTheme } = usePreferences();

  const navItems = [
    { label: t.nav.chart, href: "/" },
    { label: t.nav.elements, href: "/ngu-hanh" },
    { label: t.nav.forum, href: "/dien-dan" },
    { label: t.nav.about, href: "/gioi-thieu" },
    { label: t.nav.account, href: "/tai-khoan" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 text-[var(--ink)]"
        >
          <YinYangMark className="h-7 w-7 shrink-0 text-[var(--jade)]" />
          <span className="font-serif text-[20px] font-bold tracking-tight whitespace-nowrap sm:text-[21px]">
            {t.brand}
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-3 lg:flex">
          <nav aria-label="Main navigation" className="flex items-center gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-2 text-[15px] whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                      : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 border-l border-[var(--border)] pl-3">
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t.controls.toggleLocale}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
            >
              {locale === "vi" ? "EN" : "VI"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.controls.toggleTheme}
              className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.controls.toggleLocale}
            className="rounded-full border border-[var(--border)] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--ink)]"
          >
            {locale === "vi" ? "EN" : "VI"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.controls.toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)]"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? t.controls.closeMenu : t.controls.openMenu}
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] text-[var(--ink)]"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--border)] bg-[var(--surface)] px-5 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                    active
                      ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                      : "font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
