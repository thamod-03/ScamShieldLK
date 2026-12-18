"use client";

import { useCallback, useEffect, useState } from "react";
import { BookOpen, Trash2, UserRound } from "lucide-react";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import { createClient } from "../../lib/supabase/client";
import { Button, Callout, Card, Field, Input, LinkButton, PageHeader, StatusMessage } from "../ui";
import { MyReportsSection } from "./my-reports-section";
import { UsernameSection } from "./username-section";

type AccountState = "unconfigured" | "checking" | "signed-out" | "load-failed" | "ready" | "submitting" | "deleted";

/** Account settings and permanent deletion (plan prompt 11; no Stitch screen). */
export function AccountSettings() {
  const { t } = useLocale();
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
    process.env.NEXT_PUBLIC_API_BASE_URL,
  );
  const [state, setState] = useState<AccountState>(configured ? "checking" : "unconfigured");
  const [accountEmail, setAccountEmail] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [deleteFailed, setDeleteFailed] = useState(false);

  const load = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user?.email) {
        setState("signed-out");
        return;
      }
      setAccountEmail(data.user.email);
      setState("ready");
    } catch {
      setState("load-failed");
    }
  }, []);

  useEffect(() => {
    if (!configured) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => { active = false; };
  }, [configured, load]);

  const matches = confirmation.trim().toLocaleLowerCase() === accountEmail.toLocaleLowerCase();

  async function deleteAccount() {
    const supabase = createClient();
    if (!supabase || state !== "ready" || !matches) return;
    setState("submitting");
    setDeleteFailed(false);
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
      setAccountEmail("");
      setConfirmation("");
      setState("deleted");
      window.requestAnimationFrame(() => document.getElementById("account-deleted-message")?.focus());
    } catch {
      // Keep the form so the person can retry; the account is not confirmed as deleted.
      setDeleteFailed(true);
      setState("ready");
    }
  }

  const submitting = state === "submitting";

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-6 md:py-14">
        <TranslationNotice />
        <PageHeader eyebrow={t("accountSettings")} title={t("accountTitle")} intro={t("accountIntro")} />

        {state === "unconfigured" && <StatusMessage state="info">{t("accountDeleteUnconfigured")}</StatusMessage>}
        {state === "checking" && <StatusMessage state="loading">{t("accountChecking")}</StatusMessage>}
        {state === "signed-out" && (
          <StatusMessage state="info" action={<LinkButton href="/sign-in" size="sm">{t("signIn")}</LinkButton>}>{t("accountSignInRequired")}</StatusMessage>
        )}
        {state === "load-failed" && (
          <StatusMessage state="error" action={<Button variant="outline" size="sm" onClick={() => { setState("checking"); void load(); }}>{t("retryAction")}</Button>}>
            {t("accountLoadUnavailable")}
          </StatusMessage>
        )}
        {state === "deleted" && (
          <div id="account-deleted-message" tabIndex={-1} className="grid gap-4">
            <StatusMessage state="success">{t("accountDeleted")}</StatusMessage>
            <LinkButton href="/" className="justify-self-start">{t("dashboard")}</LinkButton>
          </div>
        )}

        {(state === "ready" || submitting) && (
          <div className="grid gap-6">
            <Card as="section" aria-labelledby="account-profile-heading" padding="lg" className="grid gap-4">
              <h2 id="account-profile-heading" className="m-0 flex items-center gap-2 text-title-lg text-on-surface">
                <UserRound size={20} aria-hidden="true" className="text-primary-container" />{t("accountSignedInLabel")}
              </h2>
              <p className="m-0 text-body-lg font-semibold break-all text-on-surface">{accountEmail}</p>
              <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant">
                <BookOpen size={18} aria-hidden="true" className="mt-0.5 shrink-0" />{t("accountDataScope")}
              </p>
              <UsernameSection />
              <Callout tone="privacy">{t("accountSafetyCopy")}</Callout>
            </Card>

            <MyReportsSection />

            <Card as="section" tone="danger" aria-labelledby="account-delete-heading" padding="lg" className="grid gap-4">
              <h2 id="account-delete-heading" className="m-0 flex items-center gap-2 text-title-lg text-on-surface">
                <Trash2 size={20} aria-hidden="true" className="text-error" />{t("deleteAccountTitle")}
              </h2>
              <p className="m-0 text-body-md text-on-surface">{t("deleteAccountDescription")}</p>
              <Callout tone="danger">{t("deleteAccountWarning")}</Callout>
              <p className="m-0 text-body-sm text-on-surface-variant">{t("deleteAccountAuditNote")}</p>
              <div aria-live="polite" className="empty:hidden">
                {deleteFailed && <StatusMessage state="error">{t("accountDeleteUnavailable")}</StatusMessage>}
              </div>
              <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); void deleteAccount(); }}>
                <Field
                  id="account-email-confirmation"
                  label={t("accountEmailConfirmation")}
                  hint={<>{t("deleteAccountConfirmLabel")} <strong className="break-all text-on-surface">{accountEmail}</strong></>}
                >
                  {(props) => (
                    <Input {...props} type="email" autoComplete="off" spellCheck={false} value={confirmation}
                      onChange={(event) => setConfirmation(event.target.value)} disabled={submitting} />
                  )}
                </Field>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" variant="destructive" loading={submitting} disabled={submitting || !matches}>
                    {submitting ? t("accountDeleting") : t("deleteAccountButton")}
                  </Button>
                  <LinkButton href="/" variant="outline">{t("cancel")}</LinkButton>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
