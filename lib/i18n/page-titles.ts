import { dictionaries, type Locale } from "./catalog";
import { academyCopy } from "../../messages/academy";
import { authCopy } from "../../messages/auth";
import { pageTitleCopy } from "../../messages/page-titles";

export const SITE_NAME = "ScamShield LK";

/** Home-page title; also the root layout's title and the fallback for unknown routes. */
export const homeTitles: Record<Locale, string> = {
  en: "ScamShield LK — Digital safety for Sri Lanka",
  si: "ScamShield LK — ශ්‍රී ලංකාවේ ඩිජිටල් ආරක්ෂාව",
  ta: "ScamShield LK — இலங்கையின் டிஜிட்டல் பாதுகாப்பு",
};

function lessonTitle(locale: Locale, slug: string | undefined): string | undefined {
  return academyCopy[locale].lessons.find((lesson) => lesson.id === slug)?.title;
}

/** Page name for a pathname, or undefined for the home page. Unknown paths get the not-found heading. */
function pageName(pathname: string, locale: Locale): string | undefined {
  const t = dictionaries[locale];
  const auth = authCopy[locale];
  const extra = pageTitleCopy[locale];
  const parts = pathname.split("/").filter(Boolean).map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });
  const path = "/" + parts.join("/");

  switch (path) {
    case "/": return undefined;
    case "/detector": return t.detectorTitle;
    case "/assistant": return t.assistantTitle;
    case "/assistant/review": return t.assistantReviewTitle;
    case "/academy": return t.academyTitle;
    case "/radar": return t.radarPageTitle;
    case "/radar/report": return t.reportPageTitle;
    case "/radar/report/demo": return extra.reportDemo;
    case "/moderation": return t.moderationTitle;
    case "/account": return t.accountTitle;
    case "/sign-in": return t.signIn;
    case "/sign-up": return auth.signUpTitle;
    case "/forgot-password": return auth.forgotTitle;
    case "/reset-password": return auth.resetTitle;
    case "/auth/confirm": return auth.confirmTitle;
  }

  const [section, slug, child] = parts;
  if (section === "detector" && parts.length === 2) return extra.detectorResult;
  if (section === "academy" && parts.length === 2) {
    const lesson = lessonTitle(locale, slug);
    return lesson ? `${lesson} · ${t.academyTitle}` : t.notFoundTitle;
  }
  if (section === "academy" && parts.length === 3 && child === "quiz") {
    const lesson = lessonTitle(locale, slug);
    return lesson ? extra.academyQuiz.replace("{lesson}", lesson) : t.notFoundTitle;
  }
  return t.notFoundTitle;
}

/** Full document title, e.g. "Scam Academy · ScamShield LK". */
export function documentTitle(pathname: string, locale: Locale): string {
  const name = pageName(pathname, locale);
  return name ? `${name} · ${SITE_NAME}` : homeTitles[locale];
}
