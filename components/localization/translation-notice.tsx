"use client";

import { Languages } from "lucide-react";
import { useLocale } from "./locale-provider";

/** Shown on Sinhala and Tamil pages until the wording is reviewed by native speakers. */
export function TranslationNotice() {
  const { locale, t } = useLocale();
  if (locale === "en") return null;
  return (
    <div role="note" className="mb-5 flex items-start gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 text-body-sm text-on-surface">
      <Languages size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-on-surface-variant" />
      <p className="m-0">{t("translationNotice")}</p>
    </div>
  );
}
