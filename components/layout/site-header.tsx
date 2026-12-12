"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  const { locale, t } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  // Sinhala and Tamil labels are much longer than English, and the signed-in account controls are
  // wider than "Sign in". When everything does not fit on one row, the links move to a second row.
  const [stacked, setStacked] = useState(locale !== "en");
  const rowRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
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

  useLayoutEffect(() => {
    const row = rowRef.current, brand = brandRef.current, nav = navRef.current, actions = actionsRef.current;
    if (!row || !brand || !nav || !actions) return;
    function measure() {
      if (!row || !brand || !nav || !actions) return;
      const links = Array.from(nav.children) as HTMLElement[];
      const linksWidth = links.reduce((sum, link) => sum + link.offsetWidth, 0);
      if (linksWidth === 0) return; // Below lg the links are hidden and the menu button is used.
      const style = getComputedStyle(row);
      const available = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const navGap = parseFloat(getComputedStyle(nav).columnGap) || 0;
      const rowGap = parseFloat(style.columnGap) || 0;
      const needed = brand.offsetWidth + actions.offsetWidth + linksWidth + navGap * (links.length - 1) + rowGap * 2 + 8;
      setStacked(needed > available);
    }
    measure();
    const observer = new ResizeObserver(measure);
    [row, brand, actions, ...Array.from(nav.children)].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [locale]);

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
      <div ref={rowRef} className={cn("mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-x-6 px-4 md:px-6", stacked && "lg:pt-2")}>
        <div ref={brandRef} className="shrink-0"><Brand /></div>

        <nav
          ref={navRef}
          aria-label={t("mainNavigation")}
          className={cn(
            "hidden items-center lg:flex",
            stacked ? "order-last basis-full flex-wrap gap-x-6 border-t border-outline-variant" : "mx-auto gap-6",
          )}
        >
          {navLinks("row")}
        </nav>

        <div ref={actionsRef} className={cn("ml-auto hidden shrink-0 items-center gap-3 lg:flex", !stacked && "lg:ml-0")}>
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
