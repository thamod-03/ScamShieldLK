import type { Metadata } from "next";
import "./globals.css";
import { LocaleProvider } from "../components/localization/locale-provider";
import { SiteFooter } from "../components/layout/site-footer";
import { SiteHeader } from "../components/layout/site-header";

export const metadata: Metadata = {
  title: "ScamShield LK — Stay one step ahead of scams",
  description: "Understand suspicious messages and learn safer digital habits in Sri Lanka.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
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
