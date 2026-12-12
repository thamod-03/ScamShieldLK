"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";

export type SignInState = {
  status: "idle" | "invalid" | "unavailable" | "error";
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
    return { status: "invalid" };
  }

  try {
    const supabase = await createClient();
    if (!supabase) return { status: "unavailable" };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { status: "error" };
  } catch {
    return { status: "unavailable" };
  }

  redirect("/");
}
