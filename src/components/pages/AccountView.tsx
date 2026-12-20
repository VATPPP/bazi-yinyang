"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, EyeOff, LogOut, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { usePreferences } from "@/components/PreferencesProvider";
import { BRANCHES, STEMS } from "@/lib/bazi/constants";
import { calculateBaziChart } from "@/lib/bazi/engine";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  deleteSavedChart,
  listSavedCharts,
  updateCurrentProfile,
} from "@/lib/supabase/saved-charts";
import {
  savedChartToBaziInput,
  type SavedChartRow,
} from "@/lib/supabase/types";

type AuthMode = "signin" | "signup";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatSavedDate(
  row: SavedChartRow,
  locale: "vi" | "en",
  labels: {
    solarTag: string;
    lunarTag: string;
    leapTag: string;
    unknownTimeTag: string;
  },
): string {
  const calTag = row.calendar_type === "solar" ? labels.solarTag : labels.lunarTag;
  const leap =
    row.calendar_type === "lunar" && row.is_leap_month
      ? ` (${labels.leapTag})`
      : "";
  const datePart = `${pad2(row.birth_day)}/${pad2(row.birth_month)}${leap}/${row.birth_year} (${calTag})`;

  if (row.time_mode === "exact" && row.birth_hour !== null && row.birth_minute !== null) {
    return `${datePart} · ${pad2(row.birth_hour)}:${pad2(row.birth_minute)}`;
  }
  if (row.time_mode === "shichen" && row.shichen_index !== null) {
    return `${datePart} · ${BRANCHES[row.shichen_index]?.name[locale] ?? ""}`;
  }
  return `${datePart} · ${labels.unknownTimeTag}`;
}

function formatLocalizedPillars(
  row: SavedChartRow,
  locale: "vi" | "en",
): string {
  try {
    const chart = calculateBaziChart(savedChartToBaziInput(row));
    return [
      chart.pillars.year,
      chart.pillars.month,
      chart.pillars.day,
      chart.pillars.hour,
    ]
      .map((pillar) =>
        pillar
          ? `${STEMS[pillar.stemIndex].name[locale]} ${BRANCHES[pillar.branchIndex].name[locale]}`
          : "?",
      )
      .join(" · ");
  } catch {
    return row.pillars_summary;
  }
}

function getAuthErrorParam(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("auth_error");
}

function getAuthModeParam(): AuthMode | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("mode");
  return raw === "signup" || raw === "signin" ? raw : null;
}

function subscribeNoop(): () => void {
  return () => {};
}

