"use client";

import { useLocale } from "./locale-provider";

export function TranslationNotice() {
  const { locale, t } = useLocale();
  if (locale === "en") return null;
  return <div className="translation-notice" role="note">{t("translationNotice")}</div>;
}
