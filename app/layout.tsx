import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import "./globals.css";
import { fontVariables } from "./fonts";
import { LocaleProvider } from "../components/localization/locale-provider";
import { DocumentTitle } from "../components/localization/document-title";
import { isLocale, LOCALE_COOKIE } from "../lib/i18n/locale-preference";
import { homeTitles } from "../lib/i18n/page-titles";

const localizedMetadata = {
  en: {
    title: homeTitles.en,
    description: "Check suspicious messages, learn common scam warning signs, and explore anonymized community patterns.",
    locale: "en_LK",
  },
  si: {
    title: homeTitles.si,
    description: "සැක සහිත පණිවිඩ පරීක්ෂා කර, වංචා අනතුරු ඇඟවීම් හඳුනාගෙන, නිර්නාමික ප්‍රජා රටා ගවේෂණය කරන්න.",
    locale: "si_LK",
  },
  ta: {
    title: homeTitles.ta,
    description: "சந்தேகத்திற்குரிய செய்திகளைச் சரிபார்த்து, மோசடி எச்சரிக்கை அறிகுறிகளைக் கற்றுக் கொண்டு, பெயரறியாத சமூகப் போக்குகளைப் பாருங்கள்.",
    locale: "ta_LK",
  },
} as const;

function getMetadataBase(): URL | undefined {
  const configured = process.env.SITE_URL?.trim();
  if (!configured) return undefined;
  try {
    const url = new URL(configured);
    return url.protocol === "https:" || url.protocol === "http:" ? new URL(url.origin) : undefined;
  } catch {
    return undefined;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored) ? stored : "en";
  const copy = localizedMetadata[locale];
  return {
    metadataBase: getMetadataBase(),
    title: copy.title,
    description: copy.description,
    openGraph: {
      type: "website",
      siteName: "ScamShield LK",
      title: copy.title,
      description: copy.description,
      locale: copy.locale,
      alternateLocale: Object.values(localizedMetadata)
        .filter((item) => item.locale !== copy.locale)
        .map((item) => item.locale),
    },
    twitter: {
      card: "summary",
      title: copy.title,
      description: copy.description,
    },
  };
}

// Shared document shell only. Public pages get the site header/footer from
// app/(public)/layout.tsx; moderator and reviewer tools use app/(internal)/layout.tsx.
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored) ? stored : "en";
  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <LocaleProvider initialLocale={locale} hasCookiePreference={isLocale(stored)}>
          <DocumentTitle />
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
