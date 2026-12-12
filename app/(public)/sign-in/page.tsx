"use client";

import { Info, ShieldCheck } from "lucide-react";
import { useLocale } from "../../../components/localization/locale-provider";
import { TranslationNotice } from "../../../components/localization/translation-notice";
import { SignInForm } from "../../../components/auth/sign-in-form";
import { PageHeader } from "../../../components/ui";

export default function SignInPage() {
  const { t } = useLocale();
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto w-full max-w-2xl px-4 py-10 md:px-6 md:py-14">
        <TranslationNotice />
        {/* D1: provisioned accounts only, so there is no "Create account" tab. */}
        <PageHeader title={t("signIn")} intro={t("signInIntro")} />
        <div className="grid gap-6">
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
          <SignInForm configured={configured} />
        </div>
      </div>
    </main>
  );
}
