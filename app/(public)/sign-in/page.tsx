"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useLocale } from "../../../components/localization/locale-provider";
import { TranslationNotice } from "../../../components/localization/translation-notice";
import { SignInForm } from "../../../components/auth/sign-in-form";

export default function SignInPage() {
  const { t } = useLocale();
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  return (
    <main id="main-content" tabIndex={-1} className="signin-page">
      <div className="shell signin-grid">
        <section className="signin-intro">
          <TranslationNotice />
          <p className="eyebrow">{t("signInTitle")}</p>
          <h1>{t("signInSubtitle")}</h1>
          <p className="signin-description">{t("signInDescription")}</p>
          <div className="signin-safety">
            <strong>{t("accountSafetyTitle")}</strong>
            <p>{t("accountSafetyCopy")}</p>
          </div>
        </section>
        <section className="signin-card" aria-labelledby="signin-heading">
          <div className="signin-brand"><span className="brand-mark"><ShieldCheck size={22} aria-hidden="true" /></span><span>ScamShield LK</span></div>
          <div className="signin-heading">
            <h2 id="signin-heading">{t("signIn")}</h2>
            <p>{t("signInDescription")}</p>
          </div>
          <SignInForm configured={configured} />
          <Link className="continue-guest" href="/">{t("continueGuest")}</Link>
        </section>
      </div>
    </main>
  );
}
