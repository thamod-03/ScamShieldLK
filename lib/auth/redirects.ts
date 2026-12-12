/**
 * Only same-site relative paths are allowed as a post-confirmation destination,
 * so an emailed link cannot be turned into an open redirect.
 */
export function safeNextPath(value: string | null | undefined, fallback: string): string {
  if (!value || value.length > 200) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  try {
    const url = new URL(value, "https://scamshield.invalid");
    return url.origin === "https://scamshield.invalid" ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}

export const VERIFIED_PATH = "/sign-in?verified=1";
export const RESET_PATH = "/reset-password";
