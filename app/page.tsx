"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  GraduationCap,
  LockKeyhole,
  MessageCircle,
  Radar,
  SearchCheck,
  Sparkles,
} from "lucide-react";
import { useLocale } from "../components/localization/locale-provider";
import { TranslationNotice } from "../components/localization/translation-notice";
import type { MessageKey } from "../messages/en";

type CheckMode = "message" | "link" | "screenshot";

export default function HomePage() {
  const { t } = useLocale();
  const [mode, setMode] = useState<CheckMode>("message");
  const [input, setInput] = useState("");
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (checked) document.getElementById("analysis-result")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [checked]);

  function analyze() {
    if (input.trim()) {
      setChecked(true);
    }
  }

  return (
    <main id="main-content">
      <section className="hero" id="top">
        <div className="shell">
          <TranslationNotice />
          <div className="eyebrow">{t("homeEyebrow")}</div>
          <h1>{t("homeTitle")}</h1>
          <p>{t("homeIntro")}</p>
          <div className="checker" id="checker">
            <p className="local-demo-note" role="note">{t("localDemoNotice")}</p>
            <div className="tab-list" role="tablist" aria-label={t("checkerTabs")}>
              {(["message", "link", "screenshot"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  className="tab"
                  role="tab"
                  aria-selected={mode === option}
                  aria-controls="checker-input"
                  id={"tab-" + option}
                  onClick={() => { setMode(option); setChecked(false); setInput(""); }}
                >
                  {t(option)}
                </button>
              ))}
            </div>
            <div id="checker-input" role="tabpanel" aria-labelledby={"tab-" + mode}>
            {mode === "screenshot" ? (
              <p className="screenshot-note">{t("screenshotUnavailable")}</p>
            ) : (
              <textarea
                className="textarea"
                aria-label={t(mode)}
                value={input}
                onChange={(event) => { setInput(event.target.value); setChecked(false); }}
                placeholder={t(mode === "link" ? "linkPlaceholder" : "messagePlaceholder")}
              />
            )}
            <button
              type="button"
              className="sample"
              onClick={() => { setMode("message"); setInput(t("exampleMessage")); setChecked(false); }}
            >
              {t("sample")}
            </button>
            <div className="checker-bottom">
              <span className="privacy"><LockKeyhole size={15} aria-hidden="true" />{t("neverShare")}</span>
              <button className="button" type="button" onClick={analyze} disabled={!input.trim() || mode === "screenshot"}>
                <SearchCheck size={17} aria-hidden="true" />{t("analyze")}
              </button>
            </div>
            {checked && (
              <div className="result" id="analysis-result" role="status" aria-live="polite">
                <h2>{t("demoResultTitle")}</h2>
                <p>{t("demoResultIntro")}</p>
                <ul>
                  <li>{t("nextStepFee")}</li>
                  <li>{t("nextStepCodes")}</li>
                  <li>{t("nextStepVerify")}</li>
                </ul>
                <div className="result-actions">
                  <Link className="button button-soft" href="/assistant">{t("askAssistantAction")}</Link>
                  <Link className="button button-outline" href="/academy">{t("learnScamAction")}</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-title">
            <div><h2>{t("featuresTitle")}</h2><p className="section-intro">{t("featuresIntro")}</p></div>
          </div>
          <div className="feature-grid">
            <Feature icon={<SearchCheck size={21} />} title="detectorTitle" copy="detectorCopy" href="#checker" action="detectorAction" />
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
              <div><h2>{t("recentAlerts")}</h2><p className="section-intro">{t("recentAlertsIntro")}</p></div>
              <Link className="feature-link" href="/radar">{t("radarAction")} <ArrowUpRight size={13} aria-hidden="true" /></Link>
            </div>
            <Alert title="alertJob" t={t} />
            <Alert title="alertWallet" t={t} />
            <Alert title="alertParcel" t={t} />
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

function Alert({ title, t }: { title: MessageKey; t: (key: MessageKey) => string }) {
  return (
    <article className="alert-row">
      <div>
        <span className="badge">{t("examplePattern")}</span>
        <h3>{t(title)}</h3>
        <p>{t("alertMeta")}</p>
      </div>
      <span className="count">{t("exampleOnly")}</span>
    </article>
  );
}
