"use client";

import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { AccountControl } from "../auth/account-control";
import { LanguageSwitcher } from "../localization/language-switcher";
import { useLocale } from "../localization/locale-provider";
import { Badge } from "../ui";
import { Brand } from "./brand";
import { SkipLink } from "./skip-link";

/**
 * Header for moderator and source-review tools. It deliberately has no public
 * navigation. Access control is enforced by the API on every request, not by this
 * layout: hiding navigation is never a security boundary.
 */
export function InternalHeader() {
  const { t } = useLocale();
  return (
    <header className="border-b border-outline-variant bg-surface-container-lowest">
      <SkipLink />
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 md:px-6">
        <Brand />
        <Badge tone="danger" size="sm" icon={<LockKeyhole aria-hidden="true" size={13} />}>{t("restrictedWorkspace")}</Badge>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <Link href="/" className="inline-flex min-h-touch items-center gap-1.5 font-label text-label-lg text-primary-container hover:underline underline-offset-4">
            <ArrowLeft size={16} aria-hidden="true" />{t("backToPublicSite")}
          </Link>
          <LanguageSwitcher />
          <AccountControl />
        </div>
      </div>
    </header>
  );
}
