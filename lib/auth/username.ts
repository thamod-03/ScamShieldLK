/**
 * Username rules, mirrored by supabase/migrations/202612130015_account_usernames.sql.
 * A username is a pseudonymous handle used instead of the email address. It is never shown publicly.
 */
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
const RESERVED_WORDS = ["scamshield", "admin", "moderator", "official", "support", "staff", "police", "cert", "cbsl", "bank", "gov"];

export type UsernameIssue = "invalid" | "reserved" | "taken";

export function normalizeUsername(value: FormDataEntryValue | null | undefined): string {
  return typeof value === "string" ? value.trim().toLowerCase().slice(0, 64) : "";
}

/** Format and reserved-word check only; availability needs the database. */
export function checkUsernameFormat(username: string): UsernameIssue | null {
  if (!/^[a-z0-9_]{3,20}$/.test(username) || !/[a-z]/.test(username)) return "invalid";
  if (RESERVED_WORDS.some((word) => username.includes(word))) return "reserved";
  return null;
}
