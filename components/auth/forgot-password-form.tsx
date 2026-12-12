"use client";

import { useActionState } from "react";
import { ArrowLeft, MailCheck } from "lucide-react";
import { requestPasswordReset, type EmailLinkState } from "../../lib/auth/actions";
import { authCopy } from "../../messages/auth";
import { useLocale } from "../localization/locale-provider";
import { Button, Card, Field, Input, LinkButton, StatusMessage } from "../ui";
import { useFocusFirstError } from "./use-focus-first-error";

const initialState: EmailLinkState = { status: "idle" };

export function ForgotPasswordForm({ configured, linkInvalid = false }: { configured: boolean; linkInvalid?: boolean }) {
  const { locale, t } = useLocale();
  const text = authCopy[locale];
  const [state, formAction, pending] = useActionState(requestPasswordReset, initialState);
  useFocusFirstError("forgot-password-form", state);
  const back = (
    <LinkButton href="/sign-in" variant="text" className="justify-self-start" icon={<ArrowLeft size={16} aria-hidden="true" />}>{text.backToSignIn}</LinkButton>
  );

  if (state.status === "sent" && state.email) {
    return (
      <Card as="section" padding="lg" aria-labelledby="forgot-sent-heading" className="grid gap-4">
        <h2 id="forgot-sent-heading" className="m-0 flex items-center gap-2 text-headline-sm text-on-surface">
          <MailCheck size={22} aria-hidden="true" className="text-tertiary" />{text.sentTitle}
        </h2>
        <StatusMessage state="success">{text.forgotSent.replace("{email}", state.email)}</StatusMessage>
        {back}
      </Card>
    );
  }

  const formError = state.status === "rate_limited" ? text.rateLimited : state.status === "unavailable" ? text.emailUnavailable : "";

  return (
    <Card padding="lg" className="grid gap-5">
      <h2 id="forgot-heading" className="sr-only">{text.forgotTitle}</h2>
      {linkInvalid && <StatusMessage state="error">{text.linkInvalid}</StatusMessage>}
      {!configured && <StatusMessage state="info">{text.emailUnavailable}</StatusMessage>}
      <div aria-live="polite" className="empty:hidden">
        {pending && <StatusMessage state="loading">{text.sending}</StatusMessage>}
        {!pending && formError && <StatusMessage state="error">{formError}</StatusMessage>}
      </div>
      <form id="forgot-password-form" action={formAction} aria-labelledby="forgot-heading" noValidate>
        <fieldset disabled={!configured || pending} className="m-0 grid min-w-0 gap-4 border-0 p-0">
          <Field id="forgot-email" label={t("emailAddress")} required error={state.status === "invalid_email" ? text.invalidEmail : undefined}>
            {(props) => (
              <Input {...props} name="email" type="email" autoComplete="email" maxLength={254}
                placeholder={t("emailPlaceholder")} defaultValue={state.email ?? ""} />
            )}
          </Field>
          <Button type="submit" size="lg" fullWidth loading={pending}>{pending ? text.sending : text.sendResetLink}</Button>
        </fieldset>
      </form>
      {back}
    </Card>
  );
}
