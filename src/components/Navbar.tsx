"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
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
  const { user, profile, signOut } = useAuth();

  const rawUserName =
    profile?.display_name?.trim() ||
    user?.email?.split("@")[0]?.trim() ||
    "";
  const userInitial = (rawUserName || "U").charAt(0).toUpperCase();
  const accountLabel = user
    ? locale === "vi"
      ? "Xin chào"
      : "Hello"
    : t.nav.account;
  const avatarUrl = profile?.avatar_url || null;

  const navItems = [
    { label: t.nav.chart, href: "/" },
    { label: t.nav.elements, href: "/ngu-hanh" },
    { label: t.nav.forum, href: "/dien-dan" },
    { label: t.nav.about, href: "/gioi-thieu" },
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

            {/* Account item with hover dropdown */}
            <div className="group relative">
              <Link
                href="/tai-khoan"
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[15px] whitespace-nowrap transition-colors ${
                  isActive("/tai-khoan")
                    ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                    : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span>{accountLabel}</span>
                {user && (
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--jade-soft)] text-[12px] font-bold text-[var(--jade)] ring-1 ring-[var(--border)]">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl}
                        alt={rawUserName || "Avatar"}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      userInitial
                    )}
                  </span>
                )}
              </Link>

              <div className="invisible absolute right-0 top-full z-50 w-44 pt-2 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-1.5 shadow-lg">
                  {user ? (
                    <>
                      <Link
                        href="/tai-khoan"
                        className="rounded-xl px-3 py-2 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                      >
                        {locale === "vi" ? "Quản lý tài khoản" : "Manage account"}
                      </Link>
                      <button
                        type="button"
                        onClick={() => void signOut()}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-[var(--cinnabar)] transition-colors hover:bg-[var(--cinnabar)]/10"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        {t.account.signOutBtn}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/tai-khoan?mode=signin"
                        className="rounded-xl bg-[var(--jade)] px-3 py-2 text-center text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90"
                      >
                        {t.account.signInBtn}
                      </Link>
                      <Link
                        href="/tai-khoan?mode=signup"
                        className="rounded-xl px-3 py-2 text-center text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                      >
                        {t.account.tabSignUp}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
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

            <Link
              href="/tai-khoan"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2.5 rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                isActive("/tai-khoan")
                  ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                  : "font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              <span>{accountLabel}</span>
              {user && (
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--jade-soft)] text-[11.5px] font-bold text-[var(--jade)] ring-1 ring-[var(--border)]">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={rawUserName || "Avatar"}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userInitial
                  )}
                </span>
              )}
            </Link>
            {user && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  void signOut();
                }}
                className="flex items-center gap-2 rounded-full px-4 py-2.5 text-left text-[15px] font-medium text-[var(--cinnabar)] transition-colors hover:bg-[var(--cinnabar)]/10"
              >
                <LogOut className="h-4 w-4" />
                {t.account.signOutBtn}
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
