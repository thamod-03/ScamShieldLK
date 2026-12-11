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
import {
  analyzeMessage,
  analyzeUrl,
  getAnalysisCapabilities,
  type AnalysisResponse,
} from "../lib/api/analyses";
import { detectorCopy } from "../messages/detector";
import { useLocale } from "../components/localization/locale-provider";
import { TranslationNotice } from "../components/localization/translation-notice";
import type { MessageKey } from "../messages/en";

type CheckMode = "message" | "link" | "screenshot";
type AnalysisState = "idle" | "loading" | "success" | "error";

export default function HomePage() {
  const { locale, t } = useLocale();
  const copy = detectorCopy[locale];
  const [mode, setMode] = useState<CheckMode>("message");
  const [input, setInput] = useState("");
  const [analysisState, setAnalysisState] = useState<AnalysisState>("idle");
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [aiExplanationAvailable, setAiExplanationAvailable] = useState(false);
  const [aiConsentLocale, setAiConsentLocale] = useState<"en" | "si" | "ta" | null>(null);
  const [submittedWithAiConsent, setSubmittedWithAiConsent] = useState(false);

  useEffect(() => {
    void getAnalysisCapabilities().then((capabilities) => {
      setAiExplanationAvailable(capabilities.llm_explanations_available);
    });
  }, []);

  useEffect(() => {
    if (analysisState === "success" || analysisState === "error") {
      document.getElementById("analysis-feedback")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [analysisState]);

  function resetAnalysis() {
    setAnalysisState("idle");
    setAnalysis(null);
    setAnalysisError(null);
    setSubmittedWithAiConsent(false);
  }

  async function analyze() {
    if (mode === "screenshot" || !input.trim() || analysisState === "loading") return;
    const includeAiExplanation = aiExplanationAvailable && aiConsentLocale === locale;
    setAnalysisState("loading");
    setAnalysis(null);
    setSubmittedWithAiConsent(includeAiExplanation);
    setAiConsentLocale(null);
    try {
      const result = mode === "message"
        ? await analyzeMessage(input, locale, includeAiExplanation)
        : await analyzeUrl(input, locale, includeAiExplanation);
      setAnalysis(result);
      setAnalysisState("success");
    } catch (error) {
      setAnalysisError(mode === "link" && error instanceof Error && error.message === "invalid_url"
        ? copy.invalidUrl
        : copy.unavailable);
      setAnalysisState("error");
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
            <p className="local-demo-note" role="note">{mode === "link" ? copy.urlPrivacyNotice : copy.privacyNotice}</p>
            {aiExplanationAvailable && (
              <div className="ai-consent">
                <p>{copy.aiDisclosure}</p>
                <label>
                  <input
                    type="checkbox"
                    checked={aiConsentLocale === locale}
                    disabled={analysisState === "loading"}
                    onChange={(event) => setAiConsentLocale(event.target.checked ? locale : null)}
                  />
                  <span>{copy.aiConsentLabel}</span>
                </label>
              </div>
            )}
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
                  disabled={analysisState === "loading"}
                  onClick={() => { setMode(option); setInput(""); setAiConsentLocale(null); resetAnalysis(); }}
                >
                  {t(option)}
                </button>
              ))}
            </div>
            <div id="checker-input" role="tabpanel" aria-labelledby={"tab-" + mode}>
              {mode === "screenshot" ? (
                <p className="screenshot-note">{t("screenshotUnavailable")}</p>
              ) : mode === "link" ? (
                <textarea
                  className="textarea"
                  aria-label={t("link")}
                  value={input}
                  disabled={analysisState === "loading"}
                  maxLength={2048}
                  onChange={(event) => { setInput(event.target.value); setAiConsentLocale(null); resetAnalysis(); }}
                  placeholder={t("linkPlaceholder")}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              ) : (
                <textarea
                  className="textarea"
                  aria-label={t("message")}
                  value={input}
                  disabled={analysisState === "loading"}
                  maxLength={5000}
                  onChange={(event) => { setInput(event.target.value); setAiConsentLocale(null); resetAnalysis(); }}
                  placeholder={t("messagePlaceholder")}
                />
              )}
            </div>
            <button
              type="button"
              className="sample"
              disabled={analysisState === "loading"}
              onClick={() => { setMode("message"); setInput(t("exampleMessage")); setAiConsentLocale(null); resetAnalysis(); }}
            >
              {t("sample")}
            </button>
            <div className="checker-bottom">
              <span className="privacy"><LockKeyhole size={15} aria-hidden="true" />{t("neverShare")}</span>
              <button
                className="button"
                type="button"
                onClick={analyze}
                disabled={!input.trim() || mode === "screenshot" || analysisState === "loading"}
                aria-busy={analysisState === "loading"}
              >
                <SearchCheck size={17} aria-hidden="true" />
                {analysisState === "loading" ? copy.loading : t("analyze")}
              </button>
            </div>

            <div id="analysis-feedback">
              {analysisState === "error" && <p className="analysis-error" role="alert">{analysisError ?? copy.unavailable}</p>}
              {analysisState === "loading" && <p className="analysis-loading" role="status" aria-live="polite">{copy.loading}</p>}
              {analysis && (
                <div className={"result result-" + analysis.risk} role="status" aria-live="polite">
                  <h2>{copy.risk[analysis.risk]}</h2>
                  <p>{copy.advisoryDisclaimer}</p>
                  {analysis.explanation && (
                    <section className="ai-explanation" aria-label={copy.aiExplanationTitle}>
                      <h3>{copy.aiExplanationTitle}</h3>
                      <p>{analysis.explanation.summary}</p>
                      <ul>{analysis.explanation.signal_explanations.map((item) => (
                        <li key={item.code}>{item.explanation}</li>
                      ))}</ul>
                    </section>
                  )}
                  {analysis.signals.length > 0 && (
                    <>
                      <h3>{copy.signalsTitle}</h3>
                      <ul>{analysis.signals.map(({ code }) => <li key={code}>{copy.signals[code]}</li>)}</ul>
                    </>
                  )}
                  <h3>{copy.nextStepsTitle}</h3>
                  <ul>{analysis.safe_next_steps.map((step) => <li key={step}>{copy.nextSteps[step]}</li>)}</ul>
                  <h3>{copy.limitationsTitle}</h3>
                  <ul>{analysis.limitations.map((limitation) => <li key={limitation}>{copy.limitations[limitation]}</li>)}</ul>
                  <p className="result-retention">
                    {submittedWithAiConsent ? copy.resultWithAi : copy.resultNotStored}
                  </p>
                </div>
              )}
            </div>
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
