"use client";

import { useLocale } from "../localization/locale-provider";

export function SiteFooter() {
  const { t } = useLocale();
  return <footer className="footer"><div className="shell footer-inner"><span>{t("footer")}</span></div></footer>;
}
