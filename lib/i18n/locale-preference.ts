import type { Locale } from "./catalog";

/**
 * The language preference is stored in a first-party cookie (read by the server so the
 * first render is already in the chosen language) and mirrored in localStorage, which
 * older visits used. It holds only "en", "si" or "ta": no identifier or tracking data.
 */
export const LOCALE_COOKIE = "scamshield-locale";
export const LOCALE_STORAGE_KEY = "scamshield-locale";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "si" || value === "ta";
}

/** Browser-only: persist the preference for the next server render. */
export function writeLocaleCookie(locale: Locale): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax${secure}`;
}
