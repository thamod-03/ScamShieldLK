"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { AccountControl } from "../auth/account-control";
import { LanguageSwitcher } from "../localization/language-switcher";
import { useLocale } from "../localization/locale-provider";
import { Brand } from "./brand";
import { SkipLink } from "./skip-link";

const MOBILE_MENU_ID = "site-mobile-menu";

export function SiteHeader() {
  const pathname = usePathname();
  const { t } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const items = [
    { key: "dashboard" as const, href: "/", isActive: pathname === "/" },
    { key: "checkMessage" as const, href: "/detector", isActive: pathname.startsWith("/detector") },
    { key: "askAssistant" as const, href: "/assistant", isActive: pathname.startsWith("/assistant") },
    { key: "learn" as const, href: "/academy", isActive: pathname.startsWith("/academy") },
    { key: "scamRadar" as const, href: "/radar", isActive: pathname.startsWith("/radar") },
  ];

  // Escape closes the mobile menu and returns focus to its toggle.
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      document.getElementById(`${MOBILE_MENU_ID}-toggle`)?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const navLinks = (orientation: "row" | "column") => items.map((item) => (
    <Link
      key={item.key}
      href={item.href}
      aria-current={item.isActive ? "page" : undefined}
      onClick={() => setMenuOpen(false)}
      className={cn(
        "inline-flex min-h-touch items-center font-label text-label-lg transition-colors",
        orientation === "row"
          ? "border-b-2 px-1 whitespace-nowrap"
          : "rounded-lg px-3",
        item.isActive
          ? orientation === "row" ? "border-primary text-primary" : "bg-primary-fixed text-primary"
          : orientation === "row" ? "border-transparent text-on-surface-variant hover:text-on-surface" : "text-on-surface hover:bg-surface-container-low",
      )}
    >
      {t(item.key)}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface-container-lowest/95 backdrop-blur supports-backdrop-filter:bg-surface-container-lowest/85">
      <SkipLink />
      <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-6 px-4 md:px-6">
        <Brand />

        <nav aria-label={t("mainNavigation")} className="mx-auto hidden items-center gap-6 lg:flex">
          {navLinks("row")}
        </nav>

        <div className="ml-auto hidden items-center gap-3 lg:ml-0 lg:flex">
          <LanguageSwitcher />
          <AccountControl />
        </div>

        <button
          id={`${MOBILE_MENU_ID}-toggle`}
          type="button"
          aria-expanded={menuOpen}
          aria-controls={MOBILE_MENU_ID}
          onClick={() => setMenuOpen((open) => !open)}
          className="ml-auto inline-flex min-h-touch items-center gap-2 rounded-lg border border-outline px-3 font-label text-label-lg text-on-surface lg:hidden"
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          {menuOpen ? t("menuClose") : t("menuOpen")}
        </button>
      </div>

      {/* Contents mount only while open, so the account control's auth subscription is not duplicated. */}
      <div id={MOBILE_MENU_ID} hidden={!menuOpen} className="border-t border-outline-variant bg-surface-container-lowest lg:hidden">
        {menuOpen && (
          <>
            <nav aria-label={t("mainNavigation")} className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
              {navLinks("column")}
            </nav>
            <div className="mx-auto flex max-w-7xl flex-col gap-3 border-t border-outline-variant px-4 py-4">
              <LanguageSwitcher size="md" className="self-start" />
              <AccountControl layout="stack" />
            </div>
          </>
        )}
      </div>
    </header>
  );
}
