import { NotFoundContent } from "../components/layout/not-found-content";
import { SiteFooter } from "../components/layout/site-footer";
import { SiteHeader } from "../components/layout/site-header";
import { copyrightYear } from "../components/layout/copyright-year";
import { titleMetadata } from "../lib/i18n/page-metadata";

export function generateMetadata() {
  // Any unknown path resolves to the localized not-found title.
  return titleMetadata("/_not-found");
}

// Rendered inside the root layout only, so it adds the public header and footer itself.
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex-1"><NotFoundContent /></div>
      <SiteFooter year={copyrightYear()} />
    </div>
  );
}
