import "server-only";

import { headers } from "next/headers";

/**
 * Origin used in emailed links. Prefer the configured SITE_URL; the request host is a
 * development fallback. Supabase Auth must also list the resulting /auth/confirm URL
 * in its redirect allowlist, so an unexpected host is rejected there.
 */
export async function getSiteOrigin(): Promise<string | null> {
  const configured = process.env.SITE_URL;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
    } catch {
      return null;
    }
    return null;
  }
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (!host) return null;
  const protocol = headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  try {
    return new URL(`${protocol}://${host}`).origin;
  } catch {
    return null;
  }
}

export function confirmUrl(origin: string, next: string): string {
  return `${origin}/auth/confirm?next=${encodeURIComponent(next)}`;
}
