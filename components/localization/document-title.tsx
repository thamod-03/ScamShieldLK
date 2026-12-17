"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "./locale-provider";
import { documentTitle } from "../../lib/i18n/page-titles";

/**
 * Keeps the browser-tab title in the chosen language. Pages also set it through
 * `generateMetadata`, but switching language does not reload the page, and the
 * Academy changes its URL with `history.pushState`.
 */
export function DocumentTitle() {
  const pathname = usePathname();
  const { locale } = useLocale();
  useEffect(() => {
    const title = documentTitle(pathname, locale);
    if (document.title !== title) document.title = title;
  }, [pathname, locale]);
  return null;
}
