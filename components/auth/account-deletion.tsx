"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import { createClient } from "../../lib/supabase/client";

type AccountState = "unconfigured" | "checking" | "signed-out" | "ready" | "submitting" | "deleted" | "unavailable";

export function AccountDeletion() {
  const { t } = useLocale();
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
    process.env.NEXT_PUBLIC_API_BASE_URL,
  );
  const [state, setState] = useState<AccountState>(configured ? "checking" : "unconfigured");
  const [confirmation, setConfirmation] = useState("");
  const [accountEmail, setAccountEmail] = useState("");

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error || !data.user?.email) {
        setState("signed-out");
        return;
      }
      setAccountEmail(data.user.email);
      setState("ready");
    }).catch(() => {
      if (active) setState("unavailable");
    });
    return () => { active = false; };
  }, []);

  async function deleteAccount() {
    const supabase = createClient();
    if (!supabase || state !== "ready" || confirmation.trim().toLocaleLowerCase() !== accountEmail.toLocaleLowerCase()) return;
    setState("submitting");
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (sessionError || !token || !process.env.NEXT_PUBLIC_API_BASE_URL) throw new Error("unavailable");
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, "")}/api/v1/auth/account`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!response.ok) throw new Error("unavailable");
      await supabase.auth.signOut({ scope: "local" });
      setState("deleted");
      setAccountEmail("");
      setConfirmation("");
    } catch {
      setState("unavailable");
    }
  }

  return (
    <main id="main-content" tabIndex={-1} className="signin-page">
      <div className="shell signin-grid">
        <section className="signin-intro">
          <TranslationNotice />
          <p className="eyebrow">{t("accountSettings")}</p>
          <h1>{t("deleteAccountTitle")}</h1>
          <p className="signin-description">{t("deleteAccountDescription")}</p>
          <p className="signin-description">{t("accountDataScope")}</p>
        </section>
        <section className="signin-card" aria-labelledby="account-delete-heading">
          <h2 id="account-delete-heading">{t("deleteAccountTitle")}</h2>
          {state === "unconfigured" && <p role="status">{t("accountDeleteUnconfigured")}</p>}
          {state === "checking" && <p role="status">{t("accountChecking")}</p>}
          {state === "signed-out" && <div><p role="alert">{t("accountSignInRequired")}</p><Link className="button" href="/sign-in">{t("signIn")}</Link></div>}
          {state === "unavailable" && <div><p role="alert">{t("accountDeleteUnavailable")}</p>{accountEmail ? <button className="button button-outline" type="button" onClick={() => setState("ready")}>{t("retryAction")}</button> : <Link className="button button-outline" href="/sign-in">{t("signIn")}</Link>}</div>}
          {state === "deleted" && <div><p role="status" aria-live="polite">{t("accountDeleted")}</p><Link className="button" href="/">{t("dashboard")}</Link></div>}
          {(state === "ready" || state === "submitting") && (
            <>
              <p className="signin-safety">{t("deleteAccountWarning")}</p>
              <p className="account-delete-audit-note">{t("deleteAccountAuditNote")}</p>
              <p>{t("deleteAccountConfirmLabel")}<br /><strong>{accountEmail}</strong></p>
              <label htmlFor="account-email-confirmation">{t("accountEmailConfirmation")}</label>
              <input id="account-email-confirmation" type="email" autoComplete="off" value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)} disabled={state === "submitting"} />
              <button className="button button-danger" type="button" disabled={state === "submitting" || confirmation.trim().toLocaleLowerCase() !== accountEmail.toLocaleLowerCase()}
                onClick={() => void deleteAccount()}>
                {state === "submitting" ? t("accountDeleting") : t("deleteAccountButton")}
              </button>
              <Link className="continue-guest" href="/">{t("cancel")}</Link>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
