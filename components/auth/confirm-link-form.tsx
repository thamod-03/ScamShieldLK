"use client";

import { useActionState } from "react";
import { confirmEmailLink, type ConfirmLinkState } from "../../lib/auth/actions";
import { authCopy } from "../../messages/auth";
import { useLocale } from "../localization/locale-provider";
import { Button, Card, LinkButton, StatusMessage } from "../ui";

const initialState: ConfirmLinkState = { status: "idle" };

export type ConfirmLinkParams = { tokenHash: string; type: string; code: string; next: string };

/** Confirms an emailed sign-up or password-reset link only after the person presses the button. */
export function ConfirmLinkForm({ params }: { params: ConfirmLinkParams }) {
  const { locale } = useLocale();
  const text = authCopy[locale];
  const [state, formAction, pending] = useActionState(confirmEmailLink, initialState);
  const isRecovery = params.type === "recovery" || params.next.startsWith("/reset-password");
  const hasToken = Boolean((params.tokenHash && params.type) || params.code);

  const recoveryLinks = (
    <div className="flex flex-wrap gap-2">
      <LinkButton href={isRecovery ? "/forgot-password" : "/sign-in"}>{isRecovery ? text.requestNewLink : text.backToSignIn}</LinkButton>
    </div>
  );

  if (!hasToken) {
    return (
      <Card padding="lg" className="grid gap-4">
        <StatusMessage state="error">{text.confirmMissing}</StatusMessage>
        {recoveryLinks}
      </Card>
    );
  }

  return (
    <Card padding="lg" className="grid gap-4">
      <p className="m-0 text-body-lg text-on-surface">{isRecovery ? text.confirmIntroRecovery : text.confirmIntroSignup}</p>
      <div aria-live="polite" className="empty:hidden">
        {pending && <StatusMessage state="loading">{text.confirming}</StatusMessage>}
        {!pending && state.status === "invalid" && <StatusMessage state="error">{text.linkInvalid}</StatusMessage>}
        {!pending && state.status === "unavailable" && <StatusMessage state="error">{text.emailUnavailable}</StatusMessage>}
      </div>
      {state.status === "invalid" ? recoveryLinks : (
        <form action={formAction} className="grid gap-3">
          <input type="hidden" name="token_hash" value={params.tokenHash} />
          <input type="hidden" name="type" value={params.type} />
          <input type="hidden" name="code" value={params.code} />
          <input type="hidden" name="next" value={params.next} />
          <Button type="submit" size="lg" fullWidth loading={pending}>
            {pending ? text.confirming : isRecovery ? text.continueButton : text.confirmButton}
          </Button>
          <p className="m-0 text-body-sm text-on-surface-variant">{text.confirmWhy}</p>
        </form>
      )}
    </Card>
  );
}
