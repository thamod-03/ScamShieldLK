"use client";

import { localeNames, type Locale } from "../../lib/i18n/catalog";
import { SegmentedControl } from "../ui";
import { useLocale } from "./locale-provider";

const locales: Locale[] = ["en", "si", "ta"];

export function LanguageSwitcher({ size = "sm", className }: { size?: "sm" | "md"; className?: string }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <SegmentedControl
      label={t("language")}
      size={size}
      value={locale}
      onChange={setLocale}
      options={locales.map((option) => ({ value: option, label: localeNames[option], lang: option }))}
      className={className}
    />
  );
}
