"use client";

import { useActionState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { signUp, type SignUpState } from "../../lib/auth/actions";
import { authCopy } from "../../messages/auth";
import { useLocale } from "../localization/locale-provider";
import { Button, Callout, Card, Field, Input, StatusMessage } from "../ui";
import { AuthTabs } from "./auth-page";
import { PasswordInput } from "./password-input";
import { ResendVerification } from "./resend-verification";
import { useFocusFirstError } from "./use-focus-first-error";
import { UsernameField } from "./username-field";

type VersionedState = SignUpState & { version: number };
const initialState: VersionedState = { status: "idle", version: 0 };

// Counting submits lets the username field remount with the server's answer each time.
async function submitSignUp(previous: VersionedState, formData: FormData): Promise<VersionedState> {
  return { ...(await signUp(previous, formData)), version: previous.version + 1 };
}
const linkClass = "font-label text-primary-container underline underline-offset-4";

export function SignUpForm({ configured }: { configured: boolean }) {
  const { locale, t } = useLocale();
  const text = authCopy[locale];
  const [state, formAction, pending] = useActionState(submitSignUp, initialState);
  useFocusFirstError("sign-up-form", state);

  if (state.status === "sent" && state.email) {
    return (
      <Card as="section" padding="lg" aria-labelledby="sign-up-sent-heading" className="grid gap-4">
        <h2 id="sign-up-sent-heading" className="m-0 flex items-center gap-2 text-headline-sm text-on-surface">
          <MailCheck size={22} aria-hidden="true" className="text-tertiary" />{text.sentTitle}
        </h2>
        <StatusMessage state="success">{text.signUpSent.replace("{email}", state.email)}</StatusMessage>
        <p className="m-0 text-body-md text-on-surface-variant">
          {text.signUpSentExisting}{" "}
          <Link href="/sign-in" className={linkClass}>{text.tabSignIn}</Link>
          {" · "}
          <Link href="/forgot-password" className={linkClass}>{text.forgotLink}</Link>
        </p>
        <ResendVerification email={state.email} />
      </Card>
    );
  }

  const passwordError = state.status === "password" && state.issue && state.issue !== "mismatch" ? text.passwordIssues[state.issue] : undefined;
  const confirmError = state.status === "password" && state.issue === "mismatch" ? text.passwordIssues.mismatch : undefined;
  const formError = state.status === "rate_limited" ? text.rateLimited
    : state.status === "unavailable" ? text.signUpUnavailable
      : state.status === "error" ? text.genericError : "";

  return (
    <Card padding="lg" className="grid gap-5">
      <AuthTabs current="sign-up" />
      <h2 id="sign-up-heading" className="sr-only">{text.signUpHeading}</h2>
      {!configured && <StatusMessage state="info">{text.signUpUnavailable}</StatusMessage>}
      <div aria-live="polite" className="empty:hidden">
        {pending && <StatusMessage state="loading">{text.creating}</StatusMessage>}
        {!pending && formError && <StatusMessage state="error">{formError}</StatusMessage>}
      </div>
      <form id="sign-up-form" action={formAction} aria-labelledby="sign-up-heading" noValidate>
        <fieldset disabled={!configured || pending} className="m-0 grid min-w-0 gap-4 border-0 p-0">
          <Field id="sign-up-email" label={t("emailAddress")} required error={state.status === "invalid_email" ? text.invalidEmail : undefined}>
            {(props) => (
              <Input {...props} name="email" type="email" autoComplete="username" maxLength={254}
                placeholder={t("emailPlaceholder")} defaultValue={state.email ?? ""} />
            )}
          </Field>
          <UsernameField
            key={state.version}
            id="sign-up-username"
            defaultValue={state.username ?? ""}
            serverIssue={state.status === "username" ? state.usernameIssue : undefined}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="sign-up-password" label={text.passwordLabel} required hint={text.passwordRules} error={passwordError}>
              {(props) => <PasswordInput {...props} name="password" autoComplete="new-password" placeholder={text.newPasswordPlaceholder} />}
            </Field>
            <Field id="sign-up-confirm" label={text.confirmPasswordLabel} required error={confirmError}>
              {(props) => <PasswordInput {...props} name="confirmPassword" autoComplete="new-password" placeholder={text.confirmPasswordPlaceholder} />}
            </Field>
          </div>
          <Callout tone="info" icon={<MailCheck size={18} aria-hidden="true" />}>{text.verifyNote}</Callout>
          <Button type="submit" size="lg" fullWidth loading={pending}>
            {pending ? text.creating : text.createButton}
          </Button>
        </fieldset>
      </form>
    </Card>
  );
}
