"use client";

import Link from "next/link";
import type { MessageKey } from "../../messages/en";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";

export function FeatureStatusPage({ titleKey }: { titleKey: MessageKey }) {
  const { t } = useLocale();
  return (
    <main id="main-content" tabIndex={-1} className="feature-status-page">
      <div className="shell feature-status-content">
        <TranslationNotice />
        <span className="eyebrow">ScamShield LK</span>
        <h1>{t(titleKey)}</h1>
        <p>{t("featureUnavailable")}</p>
        <Link className="button" href="/">{t("backHome")}</Link>
      </div>
    </main>
  );
}
