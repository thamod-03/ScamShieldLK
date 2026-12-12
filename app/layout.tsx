import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import "./globals.css";
import { fontVariables } from "./fonts";
import { LocaleProvider } from "../components/localization/locale-provider";
import { isLocale, LOCALE_COOKIE } from "../lib/i18n/locale-preference";

export const metadata: Metadata = {
  title: "ScamShield LK — Stay one step ahead of scams",
  description: "Understand suspicious messages and learn safer digital habits in Sri Lanka.",
};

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
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
