"use client";

import { useLocale } from "../localization/locale-provider";

/** First focusable element on every page; targets the route's <main id="main-content" tabIndex={-1}>. */
export function SkipLink() {
  const { t } = useLocale();
  return (
    <a
      href="#main-content"
      className="absolute -top-20 left-3 z-50 inline-flex min-h-touch items-center rounded-lg border-2 border-primary-container bg-surface-container-lowest px-4 py-2.5 font-label text-label-lg text-primary focus:top-3"
    >
      {t("skipToContent")}
    </a>
  );
}