export function AccountView() {
  const { locale, t } = usePreferences();
  const {
    configured,
    loading,
    user,
    profile,
    isGuest,
    refreshProfile,
    signInAsGuest,
    signOut,
  } = useAuth();
  const A = t.account;

  // Auth form state
  const [modeOverride, setModeOverride] = useState<AuthMode | null>(null);
  const urlMode = useSyncExternalStore(
    subscribeNoop,
    getAuthModeParam,
    () => null,
  );
  const mode: AuthMode = modeOverride ?? urlMode ?? "signin";
  const setMode = (next: AuthMode) => setModeOverride(next);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authMessage, setAuthMessage] = useState<{
    tone: "error" | "success";
    text: string;
  } | null>(null);

  // Profile editor state
  const [displayName, setDisplayName] = useState("");
  const [nameEditingSeed, setNameEditingSeed] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [nameStatus, setNameStatus] = useState<string | null>(null);

  // Saved charts state
  const [charts, setCharts] = useState<SavedChartRow[]>([]);
  const [chartsLoading, setChartsLoading] = useState(false);
  const [chartsError, setChartsError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const callbackError = useSyncExternalStore(
    subscribeNoop,
    getAuthErrorParam,
    () => null,
  );
  const effectiveAuthMessage =
    authMessage ??
    (callbackError
      ? {
          tone: "error" as const,
          text:
            callbackError === "not_configured"
              ? A.notConfigured
              : A.authCallbackError,
        }
      : null);

  // Seed display name input when profile loads.
  const profileSeed = profile ? `${profile.id}:${profile.display_name}` : null;
  if (profileSeed && profileSeed !== nameEditingSeed) {
    setNameEditingSeed(profileSeed);
    setDisplayName(profile?.display_name ?? "");
  }

  // Load saved charts when signed in.
  useEffect(() => {
    if (!configured || !user) return;
    let active = true;
    const load = async () => {
      setChartsLoading(true);
      setChartsError(null);
      try {
        const supabase = createSupabaseBrowserClient();
        const rows = await listSavedCharts(supabase);
        if (active) setCharts(rows);
      } catch {
        if (active) setChartsError(A.loadError);
      } finally {
        if (active) setChartsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [configured, user, A.loadError]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!configured || authSubmitting) return;
    setAuthSubmitting(true);
    setAuthMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setAuthMessage({
            tone: "error",
            text:
              error.message.toLowerCase().includes("invalid login")
                ? A.invalidCredentials
                : error.message,
          });
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) {
          setAuthMessage({ tone: "error", text: error.message });
        } else if (!data.session) {
          setAuthMessage({ tone: "success", text: A.signUpSuccess });
        }
      }
    } catch (err) {
      setAuthMessage({
        tone: "error",
        text: err instanceof Error ? err.message : A.authCallbackError,
      });
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!configured || authSubmitting) return;
    setAuthSubmitting(true);
    setAuthMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setAuthMessage({ tone: "error", text: error.message });
        setAuthSubmitting(false);
      }
    } catch (err) {
      setAuthMessage({
        tone: "error",
        text: err instanceof Error ? err.message : A.authCallbackError,
      });
      setAuthSubmitting(false);
    }
  };

  const handleGuestSignIn = async () => {
    if (!configured || authSubmitting) return;
    setAuthSubmitting(true);
    setAuthMessage(null);
    try {
      await signInAsGuest();
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      setAuthMessage({
        tone: "error",
        text: msg.includes("anonymous") ? A.guestDisabledError : A.authCallbackError,
      });
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || savingName) return;
    setSavingName(true);
    setNameStatus(null);
    try {
      const supabase = createSupabaseBrowserClient();
      await updateCurrentProfile(supabase, user.id, {
        display_name: displayName,
      });
      await refreshProfile();
      setNameStatus(A.nameSaved);
      window.setTimeout(() => setNameStatus(null), 2500);
    } catch {
      setNameStatus(A.loadError);
    } finally {
      setSavingName(false);
    }
  };

  const handleDeleteChart = async (chartId: string) => {
    if (deletingId) return;
    if (!window.confirm(A.deleteConfirm)) return;
    setDeletingId(chartId);
    try {
      const supabase = createSupabaseBrowserClient();
      await deleteSavedChart(supabase, chartId);
      setCharts((prev) => prev.filter((item) => item.id !== chartId));
    } catch {
      setChartsError(A.loadError);
    } finally {
      setDeletingId(null);
    }
  };

  if (!configured) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <header className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
            {A.title}
          </h1>
          <p className="text-[15px] text-[var(--muted)]">{A.subtitle}</p>
        </header>
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-6 text-[14px] leading-relaxed text-[var(--muted)]">
          {A.notConfigured}
        </section>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <header className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
            {A.title}
          </h1>
        </header>
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-6 text-[14px] text-[var(--muted)]">
          {A.loading}
        </section>
      </div>
    );
  }

  // Signed-out view: Email/Password + Google OAuth
  if (!user) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <header className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
            {A.title}
          </h1>
          <p className="text-[15px] text-[var(--muted)]">{A.subtitle}</p>
        </header>

        <section className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-6">
          {/* Segmented mode switch */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--surface-muted)] p-1">
            {(
              [
                ["signin", A.tabSignIn],
                ["signup", A.tabSignUp],
              ] as const
            ).map(([key, label]) => {
              const active = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setMode(key);
                    setAuthMessage(null);
                  }}
                  className={`cursor-pointer rounded-lg py-2 text-[14px] font-semibold transition-all ${
                    active
                      ? "bg-[var(--panel-body)] text-[var(--ink)] shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block text-[13.5px] font-semibold text-[var(--ink)]"
              >
                {A.emailLabel}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={A.emailPlaceholder}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--jade)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block text-[13.5px] font-semibold text-[var(--ink)]"
              >
                {A.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={A.passwordPlaceholder}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-3.5 pr-10 text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--jade)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? locale === "vi"
                        ? "Ẩn mật khẩu"
                        : "Hide password"
                      : locale === "vi"
                        ? "Hiện mật khẩu"
                        : "Show password"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {effectiveAuthMessage && (
              <p
                className={`rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  effectiveAuthMessage.tone === "error"
                    ? "bg-[var(--cinnabar)]/10 text-[var(--cinnabar)]"
                    : "bg-[var(--jade-soft)] text-[var(--jade)]"
                }`}
              >
                {effectiveAuthMessage.text}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full cursor-pointer rounded-xl bg-[var(--jade)] px-5 py-2.5 text-[14.5px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {authSubmitting
                ? A.submitting
                : mode === "signin"
                  ? A.signInBtn
                  : A.signUpBtn}
            </button>
          </form>

          <div className="flex items-center gap-3 text-[12.5px] text-[var(--muted)]">
            <span className="h-px flex-1 bg-[var(--border)]" />
            <span>{A.orDivider}</span>
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authSubmitting}
            className="w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-[14px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)] disabled:opacity-60"
          >
            {A.googleBtn}
          </button>

          <button
            type="button"
            onClick={handleGuestSignIn}
            disabled={authSubmitting}
            className="w-full cursor-pointer rounded-xl border border-[var(--jade)]/35 bg-[var(--jade-soft)]/55 px-5 py-2.5 text-[14px] font-semibold text-[var(--jade)] transition-colors hover:bg-[var(--jade-soft)] disabled:opacity-60"
          >
            {A.guestBtn}
          </button>
        </section>
      </div>
    );
  }

  // Signed-in view: Profile + Saved Charts
  const initialLetter = (
    profile?.display_name?.trim() ||
    user.email ||
    "U"
  )
    .charAt(0)
    .toUpperCase();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
            {A.title}
          </h1>
          <p className="text-[14.5px] text-[var(--muted)]">
            {isGuest ? A.guestSubtitle : user.email}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel-body)] px-4 py-2 text-[14px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
        >
          <LogOut className="h-4 w-4 text-[var(--muted)]" />
          {A.signOutBtn}
        </button>
      </header>

      {/* Profile card */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
        <div className="border-b border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3 text-[13.5px] font-semibold text-[var(--ink)] sm:px-6">
          {A.profileTitle}
        </div>
        <form
          onSubmit={handleSaveName}
          className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:p-6"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--jade-soft)] font-serif text-lg font-bold text-[var(--jade)] ring-1 ring-[var(--border)]">
            {profile?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.display_name || user.email || "Avatar"}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              initialLetter
            )}
          </div>

          <div className="flex-1 space-y-1.5">
            <label
              htmlFor="profile-display-name"
              className="block text-[13px] font-semibold text-[var(--muted)]"
            >
              {A.displayNameLabel}
            </label>
            <input
              id="profile-display-name"
              type="text"
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={A.displayNamePlaceholder}
              className="w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[14px] text-[var(--ink)] focus:border-[var(--jade)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={savingName}
              className="cursor-pointer rounded-xl bg-[var(--jade)] px-4 py-2 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {savingName ? A.submitting : A.saveNameBtn}
            </button>
            {nameStatus && (
              <span className="text-[13px] font-medium text-[var(--jade)]">
                {nameStatus}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Saved charts card */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3 sm:px-6">
          <h2 className="text-[13.5px] font-semibold text-[var(--ink)]">
            {A.chartsTitle}
          </h2>
          <span className="text-[12.5px] font-semibold text-[var(--muted)]">
            {charts.length}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          {chartsError && (
            <p className="mb-4 rounded-xl bg-[var(--cinnabar)]/10 px-3.5 py-2.5 text-[13px] text-[var(--cinnabar)]">
              {chartsError}
            </p>
          )}

          {chartsLoading ? (
            <p className="text-[14px] text-[var(--muted)]">{A.loading}</p>
          ) : charts.length === 0 ? (
            <div className="space-y-4 py-4 text-center">
              <p className="text-[14px] text-[var(--muted)]">{A.chartsEmpty}</p>
              <Link
                href="/lap-la-so"
                className="inline-flex rounded-xl bg-[var(--jade)] px-5 py-2.5 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                {A.goToChartBtn}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {charts.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-[17px] font-bold text-[var(--ink)]">
                        {row.label}
                      </span>
                      <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--muted)]">
                        {row.gender === "male" ? A.maleTag : A.femaleTag}
                      </span>
                    </div>
                    <p className="text-[13px] text-[var(--muted)]">
                      {formatSavedDate(row, locale, A)}
                    </p>
                    <p className="text-[13px] font-medium text-[var(--jade)]">
                      {formatLocalizedPillars(row, locale)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/lap-la-so?chart=${row.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[13.5px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--jade)]/60 hover:bg-[var(--surface-muted)]"
                    >
                      {A.openChartBtn}
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--jade)]" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleDeleteChart(row.id)}
                      disabled={deletingId === row.id}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[13.5px] font-semibold text-[var(--cinnabar)] transition-colors hover:bg-[var(--cinnabar)]/10 disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === row.id ? A.deleting : A.deleteChartBtn}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
