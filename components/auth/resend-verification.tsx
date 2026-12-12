"use client";

import { useActionState } from "react";
import { resendVerification, type EmailLinkState } from "../../lib/auth/actions";
import { authCopy } from "../../messages/auth";
import { useLocale } from "../localization/locale-provider";
import { Button, StatusMessage } from "../ui";

const initial: EmailLinkState = { status: "idle" };

/** Sends the sign-up verification email again. The reply never reveals whether the address has an account. */
export function ResendVerification({ email }: { email: string }) {
  const { locale } = useLocale();
  const text = authCopy[locale];
  const [state, action, pending] = useActionState(resendVerification, initial);
  const message = state.status === "sent" ? text.resent
    : state.status === "rate_limited" ? text.rateLimited
      : state.status === "unavailable" ? text.emailUnavailable
        : state.status === "invalid_email" ? text.invalidEmail : "";
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="email" value={email} />
      <div aria-live="polite" className="empty:hidden">
        {message && <StatusMessage state={state.status === "sent" ? "success" : "error"}>{message}</StatusMessage>}
      </div>
      <Button type="submit" variant="outline" className="justify-self-start" loading={pending}>
        {pending ? text.sending : text.resendButton}
      </Button>
    </form>
  );
}
