import type { Metadata } from "next";
import { cookies } from "next/headers";
import { isLocale, LOCALE_COOKIE } from "./locale-preference";
import { documentTitle } from "./page-titles";

/**
 * Server-rendered page title in the visitor's saved language. The client
 * `DocumentTitle` keeps it current after a language switch, which happens without a reload.
 */
export async function titleMetadata(pathname: string): Promise<Metadata> {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored) ? stored : "en";
  return { title: { absolute: documentTitle(pathname, locale) } };
}
