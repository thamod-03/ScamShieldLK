"use client";

import { SearchX } from "lucide-react";
import { useLocale } from "../localization/locale-provider";
import { EmptyState, LinkButton } from "../ui";

export function NotFoundContent() {
  const { t } = useLocale();
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl px-4 py-16 md:px-6">
      <EmptyState icon={<SearchX aria-hidden="true" size={22} />} title={t("notFoundTitle")} titleAs="h1" action={<LinkButton href="/">{t("backHome")}</LinkButton>}>
        {t("notFoundBody")}
      </EmptyState>
    </main>
  );
}
