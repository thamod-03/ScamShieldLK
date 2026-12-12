"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useLocale } from "../../components/localization/locale-provider";
import { TranslationNotice } from "../../components/localization/translation-notice";

export default function SignInPage() {
  const { t } = useLocale();

  return (
    <main id="main-content" className="signin-page">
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
          <p id="signin-status" className="signin-message" role="status">{t("signInUnavailable")}</p>
          <form className="signin-form" aria-describedby="signin-status">
            <fieldset disabled>
              <legend className="sr-only">{t("signIn")}</legend>
              <label htmlFor="email">{t("emailAddress")}</label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder={t("emailPlaceholder")} />
              <label htmlFor="password">{t("password")}</label>
              <input id="password" name="password" type="password" autoComplete="current-password" placeholder={t("passwordPlaceholder")} />
              <button type="submit" className="button">{t("signInButton")}</button>
            </fieldset>
          </form>
          <Link className="continue-guest" href="/">{t("continueGuest")}</Link>
        </section>
      </div>
    </main>
  );
}
