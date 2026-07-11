"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { DICTIONARIES, type Dictionary } from "@/lib/i18n/dictionaries";
import { LocaleSchema, type Locale } from "@/lib/types";

/**
 * Lightweight client i18n: locale lives in localStorage (and on the profile),
 * dictionaries are fully typed. AI content is generated natively per-locale
 * by Gemini, so this layer only covers UI chrome.
 */

const STORAGE_KEY = "stormwise:locale";
const LEGACY_STORAGE_KEY = "monsoon-mitra:locale";

interface I18nContextValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function loadStoredLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const stored =
    window.localStorage.getItem(STORAGE_KEY) ??
    window.localStorage.getItem(LEGACY_STORAGE_KEY);
  const parsed = LocaleSchema.safeParse(stored);
  if (!parsed.success) return "en";
  window.localStorage.setItem(STORAGE_KEY, parsed.data);
  window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  return parsed.data;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(loadStoredLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, t: DICTIONARIES[locale], setLocale }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
