"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Info, ShieldCheck } from "lucide-react";
import { cn } from "../../lib/cn";
import { authCopy } from "../../messages/auth";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import { PageHeader } from "../ui";

type AuthPageKind = "sign-in" | "sign-up" | "forgot" | "reset" | "confirm";

/** Shared layout for the sign-in, sign-up, password reset and link confirmation pages. */
export function AuthPage({ kind, children }: { kind: AuthPageKind; children: ReactNode }) {
  const { locale, t } = useLocale();
  const text = authCopy[locale];
  const header = {
    "sign-in": { title: t("signIn"), intro: t("signInIntro") },
    "sign-up": { title: text.signUpTitle, intro: text.signUpIntro },
    forgot: { title: text.forgotTitle, intro: text.forgotIntro },
    reset: { title: text.resetTitle, intro: text.resetIntro },
    confirm: { title: text.confirmTitle, intro: undefined },
  }[kind];
  const showBenefits = kind === "sign-in" || kind === "sign-up";

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto w-full max-w-2xl px-4 py-10 md:px-6 md:py-14">
        <TranslationNotice />
        <PageHeader title={header.title} intro={header.intro} />
        <div className="grid gap-6">
          {showBenefits && (
            <ul className="m-0 grid list-none gap-3 rounded-xl border border-primary-fixed-dim bg-surface-container-low p-5">
              <li className="flex items-start gap-3 text-body-md text-on-surface">
                <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-primary-container" />
                {t("signInBenefit")}
              </li>
              <li className="flex items-start gap-3 border-t border-outline-variant pt-3 text-body-md text-on-surface">
                <ShieldCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />
                {t("accountSafetyCopy")}
              </li>
            </ul>
          )}
          {children}
        </div>
      </div>
    </main>
  );
}

/** "Sign in | Create account" switch at the top of the auth card. Each is its own page. */
export function AuthTabs({ current }: { current: "sign-in" | "sign-up" }) {
  const { locale } = useLocale();
  const text = authCopy[locale];
  const tabs = [
    { id: "sign-in" as const, href: "/sign-in", label: text.tabSignIn },
    { id: "sign-up" as const, href: "/sign-up", label: text.tabCreate },
  ];
  return (
    <nav aria-label={text.tabsLabel} className="grid grid-cols-2 gap-1 rounded-xl bg-surface-container-low p-1">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === current ? "page" : undefined}
          className={cn(
            "inline-flex min-h-touch items-center justify-center rounded-lg px-3 text-center font-label text-label-lg",
            tab.id === current ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
