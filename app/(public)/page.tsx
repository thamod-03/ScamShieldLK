"use client";

import Link from "next/link";
import { ArrowUpRight, GraduationCap, MessageCircle, Radar, SearchCheck, Sparkles } from "lucide-react";
import { DetectorTool } from "../../components/detector-tool";
import { useLocale } from "../../components/localization/locale-provider";
import type { MessageKey } from "../../messages/en";

export default function HomePage() {
  const { t } = useLocale();

  return (
    <main id="main-content" tabIndex={-1}>
      <DetectorTool embedded />
      <section className="section">
        <div className="shell">
          <div className="section-title">
            <div><h2>{t("featuresTitle")}</h2><p className="section-intro">{t("featuresIntro")}</p></div>
          </div>
          <div className="feature-grid">
            <Feature icon={<SearchCheck size={21} />} title="detectorTitle" copy="detectorCopy" href="/detector" action="detectorAction" />
            <Feature icon={<MessageCircle size={21} />} title="assistantTitle" copy="assistantCopy" href="/assistant" action="assistantAction" />
            <Feature icon={<GraduationCap size={21} />} title="academyTitle" copy="academyCopy" href="/academy" action="academyAction" />
            <Feature icon={<Radar size={21} />} title="radarTitle" copy="radarCopy" href="/radar" action="radarAction" />
          </div>
        </div>
      </section>

      <section className="section lower-section">
        <div className="shell lower-grid">
          <div className="panel" id="radar">
            <div className="section-title">
              <div><h2>{t("recentAlerts")}</h2><p className="section-intro">{t("radarPageIntro")}</p></div>
              <Link className="feature-link" href="/radar">{t("radarAction")} <ArrowUpRight size={13} aria-hidden="true" /></Link>
            </div>
            <p className="radar-home-note">{t("radarPageIntro")}</p>
          </div>
          <div className="panel tip">
            <div className="tip-mark"><Sparkles size={15} aria-hidden="true" /> {t("quickTip")}</div>
            <h2>{t("tipTitle")}</h2>
            <p className="section-intro">{t("tipCopy")}</p>
            <Link className="feature-link more-tips" href="/academy">{t("moreTips")} <ArrowUpRight size={13} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function Feature({ icon, title, copy, href, action }: {
  icon: React.ReactNode;
  title: MessageKey;
  copy: MessageKey;
  href: string;
  action: MessageKey;
}) {
  const { t } = useLocale();
  return (
    <article className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{t(title)}</h3>
      <p>{t(copy)}</p>
      <Link className="feature-link" href={href}>{t(action)} <ArrowUpRight size={13} aria-hidden="true" /></Link>
    </article>
  );
}
