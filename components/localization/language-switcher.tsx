"use client";

import { localeNames, type Locale } from "../../lib/i18n/catalog";
import { useLocale } from "./locale-provider";

const locales: Locale[] = ["en", "si", "ta"];

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale();

  return (
    <div className="language-switcher" role="group" aria-label={t("language")}>
      {locales.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={locale === option}
          className="language-option"
          onClick={() => setLocale(option)}
        >
          {localeNames[option]}
        </button>
      ))}
    </div>
  );
}
