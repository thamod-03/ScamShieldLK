"use client";

import { useLocale } from "../localization/locale-provider";

/**
 * Public footer. The Stitch design also links to Privacy Policy, Terms of Service,
 * Accessibility and Contact pages; those links stay hidden until reviewed content
 * exists (decision D10 in docs/UI_ALIGNMENT_WORKFLOW.md).
 */
export function SiteFooter({ year }: { year: string }) {
  const { t } = useLocale();
  return (
    <footer className="mt-auto bg-surface-container-low">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-body-md text-on-surface-variant md:px-6">
        <p className="m-0">© {year} ScamShield LK. {t("footerRights")}</p>
      </div>
    </footer>
  );
}
