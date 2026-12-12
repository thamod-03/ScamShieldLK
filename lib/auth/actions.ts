"use server";

import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "../supabase/server";
import { checkNewPassword, normalizeEmail, type PasswordIssue } from "./password-policy";
import { RESET_PATH, safeNextPath, VERIFIED_PATH } from "./redirects";
import { confirmUrl, getSiteOrigin } from "./site-url";

// Passwords are only passed to Supabase Auth. They are never logged, stored or echoed back.

type AuthErrorLike = { code?: string; status?: number } | null;
const isRateLimited = (error: AuthErrorLike) =>
  error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit" || error?.status === 429;
const isDisabled = (error: AuthErrorLike) =>
  error?.code === "signup_disabled" || error?.code === "email_provider_disabled";

/* ---------- Sign up ---------- */

export type SignUpState = {
  status: "idle" | "invalid_email" | "password" | "rate_limited" | "unavailable" | "error" | "sent";
  issue?: PasswordIssue;
  email?: string;
};

export async function signUp(_previous: SignUpState, formData: FormData): Promise<SignUpState> {
  const rawEmail = formData.get("email");
  const email = normalizeEmail(rawEmail);
  const typedEmail = typeof rawEmail === "string" ? rawEmail.trim().slice(0, 254) : "";
  if (!email) return { status: "invalid_email", email: typedEmail };
  const password = formData.get("password");
  const confirmation = formData.get("confirmPassword");
  if (typeof password !== "string" || typeof confirmation !== "string") return { status: "password", issue: "too_short", email };
  const issue = checkNewPassword(password, confirmation);
  if (issue) return { status: "password", issue, email };

  let sessionCreated = false;
  try {
    const supabase = await createClient();
    const origin = await getSiteOrigin();
    if (!supabase || !origin) return { status: "unavailable", email };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: confirmUrl(origin, VERIFIED_PATH) },
    });
    if (error) {
      if (error.code === "weak_password") return { status: "password", issue: "weak", email };
      if (error.code === "email_address_invalid") return { status: "invalid_email", email };
      if (isRateLimited(error)) return { status: "rate_limited", email };
      if (isDisabled(error)) return { status: "unavailable", email };
      // An existing address gets the same response as a new one, so the form never reveals who has an account.
      if (error.code === "user_already_exists" || error.code === "email_exists") return { status: "sent", email };
      return { status: "error", email };
    }
    // Only happens if email confirmation is switched off in Supabase.
    sessionCreated = Boolean(data.session);
  } catch {
    return { status: "unavailable", email };
  }
  if (sessionCreated) redirect("/");
  return { status: "sent", email };
}

/* ---------- Resend verification ---------- */

export type EmailLinkState = { status: "idle" | "invalid_email" | "rate_limited" | "unavailable" | "sent"; email?: string };

export async function resendVerification(_previous: EmailLinkState, formData: FormData): Promise<EmailLinkState> {
  const email = normalizeEmail(formData.get("email"));
  if (!email) return { status: "invalid_email" };
  try {
    const supabase = await createClient();
    const origin = await getSiteOrigin();
    if (!supabase || !origin) return { status: "unavailable", email };
    const { error } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: confirmUrl(origin, VERIFIED_PATH) } });
    if (isRateLimited(error)) return { status: "rate_limited", email };
  } catch {
    return { status: "unavailable", email };
  }
  // Other errors (for example, an already-confirmed address) get the same generic response.
  return { status: "sent", email };
}

/* ---------- Forgot password ---------- */

export async function requestPasswordReset(_previous: EmailLinkState, formData: FormData): Promise<EmailLinkState> {
  const rawEmail = formData.get("email");
  const email = normalizeEmail(rawEmail);
  if (!email) return { status: "invalid_email", email: typeof rawEmail === "string" ? rawEmail.trim().slice(0, 254) : "" };
  try {
    const supabase = await createClient();
    const origin = await getSiteOrigin();
    if (!supabase || !origin) return { status: "unavailable", email };
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: confirmUrl(origin, RESET_PATH) });
    if (isRateLimited(error)) return { status: "rate_limited", email };
  } catch {
    return { status: "unavailable", email };
  }
  // The same message is shown whether or not the address has an account.
  return { status: "sent", email };
}

/* ---------- Choose a new password ---------- */

export type UpdatePasswordState = {
  status: "idle" | "password" | "same_password" | "expired" | "reauth" | "unavailable" | "error" | "updated";
  issue?: PasswordIssue;
};

export async function updatePassword(_previous: UpdatePasswordState, formData: FormData): Promise<UpdatePasswordState> {
  const password = formData.get("password");
  const confirmation = formData.get("confirmPassword");
  if (typeof password !== "string" || typeof confirmation !== "string") return { status: "password", issue: "too_short" };
  const issue = checkNewPassword(password, confirmation);
  if (issue) return { status: "password", issue };
  try {
    const supabase = await createClient();
    if (!supabase) return { status: "unavailable" };
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return { status: "expired" };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      if (error.code === "same_password") return { status: "same_password" };
      if (error.code === "weak_password") return { status: "password", issue: "weak" };
      if (error.code === "reauthentication_needed" || error.code === "reauthentication_not_valid") return { status: "reauth" };
      if (error.code === "session_not_found" || error.code === "session_expired") return { status: "expired" };
      return { status: "error" };
    }
    // If the account was misused, a password change should end the other sessions.
    await supabase.auth.signOut({ scope: "others" }).catch(() => undefined);
  } catch {
    return { status: "unavailable" };
  }
  return { status: "updated" };
}

/* ---------- Confirm an emailed link ---------- */

const otpTypes: readonly EmailOtpType[] = ["signup", "email", "recovery", "invite", "email_change", "magiclink"];
export type ConfirmLinkState = { status: "idle" | "invalid" | "unavailable" };

/**
 * Runs only when the person presses the button on /auth/confirm, so automatic email
 * link scanners that fetch the URL do not use up the single-use token.
 */
export async function confirmEmailLink(_previous: ConfirmLinkState, formData: FormData): Promise<ConfirmLinkState> {
  const tokenHash = formData.get("token_hash");
  const type = formData.get("type");
  const code = formData.get("code");
  const isRecovery = type === "recovery" || String(formData.get("next") ?? "").startsWith(RESET_PATH);
  const next = safeNextPath(typeof formData.get("next") === "string" ? String(formData.get("next")) : null, isRecovery ? RESET_PATH : VERIFIED_PATH);

  try {
    const supabase = await createClient();
    if (!supabase) return { status: "unavailable" };
    if (typeof tokenHash === "string" && tokenHash && typeof type === "string" && otpTypes.includes(type as EmailOtpType)) {
      const { error } = await supabase.auth.verifyOtp({ type: type as EmailOtpType, token_hash: tokenHash });
      if (error) return { status: "invalid" };
    } else if (typeof code === "string" && code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) return { status: "invalid" };
    } else {
      return { status: "invalid" };
    }
  } catch {
    return { status: "unavailable" };
  }
  redirect(type === "recovery" ? RESET_PATH : next);
}
