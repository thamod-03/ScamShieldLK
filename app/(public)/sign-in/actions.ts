"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";

export type SignInState = {
  status: "idle" | "invalid" | "unavailable" | "error" | "unconfirmed";
  /** The submitted email, echoed back so the field is not cleared after a failed attempt. Never the password. */
  email?: string;
};

export async function signIn(
  _previousState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const emailValue = formData.get("email");
  const passwordValue = formData.get("password");
  if (typeof emailValue !== "string" || typeof passwordValue !== "string") {
    return { status: "invalid" };
  }

  const email = emailValue.trim();
  const password = passwordValue;
  if (
    email.length === 0 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length === 0 ||
    password.length > 1024
  ) {
    return { status: "invalid", email: email.slice(0, 254) };
  }

  try {
    const supabase = await createClient();
    if (!supabase) return { status: "unavailable", email };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { status: error.code === "email_not_confirmed" ? "unconfirmed" : "error", email };
  } catch {
    return { status: "unavailable", email };
  }

  redirect("/");
}
