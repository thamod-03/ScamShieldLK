"use client";

import { useActionState } from "react";
import { useLocale } from "../localization/locale-provider";
import { signIn, type SignInState } from "../../app/(public)/sign-in/actions";

const initialState: SignInState = { status: "idle" };

export function SignInForm({ configured }: { configured: boolean }) {
  const { t } = useLocale();
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const statusMessage = state.status === "invalid"
    ? t("signInInvalid")
    : state.status === "error"
      ? t("signInFailed")
      : state.status === "unavailable"
        ? t("signInUnavailable")
        : configured ? "" : t("signInUnavailable");

  return (
    <>
      {statusMessage && (
        <p className="signin-message" id="signin-status" role={state.status === "idle" ? "status" : "alert"} aria-live="polite">
          {statusMessage}
        </p>
      )}
      <form className="signin-form" action={formAction} aria-describedby={statusMessage ? "signin-status" : undefined}>
        <fieldset disabled={!configured || pending}>
          <legend className="visually-hidden">{t("signIn")}</legend>
          <label htmlFor="email">{t("emailAddress")}</label>
          <input id="email" name="email" type="email" autoComplete="username" required maxLength={254} placeholder={t("emailPlaceholder")} />
          <label htmlFor="password">{t("password")}</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={1024} placeholder={t("passwordPlaceholder")} />
          <button type="submit" className="button" aria-busy={pending}>
            {pending ? t("signInLoading") : t("signInButton")}
          </button>
        </fieldset>
      </form>
    </>
  );
}
