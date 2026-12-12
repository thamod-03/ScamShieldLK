/** Shared by the sign-up and reset-password forms and their server actions. */
export const PASSWORD_MIN_LENGTH = 8;
// Supabase Auth hashes passwords with bcrypt, which only uses the first 72 bytes.
export const PASSWORD_MAX_LENGTH = 72;

export type PasswordIssue = "too_short" | "too_long" | "needs_letter_and_number" | "mismatch" | "weak";

export function checkNewPassword(password: string, confirmation: string): PasswordIssue | null {
  if (password.length < PASSWORD_MIN_LENGTH) return "too_short";
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_LENGTH) return "too_long";
  if (!/\p{L}/u.test(password) || !/\p{N}/u.test(password)) return "needs_letter_and_number";
  if (password !== confirmation) return "mismatch";
  return null;
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim();
  return email.length > 0 && email.length <= 254 && EMAIL_PATTERN.test(email) ? email : null;
}
