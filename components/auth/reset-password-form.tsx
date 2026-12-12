"use client";

import { useActionState, useEffect, useState } from "react";
import { updatePassword, type UpdatePasswordState } from "../../lib/auth/actions";
import { createClient } from "../../lib/supabase/client";
import { authCopy } from "../../messages/auth";
import { useLocale } from "../localization/locale-provider";
import { Button, Card, Field, LinkButton, StatusMessage } from "../ui";
import { PasswordInput } from "./password-input";
import { useFocusFirstError } from "./use-focus-first-error";

const initialState: UpdatePasswordState = { status: "idle" };

/** Shown after a password reset link has signed the person in with a short-lived recovery session. */
export function ResetPasswordForm({ configured }: { configured: boolean }) {
  const { locale, t } = useLocale();
  const text = authCopy[locale];
  const [state, formAction, pending] = useActionState(updatePassword, initialState);
  const [session, setSession] = useState<"checking" | "ready" | "missing">(configured ? "checking" : "missing");
  useFocusFirstError("reset-password-form", state);

  useEffect(() => {
    const supabase = configured ? createClient() : null;
    if (!supabase) return;
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (active) setSession(!error && data.user ? "ready" : "missing");
    }).catch(() => {
      if (active) setSession("missing");
    });
    return () => { active = false; };
  }, [configured]);

  if (state.status === "updated") {
    return (
      <Card padding="lg" className="grid gap-4">
        <StatusMessage state="success">{text.passwordUpdated}</StatusMessage>
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/">{t("dashboard")}</LinkButton>
          <LinkButton href="/account" variant="outline">{t("accountSettings")}</LinkButton>
        </div>
      </Card>
    );
  }

  if (session === "checking") return <StatusMessage state="loading">{text.checkingLink}</StatusMessage>;

  if (session === "missing" || state.status === "expired") {
    return (
      <Card padding="lg" className="grid gap-4">
        <StatusMessage state="error">{configured ? text.resetExpired : text.emailUnavailable}</StatusMessage>
        {configured && <LinkButton href="/forgot-password" className="justify-self-start">{text.requestNewLink}</LinkButton>}
      </Card>
    );
  }

  const passwordError = state.status === "password" && state.issue && state.issue !== "mismatch" ? text.passwordIssues[state.issue]
    : state.status === "same_password" ? text.samePassword : undefined;
  const confirmError = state.status === "password" && state.issue === "mismatch" ? text.passwordIssues.mismatch : undefined;
  const formError = state.status === "reauth" ? text.reauth
    : state.status === "unavailable" ? t("signInUnavailable")
      : state.status === "error" ? text.genericError : "";

  return (
    <Card padding="lg" className="grid gap-5">
      <h2 id="reset-heading" className="sr-only">{text.resetTitle}</h2>
      <div aria-live="polite" className="empty:hidden">
        {pending && <StatusMessage state="loading">{text.saving}</StatusMessage>}
        {!pending && formError && (
          <StatusMessage state="error" action={state.status === "reauth" ? <LinkButton href="/sign-in" size="sm">{text.tabSignIn}</LinkButton> : undefined}>{formError}</StatusMessage>
        )}
      </div>
      <form id="reset-password-form" action={formAction} aria-labelledby="reset-heading" noValidate>
        <fieldset disabled={pending} className="m-0 grid min-w-0 gap-4 border-0 p-0">
          <Field id="reset-password" label={text.newPasswordLabel} required hint={text.passwordRules} error={passwordError}>
            {(props) => <PasswordInput {...props} name="password" autoComplete="new-password" placeholder={text.newPasswordPlaceholder} />}
          </Field>
          <Field id="reset-confirm" label={text.confirmNewPasswordLabel} required error={confirmError}>
            {(props) => <PasswordInput {...props} name="confirmPassword" autoComplete="new-password" placeholder={text.confirmPasswordPlaceholder} />}
          </Field>
          <Button type="submit" size="lg" fullWidth loading={pending}>{pending ? text.saving : text.savePassword}</Button>
        </fieldset>
      </form>
    </Card>
  );
}
