"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, GraduationCap, Lightbulb, MessagesSquare, Radar, ScanSearch, ShieldCheck } from "lucide-react";
import { DetectorChecker } from "../../components/detector/detector-checker";
import { CommunityAlerts } from "../../components/home/community-alerts";
import { useLocale } from "../../components/localization/locale-provider";
import { TranslationNotice } from "../../components/localization/translation-notice";
import { Card, LinkButton, PageHeader } from "../../components/ui";
import { cn } from "../../lib/cn";
import type { MessageKey } from "../../messages/en";

type Feature = { icon: ReactNode; tint: string; title: MessageKey; copy: MessageKey; href: string; action: MessageKey };

const features: Feature[] = [
  { icon: <ScanSearch aria-hidden="true" size={22} />, tint: "bg-primary-fixed text-primary", title: "detectorTitle", copy: "detectorCopy", href: "/detector", action: "detectorAction" },
  { icon: <MessagesSquare aria-hidden="true" size={22} />, tint: "bg-secondary-container/60 text-on-secondary-fixed-variant", title: "assistantTitle", copy: "assistantCopy", href: "/assistant", action: "assistantAction" },
  { icon: <GraduationCap aria-hidden="true" size={22} />, tint: "bg-tertiary-fixed text-on-tertiary-fixed-variant", title: "academyTitle", copy: "academyCopy", href: "/academy", action: "academyAction" },
  { icon: <Radar aria-hidden="true" size={22} />, tint: "bg-primary-fixed text-primary", title: "radarTitle", copy: "radarCopy", href: "/radar", action: "radarAction" },
];

export default function HomePage() {
  const { t } = useLocale();

  return (
    <main id="main-content" tabIndex={-1} className="bg-background">
      <section className="bg-linear-to-b from-surface-container-low to-background">
        <div className="mx-auto max-w-4xl px-4 pt-10 pb-8 md:px-6 md:pt-16">
          <TranslationNotice />
          <PageHeader align="center" eyebrow={t("homeEyebrow")} eyebrowIcon={<ShieldCheck aria-hidden="true" size={14} />} title={t("homeTitle")} intro={t("homeIntro")} />
          <DetectorChecker variant="home" />
        </div>
      </section>

      <section aria-labelledby="home-features-title" className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <h2 id="home-features-title" className="sr-only">{t("featuresTitle")}</h2>
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <li key={feature.href}>
              <Card as="article" className="flex h-full flex-col">
                <span className={cn("mb-4 grid size-11 place-items-center rounded-lg", feature.tint)} aria-hidden="true">{feature.icon}</span>
                <h3 className="m-0 text-headline-sm text-on-surface">{t(feature.title)}</h3>
                <p className="mt-2 mb-4 flex-1 text-body-md text-on-surface-variant">{t(feature.copy)}</p>
                <Link href={feature.href} className="inline-flex min-h-touch items-center gap-1.5 self-start font-label text-label-lg text-primary-container hover:underline underline-offset-4">
                  {t(feature.action)}<ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-14 md:px-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start">
        <CommunityAlerts />
        <Card as="aside" aria-labelledby="home-tip-title" tone="info" padding="lg">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-container text-on-primary" aria-hidden="true"><Lightbulb aria-hidden="true" size={20} /></span>
            <p className="m-0 font-label text-label-md tracking-wide text-primary">{t("quickTip")}</p>
          </div>
          <h2 id="home-tip-title" className="m-0 text-title-lg text-on-surface">{t("tipTitle")}</h2>
          <p className="mt-3 mb-5 text-body-md text-on-surface-variant">{t("tipCopy")}</p>
          <LinkButton href="/academy" variant="outline" trailingIcon={<ArrowRight size={16} aria-hidden="true" />}>{t("moreTips")}</LinkButton>
        </Card>
      </section>
    </main>
  );
}
