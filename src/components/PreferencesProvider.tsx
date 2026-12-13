"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { messages, type Locale } from "@/lib/i18n";

export type Theme = "light" | "dark";

interface PreferencesContextValue {
  locale: Locale;
  t: (typeof messages)[Locale];
  theme: Theme;
  toggleLocale: () => void;
  toggleTheme: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const LOCALE_KEY = "bazi_locale";
const THEME_KEY = "bazi_theme";
const PREFS_EVENT = "bazi-prefs-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PREFS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PREFS_EVENT, callback);
  };
}

function getLocaleSnapshot(): Locale {
  const value = window.localStorage.getItem(LOCALE_KEY);
  return value === "en" ? "en" : "vi";
}

function getThemeSnapshot(): Theme {
  const value = window.localStorage.getItem(THEME_KEY);
  return value === "dark" ? "dark" : "light";
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore<Locale>(
    subscribe,
    getLocaleSnapshot,
    () => "vi"
  );
  const theme = useSyncExternalStore<Theme>(
    subscribe,
    getThemeSnapshot,
    () => "light"
  );

  const toggleLocale = () => {
    const next: Locale = locale === "vi" ? "en" : "vi";
    window.localStorage.setItem(LOCALE_KEY, next);
    document.documentElement.lang = next;
    window.dispatchEvent(new Event(PREFS_EVENT));
  };

  const toggleTheme = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem(THEME_KEY, next);
    document.documentElement.dataset.theme = next;
    window.dispatchEvent(new Event(PREFS_EVENT));
  };

  return (
    <PreferencesContext.Provider
      value={{
        locale,
        t: messages[locale],
        theme,
        toggleLocale,
        toggleTheme,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return ctx;
}
