"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLocale } from "../localization/locale-provider";
import { signIn, type SignInState } from "../../app/(public)/sign-in/actions";
import { createClient } from "../../lib/supabase/client";
import { authCopy } from "../../messages/auth";
import { Card, Field, Input, LinkButton, Button, StatusMessage } from "../ui";
import { AuthTabs } from "./auth-page";
import { PasswordInput } from "./password-input";
import { ResendVerification } from "./resend-verification";

const initialState: SignInState = { status: "idle" };

type SessionCheck = { state: "checking" } | { state: "signed-out" } | { state: "signed-in"; email: string };

export function SignInForm({ configured, verified = false, linkInvalid = false }: { configured: boolean; verified?: boolean; linkInvalid?: boolean }) {
  const { locale, t } = useLocale();
  const text = authCopy[locale];
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const [session, setSession] = useState<SessionCheck>(configured ? { state: "checking" } : { state: "signed-out" });

  // A visitor who is already signed in (for example, straight after confirming their email) sees a confirmation instead of the form.
  useEffect(() => {
    const supabase = configured ? createClient() : null;
    if (!supabase) return;
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      setSession(!error && data.user?.email ? { state: "signed-in", email: data.user.email } : { state: "signed-out" });
    }).catch(() => {
      if (active) setSession({ state: "signed-out" });
    });
    return () => { active = false; };
  }, [configured]);

  const banner = verified ? <StatusMessage state="success">{text.verified}</StatusMessage>
    : linkInvalid ? <StatusMessage state="error">{text.linkInvalid}</StatusMessage> : null;

  if (session.state === "signed-in") {
    return (
      <Card padding="lg" className="grid gap-4">
        {banner}
        <StatusMessage state="success">{t("signedInAs").replace("{email}", session.email)}</StatusMessage>
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/">{t("dashboard")}</LinkButton>
          <LinkButton href="/account" variant="outline">{t("accountSettings")}</LinkButton>
        </div>
      </Card>
    );
  }

  const errorMessage = state.status === "invalid" ? t("signInInvalid")
    : state.status === "error" ? t("signInFailed")
      : state.status === "unavailable" ? t("signInUnavailable")
        : "";

  return (
    <Card padding="lg" className="grid gap-5">
      <AuthTabs current="sign-in" />
      <h2 id="signin-heading" className="sr-only">{t("signIn")}</h2>
      {banner}
      {!configured && <StatusMessage state="info">{t("signInUnavailable")}</StatusMessage>}
      <div aria-live="polite" className="empty:hidden">
        {pending && <StatusMessage state="loading">{t("signInLoading")}</StatusMessage>}
        {!pending && errorMessage && <StatusMessage state="error">{errorMessage}</StatusMessage>}
      </div>
      {!pending && state.status === "unconfirmed" && state.email && (
        <div className="grid gap-3">
          <StatusMessage state="error">{text.signInUnconfirmed}</StatusMessage>
          <ResendVerification email={state.email} />
        </div>
      )}
      <form action={formAction} aria-labelledby="signin-heading">
        <fieldset disabled={!configured || pending || session.state === "checking"} className="m-0 grid min-w-0 gap-4 border-0 p-0">
          <Field id="email" label={t("emailAddress")} required>
            {(props) => (
              <Input {...props} name="email" type="email" autoComplete="username" maxLength={254}
                placeholder={t("emailPlaceholder")} defaultValue={state.email ?? ""} />
            )}
          </Field>
          <Field
            id="password"
            label={t("password")}
            required
            labelAction={<Link href="/forgot-password" className="inline-flex min-h-touch items-center font-label text-label-md text-primary-container underline-offset-4 hover:underline">{text.forgotLink}</Link>}
          >
            {(props) => <PasswordInput {...props} name="password" autoComplete="current-password" placeholder={t("passwordPlaceholder")} />}
          </Field>
          <Button type="submit" size="lg" fullWidth loading={pending}>
            {pending ? t("signInLoading") : t("signInButton")}
          </Button>
        </fieldset>
      </form>
      <LinkButton href="/" variant="text" className="justify-self-center" trailingIcon={<ArrowRight size={16} aria-hidden="true" />}>
        {t("continueGuest")}
      </LinkButton>
    </Card>
  );
}
