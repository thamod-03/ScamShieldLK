"use server";

import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "../supabase/server";
import { checkNewPassword, normalizeEmail, type PasswordIssue } from "./password-policy";
import { RESET_PATH, safeNextPath, VERIFIED_PATH } from "./redirects";
import { confirmUrl, getSiteOrigin } from "./site-url";
import { checkUsernameFormat, normalizeUsername, type UsernameIssue } from "./username";

// Passwords are only passed to Supabase Auth. They are never logged, stored or echoed back.

type AuthErrorLike = { code?: string; status?: number } | null;
const isRateLimited = (error: AuthErrorLike) =>
  error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit" || error?.status === 429;
const isDisabled = (error: AuthErrorLike) =>
  error?.code === "signup_disabled" || error?.code === "email_provider_disabled";

/* ---------- Sign up ---------- */

export type SignUpState = {
  status: "idle" | "invalid_email" | "username" | "password" | "rate_limited" | "unavailable" | "error" | "sent";
  issue?: PasswordIssue;
  usernameIssue?: UsernameIssue;
  email?: string;
  username?: string;
};

export async function signUp(_previous: SignUpState, formData: FormData): Promise<SignUpState> {
  const rawEmail = formData.get("email");
  const email = normalizeEmail(rawEmail);
  const typedEmail = typeof rawEmail === "string" ? rawEmail.trim().slice(0, 254) : "";
  const username = normalizeUsername(formData.get("username"));
  if (!email) return { status: "invalid_email", email: typedEmail, username };
  const usernameIssue = checkUsernameFormat(username);
  if (usernameIssue) return { status: "username", usernameIssue, email, username };
  const password = formData.get("password");
  const confirmation = formData.get("confirmPassword");
  if (typeof password !== "string" || typeof confirmation !== "string") return { status: "password", issue: "too_short", email, username };
  const issue = checkNewPassword(password, confirmation);
  if (issue) return { status: "password", issue, email, username };

  let sessionCreated = false;
  try {
    const supabase = await createClient();
    const origin = await getSiteOrigin();
    if (!supabase || !origin) return { status: "unavailable", email, username };
    // Usernames are public handles, so saying one is taken reveals no email address.
    const { data: available, error: availabilityError } = await supabase.rpc("username_available", { candidate: username });
    if (availabilityError) return { status: "unavailable", email, username };
    if (available !== true) return { status: "username", usernameIssue: "taken", email, username };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      // The database trigger copies this into public.profiles and enforces uniqueness.
      options: { emailRedirectTo: confirmUrl(origin, VERIFIED_PATH), data: { username } },
    });
    if (error) {
      if (error.code === "weak_password") return { status: "password", issue: "weak", email, username };
      if (error.code === "email_address_invalid") return { status: "invalid_email", email, username };
      if (isRateLimited(error)) return { status: "rate_limited", email, username };
      if (isDisabled(error)) return { status: "unavailable", email, username };
      // An existing address gets the same response as a new one, so the form never reveals who has an account.
      if (error.code === "user_already_exists" || error.code === "email_exists") return { status: "sent", email };
      // The profile trigger rejects a username taken since the availability check.
      if (error.code === "unexpected_failure" || /database error saving new user/i.test(error.message)) {
        return { status: "username", usernameIssue: "taken", email, username };
      }
      return { status: "error", email, username };
    }
    // Only happens if email confirmation is switched off in Supabase.
    sessionCreated = Boolean(data.session);
  } catch {
    return { status: "unavailable", email };
  }
  if (sessionCreated) redirect("/");
  return { status: "sent", email };
}

/* ---------- Usernames ---------- */

export type UsernameCheck = "available" | UsernameIssue | "unavailable";

/** On-blur availability check for the sign-up and account forms. */
export async function checkUsername(candidate: string): Promise<UsernameCheck> {
  const username = normalizeUsername(candidate);
  const issue = checkUsernameFormat(username);
  if (issue) return issue;
  try {
    const supabase = await createClient();
    if (!supabase) return "unavailable";
    const { data, error } = await supabase.rpc("username_available", { candidate: username });
    if (error) return "unavailable";
    return data === true ? "available" : "taken";
  } catch {
    return "unavailable";
  }
}

export type ProfileResult = { status: "ok"; username: string | null } | { status: "signed_out" | "unavailable" };

/** The signed-in person's own username, read under row-level security. */
export async function loadMyProfile(): Promise<ProfileResult> {
  try {
    const supabase = await createClient();
    if (!supabase) return { status: "unavailable" };
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return { status: "signed_out" };
    const { data, error } = await supabase.from("profiles").select("username").eq("user_id", user.id).maybeSingle();
    if (error) return { status: "unavailable" };
    return { status: "ok", username: typeof data?.username === "string" ? data.username : null };
  } catch {
    return { status: "unavailable" };
  }
}

export type SaveUsernameState = { status: "idle" | "saved" | UsernameIssue | "signed_out" | "unavailable"; username?: string };

export async function saveUsername(_previous: SaveUsernameState, formData: FormData): Promise<SaveUsernameState> {
  const username = normalizeUsername(formData.get("username"));
  const issue = checkUsernameFormat(username);
  if (issue) return { status: issue, username };
  try {
    const supabase = await createClient();
    if (!supabase) return { status: "unavailable", username };
    const { data, error } = await supabase.rpc("set_username", { candidate: username });
    if (error) return { status: "unavailable", username };
    if (data === "saved" || data === "invalid" || data === "reserved" || data === "taken" || data === "signed_out") {
      return { status: data, username };
    }
    return { status: "unavailable", username };
  } catch {
    return { status: "unavailable", username };
  }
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
