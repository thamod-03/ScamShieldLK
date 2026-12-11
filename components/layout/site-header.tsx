"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LanguageSwitcher } from "../localization/language-switcher";
import { useLocale } from "../localization/locale-provider";

export function SiteHeader() {
  const pathname = usePathname();
  const { t } = useLocale();
  const items = [
    { key: "dashboard" as const, href: "/", isActive: pathname === "/" },
    { key: "checkMessage" as const, href: pathname === "/" ? "#checker" : "/#checker", isActive: false },
    { key: "askAssistant" as const, href: "/assistant", isActive: pathname.startsWith("/assistant") },
    { key: "learn" as const, href: "/academy", isActive: pathname.startsWith("/academy") },
    { key: "scamRadar" as const, href: "/radar", isActive: pathname.startsWith("/radar") },
  ];

  return (
    <header className="header">
      <a className="skip-link" href="#main-content">{t("skipToContent")}</a>
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label="ScamShield LK home">
          <span className="brand-mark"><ShieldCheck size={23} aria-hidden="true" /></span>
          <span>ScamShield <span className="brand-accent">LK</span></span>
        </Link>
        <nav className="nav" aria-label={t("mainNavigation")}>
          {items.map((item) => (
            <Link key={item.key} className={item.isActive ? "active" : undefined} href={item.href}
              aria-current={item.isActive ? "page" : undefined}>
              {t(item.key)}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <LanguageSwitcher />
          <Link className="button button-outline" href="/sign-in">{t("signIn")}</Link>
        </div>
      </div>
    </header>
  );
}
