"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { dictionaries, type Locale } from "../../lib/i18n/catalog";
import { isLocale, LOCALE_STORAGE_KEY, writeLocaleCookie } from "../../lib/i18n/locale-preference";
import type { MessageKey } from "../../messages/en";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ initialLocale, hasCookiePreference, children }: Readonly<{
  /** Locale the server rendered with, read from the preference cookie. */
  initialLocale: Locale;
  /** False when no cookie was sent, so an older localStorage preference may still apply. */
  hasCookiePreference: boolean;
  children: React.ReactNode;
}>) {
  const [locale, setLocale] = useState<Locale>(initialLocale);

  // One-time migration for visitors whose choice predates the cookie.
  useEffect(() => {
    if (hasCookiePreference) return;
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    } catch {
      // Language preference is optional when browser storage is unavailable.
    }
    void Promise.resolve(saved).then((stored) => {
      if (isLocale(stored)) setLocale(stored);
    });
  }, [hasCookiePreference]);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      writeLocaleCookie(locale);
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Keep the current choice for this visit if browser storage is unavailable.
    }
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, t: (key) => dictionaries[locale][key] }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used inside LocaleProvider");
  return context;
}
