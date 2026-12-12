import type { Metadata } from "next";
import { connection } from "next/server";
import "./globals.css";
import { fontVariables } from "./fonts";
import { LocaleProvider } from "../components/localization/locale-provider";
import { SiteFooter } from "../components/layout/site-footer";
import { SiteHeader } from "../components/layout/site-header";

export const metadata: Metadata = {
  title: "ScamShield LK — Stay one step ahead of scams",
  description: "Understand suspicious messages and learn safer digital habits in Sri Lanka.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <LocaleProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </LocaleProvider>
      </body>
    </html>
  );
}
