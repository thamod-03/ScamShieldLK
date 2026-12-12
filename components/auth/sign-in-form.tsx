"use client";

import { useActionState, useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useLocale } from "../localization/locale-provider";
import { signIn, type SignInState } from "../../app/(public)/sign-in/actions";
import { createClient } from "../../lib/supabase/client";
import { Button, Card, Field, Input, LinkButton, StatusMessage } from "../ui";

const initialState: SignInState = { status: "idle" };

type SessionCheck = { state: "checking" } | { state: "signed-out" } | { state: "signed-in"; email: string };

export function SignInForm({ configured }: { configured: boolean }) {
  const { t } = useLocale();
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [session, setSession] = useState<SessionCheck>(configured ? { state: "checking" } : { state: "signed-out" });

  // A visitor who is already signed in sees a calm confirmation instead of the form.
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

  if (session.state === "signed-in") {
    return (
      <Card padding="lg" className="grid gap-4">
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
      <h2 id="signin-heading" className="m-0 text-headline-sm text-on-surface">{t("signIn")}</h2>
      {!configured && <StatusMessage state="info">{t("signInUnavailable")}</StatusMessage>}
      <div aria-live="polite" className="empty:hidden">
        {pending && <StatusMessage state="loading">{t("signInLoading")}</StatusMessage>}
        {!pending && errorMessage && <StatusMessage state="error">{errorMessage}</StatusMessage>}
      </div>
      <form action={formAction} aria-labelledby="signin-heading">
        <fieldset disabled={!configured || pending || session.state === "checking"} className="m-0 grid min-w-0 gap-4 border-0 p-0">
          <Field id="email" label={t("emailAddress")} required>
            {(props) => (
              <Input {...props} name="email" type="email" autoComplete="username" maxLength={254}
                placeholder={t("emailPlaceholder")} defaultValue={state.email ?? ""} />
            )}
          </Field>
          <Field id="password" label={t("password")} hint={t("signInForgotHelp")} required>
            {(props) => (
              <div className="relative">
                <Input {...props} name="password" type={showPassword ? "text" : "password"} autoComplete="current-password"
                  maxLength={1024} placeholder={t("passwordPlaceholder")} className="pr-14" />
                <button
                  type="button"
                  aria-controls="password"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute top-0 right-0 grid min-h-touch min-w-touch place-items-center rounded-lg text-on-surface-variant hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container"
                >
                  {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                </button>
              </div>
            )}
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
