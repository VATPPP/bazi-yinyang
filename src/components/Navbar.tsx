"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, LogOut, Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { usePreferences } from "@/components/PreferencesProvider";
import { UPCOMING_MENU_ITEMS } from "@/lib/site-config";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobileElementsOpen, setMobileElementsOpen] = useState(false);
  const { locale, t, theme, toggleLocale, toggleTheme } = usePreferences();
  const { user, profile, isGuest, signOut } = useAuth();

  const rawUserName =
    profile?.display_name?.trim() ||
    user?.email?.split("@")[0]?.trim() ||
    "";
  const userInitial = isGuest
    ? locale === "vi"
      ? "K"
      : "G"
    : (rawUserName || "U").charAt(0).toUpperCase();
  const accountLabel = user
    ? isGuest
      ? t.account.guestLabel
      : locale === "vi"
        ? "Xin chào"
        : "Hello"
    : t.nav.account;
  const avatarUrl = profile?.avatar_url || null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const elementsActive = pathname.startsWith("/ngu-hanh");

  return (
    <header className="sticky top-0 z-[48] w-full border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[68px] w-full max-w-[1120px] items-center justify-between gap-2 px-3.5 sm:h-[78px] sm:gap-6 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex min-w-0 shrink-0 items-center gap-2 text-[var(--ink)] sm:gap-3"
        >
          <Image
            src="/images/logo.png"
            alt={t.brand}
            width={48}
            height={48}
            priority
            unoptimized
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#c69a4b]/45 sm:h-12 sm:w-12"
          />
          <span className="font-serif text-[17.5px] font-bold tracking-tight whitespace-nowrap min-[390px]:text-[19px] sm:text-[24px]">
            {t.brand}
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-3 lg:flex">
          <nav aria-label="Main navigation" className="flex items-center gap-1">
            <Link
              href="/"
              className={`rounded-full px-3 py-2 text-[14.5px] whitespace-nowrap transition-colors ${
                isActive("/")
                  ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                  : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {t.nav.about}
            </Link>

            <Link
              href="/lap-la-so"
              className={`rounded-full px-3 py-2 text-[14.5px] whitespace-nowrap transition-colors ${
                isActive("/lap-la-so")
                  ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                  : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {t.nav.chart}
            </Link>

            {/* Five Elements parent link + peer upcoming modules dropdown */}
            <div className="group relative">
              <Link
                href="/ngu-hanh"
                className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-[14.5px] whitespace-nowrap transition-colors ${
                  elementsActive
                    ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                    : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span>{t.nav.elements}</span>
                <ChevronDown
                  className="h-3.5 w-3.5 opacity-75 transition-transform duration-150 group-hover:rotate-180"
                  aria-hidden="true"
                />
              </Link>

              <div className="invisible absolute left-0 top-full z-50 w-72 pt-2 opacity-0 transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-2 shadow-lg">
                  {UPCOMING_MENU_ITEMS.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-[14.5px] transition-colors ${
                          active
                            ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                            : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <span className="whitespace-nowrap">{item.label[locale]}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#c69a4b]/35 bg-[#c69a4b]/12 px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-[#9a7228] dark:text-[#e0ba72]">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                          {t.elements.upcomingTag}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <Link
              href="/dien-dan"
              className={`rounded-full px-3 py-2 text-[14.5px] whitespace-nowrap transition-colors ${
                isActive("/dien-dan")
                  ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                  : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {t.nav.forum}
            </Link>

            {/* Account item with hover dropdown */}
            <div className="group relative">
              <Link
                href="/tai-khoan"
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[14.5px] whitespace-nowrap transition-colors ${
                  isActive("/tai-khoan")
                    ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                    : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span>{accountLabel}</span>
                {user ? (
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
                ) : (
                  <ChevronDown
                    className="h-3.5 w-3.5 opacity-75 transition-transform duration-150 group-hover:rotate-180"
                    aria-hidden="true"
                  />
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
                        className="rounded-xl bg-[var(--jade)] px-3 py-2 text-center text-[13.5px] font-semibold text-[var(--jade-fg)] transition-opacity hover:opacity-90"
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
              className="min-w-[44px] rounded-full border border-[var(--border)] px-3 py-1.5 text-center text-[13px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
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
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t.controls.toggleLocale}
            className="min-w-[36px] rounded-full border border-[var(--border)] px-2 py-1 text-center text-[11.5px] font-semibold text-[var(--ink)] sm:min-w-[44px] sm:px-2.5 sm:py-1.5 sm:text-[12px]"
          >
            {locale === "vi" ? "EN" : "VI"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.controls.toggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)] sm:h-9 sm:w-9"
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink)] sm:h-9 sm:w-9"
          >
            {open ? <X className="h-4.5 w-4.5 sm:h-5 sm:w-5" /> : <Menu className="h-4.5 w-4.5 sm:h-5 sm:w-5" />}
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
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={`rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                isActive("/")
                  ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                  : "font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              {t.nav.about}
            </Link>

            <Link
              href="/lap-la-so"
              onClick={() => setOpen(false)}
              className={`rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                isActive("/lap-la-so")
                  ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                  : "font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              {t.nav.chart}
            </Link>

            {/* Five Elements direct link + expandable upcoming items */}
            <div>
              <div className="flex items-center gap-1">
                <Link
                  href="/ngu-hanh"
                  onClick={() => setOpen(false)}
                  className={`flex-1 rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                    pathname === "/ngu-hanh"
                      ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                      : "font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  {t.nav.elements}
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileElementsOpen((prev) => !prev)}
                  aria-label="Toggle upcoming topics"
                  aria-expanded={mobileElementsOpen}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileElementsOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {mobileElementsOpen && (
                <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[var(--border)] pl-3">
                  {UPCOMING_MENU_ITEMS.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={() => {
                          setOpen(false);
                          setMobileElementsOpen(false);
                        }}
                        className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[15px] transition-colors ${
                          active
                            ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                            : "font-medium text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <span>{item.label[locale]}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#c69a4b]/35 bg-[#c69a4b]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#9a7228] dark:text-[#e0ba72]">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                          {t.elements.upcomingTag}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              href="/dien-dan"
              onClick={() => setOpen(false)}
              className={`rounded-full px-4 py-2.5 text-[15px] transition-colors ${
                isActive("/dien-dan")
                  ? "bg-[var(--jade-soft)] font-semibold text-[var(--jade)]"
                  : "font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              {t.nav.forum}
            </Link>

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
