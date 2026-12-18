"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  AlarmClock,
  BadgeDollarSign,
  Ban,
  Bot,
  CircleCheck,
  CircleHelp,
  EyeOff,
  Flag,
  GraduationCap,
  Info,
  Sparkles,
  KeyRound,
  Link2,
  LockKeyhole,
  MessageCircle,
  RotateCcw,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import { clearAnalysisResult, getAnalysisResult, type EphemeralAnalysisResult } from "../lib/analysis-result-session";
import type { AiSecondOpinion, AnalysisRisk, SignalCode } from "../lib/api/analyses";
import { academyCopy } from "../messages/academy";
import { detectorCopy } from "../messages/detector";
import { secondOpinionCopy } from "../messages/detector-second-opinion";
import { useLocale } from "./localization/locale-provider";
import { TranslationNotice } from "./localization/translation-notice";
import { cn } from "../lib/cn";
import { Accordion, BackLink, Badge, Callout, Card, EmptyState, LinkButton, StatusMessage } from "./ui";

const resultCopy = {
  en: {
    eyebrow: "Private advisory result", loading: "Opening this result…",
    missingTitle: "This result is no longer available", missing: "Results are kept only in temporary browser memory for up to 15 minutes. The submitted message or screenshot is not saved. Run the check again to see a new result.",
    checkAnother: "Check another message", actionsLabel: "What to do next", askAssistant: "Ask the assistant", learnAbout: "Learn about:", browseAcademy: "Browse Scam Academy",
    report: "Submit an anonymized report", retentionPill: "Content retention: not stored",
    signalsTitle: "Observed signals", patternCount: (n: number) => (n === 1 ? "1 pattern detected" : `${n} patterns detected`),
    noSignalsTitle: "No warning patterns matched these rules",
    noSignals: "This does not mean the message or link is safe. New scams can look different from the patterns ScamShield knows about.",
    nextStepsTitle: "Practical next steps", whyTitle: "Why this result?",
    whyIntro: "ScamShield LK checks for common patterns reported in Sri Lanka and gives advisory guidance. It is not a legal or definitive determination.",
    rulesVersion: "Rules version", noAi: "Your submitted content was processed for this result and is not stored.",
  },
  si: {
    eyebrow: "පුද්ගලික උපදෙස්මය ප්‍රතිඵලය", loading: "මෙම ප්‍රතිඵලය විවෘත කරමින්…",
    missingTitle: "මෙම ප්‍රතිඵලය තවදුරටත් ලබාගත නොහැක", missing: "ප්‍රතිඵල උපරිම මිනිත්තු 15ක් තාවකාලික බ්‍රවුසර මතකයේ පමණක් තබා ගනී. ඔබ යැවූ පණිවිඩය හෝ තිර රුව සුරැකෙන්නේ නැත. නැවත පරීක්ෂා කර නව ප්‍රතිඵලයක් ලබාගන්න.",
    checkAnother: "වෙනත් පණිවිඩයක් පරීක්ෂා කරන්න", actionsLabel: "ඊළඟට කළ යුතු දේ", askAssistant: "සහායකගෙන් අසන්න", learnAbout: "ඉගෙන ගන්න:", browseAcademy: "Scam Academy බලන්න",
    report: "නිර්නාමික වාර්තාවක් ඉදිරිපත් කරන්න", retentionPill: "අන්තර්ගතය රඳවා තබා ගැනීම: ගබඩා නොකෙරේ",
    signalsTitle: "නිරීක්ෂණය කළ සංඥා", patternCount: (n: number) => `රටා ${n}ක් හඳුනා ගැණිනි`,
    noSignalsTitle: "මෙම නීතිවලට ගැළපෙන අනතුරු ඇඟවීමේ රටා නොමැත",
    noSignals: "මෙයින් පණිවිඩය හෝ සබැඳිය ආරක්ෂිත බව අදහස් නොවේ. නව වංචා ScamShield දන්නා රටාවලට වඩා වෙනස් ලෙස පෙනිය හැකිය.",
    nextStepsTitle: "ප්‍රායෝගික ඊළඟ පියවර", whyTitle: "මෙම ප්‍රතිඵලය ඇයි?",
    whyIntro: "ScamShield LK ශ්‍රී ලංකාවේ වාර්තා වූ පොදු රටා පරීක්ෂා කර උපදෙස්මය මඟ පෙන්වීමක් ලබා දෙයි. එය නෛතික හෝ අවසාන තීරණයක් නොවේ.",
    rulesVersion: "නීති අනුවාදය", noAi: "ඔබ යැවූ අන්තර්ගතය මෙම ප්‍රතිඵලය සඳහා සැකසූ අතර සුරැකෙන්නේ නැත.",
  },
  ta: {
    eyebrow: "தனிப்பட்ட ஆலோசனை முடிவு", loading: "இந்த முடிவு திறக்கப்படுகிறது…",
    missingTitle: "இந்த முடிவு இனி கிடைக்காது", missing: "முடிவுகள் அதிகபட்சம் 15 நிமிடங்கள் தற்காலிக உலாவி நினைவகத்தில் மட்டுமே வைக்கப்படும். நீங்கள் சமர்ப்பித்த செய்தியோ திரைப்பிடிப்போ சேமிக்கப்படாது. புதிய முடிவைப் பெற மீண்டும் சரிபார்க்கவும்.",
    checkAnother: "வேறொரு செய்தியைச் சரிபார்க்கவும்", actionsLabel: "அடுத்து என்ன செய்வது", askAssistant: "உதவியாளரிடம் கேளுங்கள்", learnAbout: "கற்றுக்கொள்ளுங்கள்:", browseAcademy: "Scam Academy-ஐப் பார்க்கவும்",
    report: "அநாமதேய அறிக்கையைச் சமர்ப்பிக்கவும்", retentionPill: "உள்ளடக்கத் தக்கவைப்பு: சேமிக்கப்படவில்லை",
    signalsTitle: "கவனிக்கப்பட்ட அறிகுறிகள்", patternCount: (n: number) => `${n} வடிவங்கள் கண்டறியப்பட்டன`,
    noSignalsTitle: "இந்த விதிகளுடன் பொருந்தும் எச்சரிக்கை வடிவங்கள் இல்லை",
    noSignals: "இது செய்தி அல்லது இணைப்பு பாதுகாப்பானது என்று பொருள்படாது. புதிய மோசடிகள் ScamShield அறிந்த வடிவங்களிலிருந்து வேறுபட்டுத் தோன்றலாம்.",
    nextStepsTitle: "நடைமுறை அடுத்த படிகள்", whyTitle: "இந்த முடிவு ஏன்?",
    whyIntro: "ScamShield LK இலங்கையில் புகாரளிக்கப்பட்ட பொதுவான வடிவங்களைச் சரிபார்த்து ஆலோசனை வழிகாட்டலை வழங்குகிறது. இது சட்டரீதியான அல்லது இறுதியான தீர்மானம் அல்ல.",
    rulesVersion: "விதிகளின் பதிப்பு", noAi: "நீங்கள் சமர்ப்பித்த உள்ளடக்கம் இந்த முடிவுக்காகச் செயலாக்கப்பட்டது; சேமிக்கப்படவில்லை.",
  },
} as const;

// Colour is never the only cue: every risk level also has its own icon and text.
// Tile pairs reuse the Badge tones, which pass AA for the icon (see UI-01 token contrast).
const riskStyle: Record<AnalysisRisk, { tile: string; icon: ReactNode }> = {
  high_risk: { tile: "bg-error-container text-on-error-container", icon: <ShieldAlert aria-hidden="true" size={22} /> },
  suspicious: { tile: "bg-secondary-container text-on-secondary-container", icon: <TriangleAlert aria-hidden="true" size={22} /> },
  low_risk: { tile: "bg-surface-container-high text-on-surface", icon: <Info aria-hidden="true" size={22} /> },
  inconclusive: { tile: "bg-surface-container-high text-on-surface", icon: <CircleHelp aria-hidden="true" size={22} /> },
};

const signalIcons: Record<SignalCode, ReactNode> = {
  credential_request: <KeyRound aria-hidden="true" size={20} />,
  advance_payment_request: <BadgeDollarSign aria-hidden="true" size={20} />,
  guaranteed_income: <TrendingUp aria-hidden="true" size={20} />,
  urgency_pressure: <AlarmClock aria-hidden="true" size={20} />,
  shortened_url: <Link2 aria-hidden="true" size={20} />,
  plain_http_url: <LockKeyhole aria-hidden="true" size={20} />,
  punycode_host: <Link2 aria-hidden="true" size={20} />,
  ip_literal_host: <Link2 aria-hidden="true" size={20} />,
  url_embedded_credentials: <KeyRound aria-hidden="true" size={20} />,
  secrecy_request: <EyeOff aria-hidden="true" size={20} />,
  private_channel_request: <MessageCircle aria-hidden="true" size={20} />,
  account_threat: <Ban aria-hidden="true" size={20} />,
  new_number_money_request: <Smartphone aria-hidden="true" size={20} />,
};

// Most specific lesson first: a fee plus high pay is a fake job, not an investment scheme.
const LESSON_PRIORITY: Array<[SignalCode, string]> = [
  ["advance_payment_request", "fake-job"],
  ["guaranteed_income", "investment-promise"],
  ["url_embedded_credentials", "phishing-link"],
  ["punycode_host", "phishing-link"],
  ["ip_literal_host", "phishing-link"],
  ["shortened_url", "phishing-link"],
  ["plain_http_url", "phishing-link"],
  ["account_threat", "bank-impersonation"],
  ["credential_request", "bank-impersonation"],
  ["urgency_pressure", "bank-impersonation"],
];

function lessonFor(signals: SignalCode[]): string | null {
  return LESSON_PRIORITY.find(([code]) => signals.includes(code))?.[1] ?? null;
}

function SecondOpinionSection({ opinion }: { opinion: AiSecondOpinion | null }) {
  const { locale } = useLocale();
  const copy = secondOpinionCopy[locale];
  return (
    <section aria-labelledby="result-second-opinion-heading" className="mt-6">
      <Card tone="muted">
        <div className="flex flex-wrap items-center gap-3">
          <Sparkles size={20} aria-hidden="true" className="shrink-0 text-primary" />
          <h3 id="result-second-opinion-heading" className="m-0 text-title-lg text-on-surface">{copy.title}</h3>
          <Badge tone="neutral" size="sm">{copy.experimental}</Badge>
        </div>
        {opinion ? (
          <>
            <p className="mt-3 mb-0 text-body-lg font-medium text-on-surface">{copy.assessment[opinion.assessment]}</p>
            <p className="mt-2 mb-0 text-body-md text-on-surface">{opinion.summary}</p>
            {opinion.indicators.length > 0 && (
              <>
                <h4 className="mt-4 mb-0 font-label text-label-md text-on-surface">{copy.indicatorsTitle}</h4>
                <ul className="mt-2 mb-0 grid gap-1 pl-5 text-body-md text-on-surface">
                  {opinion.indicators.map((code) => <li key={code}>{copy.indicators[code]}</li>)}
                </ul>
              </>
            )}
            {opinion.assessment !== "no_clear_signs" && (
              <p className="mt-4 mb-0 text-body-md font-medium text-on-surface">{copy.caution}</p>
            )}
            <p className="mt-4 mb-0 text-body-md text-on-surface-variant">{copy.note}</p>
          </>
        ) : (
          <p className="mt-3 mb-0 text-body-md text-on-surface-variant">{copy.unavailable}</p>
        )}
      </Card>
    </section>
  );
}

export function DetectorResult({ analysisId }: { analysisId: string }) {
  const { locale } = useLocale();
  const copy = detectorCopy[locale];
  const text = resultCopy[locale];
  const [result, setResult] = useState<EphemeralAnalysisResult | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(analysisId);
      if (active) {
        setResult(isUuid ? getAnalysisResult(analysisId) : null);
        setReady(true);
      }
    });
    return () => { active = false; };
  }, [analysisId]);

  function forgetResult() {
    clearAnalysisResult(analysisId);
  }

  let body: ReactNode;
  if (!ready) {
    body = <StatusMessage state="loading">{text.loading}</StatusMessage>;
  } else if (!result) {
    body = (
      <EmptyState
        titleAs="h1"
        icon={<SearchCheck aria-hidden="true" size={24} />}
        title={text.missingTitle}
        action={<LinkButton href="/detector" icon={<RotateCcw size={18} aria-hidden="true" />}>{text.checkAnother}</LinkButton>}
      >
        <p className="m-0">{text.missing}</p>
      </EmptyState>
    );
  } else {
    const { analysis, ocrStatus, usedAiExplanation, usedSecondOpinion } = result;
    const style = riskStyle[analysis.risk];
    const signalCodes = analysis.signals.map((signal) => signal.code);
    const lessonId = lessonFor(signalCodes);
    const lesson = lessonId ? academyCopy[locale].lessons.find((item) => item.id === lessonId) : undefined;
    const retentionDetail = analysis.second_opinion ? secondOpinionCopy[locale].retention
      : usedAiExplanation ? copy.resultWithAi : ocrStatus ? copy.imageResultNotStored : text.noAi;
    const showSecondOpinion = Boolean(usedSecondOpinion) && signalCodes.length === 0;
    const ocrMessage = ocrStatus === "completed" ? copy.ocrCompleted
      : ocrStatus === "unreadable" ? copy.ocrUnreadable
      : ocrStatus === "unsupported_language" ? copy.ocrUnsupported
      : ocrStatus === "unavailable" ? copy.ocrUnavailable
      : null;

    body = (
      <>
        <BackLink href="/detector" onClick={forgetResult}>{text.checkAnother}</BackLink>

        <Card as="header" padding="lg" className="shadow-sm">
          <p className="m-0 mb-3 font-label text-label-md text-on-surface-variant">{text.eyebrow}</p>
          <h1 className="m-0 flex items-start gap-3 text-headline-lg text-on-surface">
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", style.tile)} aria-hidden="true">{style.icon}</span>
            <span className="min-w-0 pt-1">{copy.risk[analysis.risk]}</span>
          </h1>
          <p className="mt-2 mb-0 text-body-lg text-on-surface-variant">{copy.advisoryDisclaimer}</p>
          <div className="mt-5 flex flex-wrap items-start gap-3 border-t border-outline-variant pt-4">
            <Badge tone="success" size="sm" icon={<ShieldCheck aria-hidden="true" size={14} />}>{text.retentionPill}</Badge>
            <p className="m-0 min-w-0 flex-1 basis-64 text-body-md text-on-surface-variant">{retentionDetail}</p>
          </div>
        </Card>

        {ocrMessage && <Callout tone="info" className="mt-5">{ocrMessage}</Callout>}

        <section aria-labelledby="result-signals-heading" className="mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="result-signals-heading" className="m-0 text-headline-sm text-on-surface">{text.signalsTitle}</h2>
            {signalCodes.length > 0 && <Badge tone="neutral" size="sm">{text.patternCount(signalCodes.length)}</Badge>}
          </div>
          {signalCodes.length === 0 ? (
            <>
              <EmptyState icon={<CircleHelp aria-hidden="true" size={24} />} title={text.noSignalsTitle}><p className="m-0">{text.noSignals}</p></EmptyState>
              {showSecondOpinion && <SecondOpinionSection opinion={analysis.second_opinion ?? null} />}
            </>
          ) : (
            <ul className="m-0 grid list-none gap-4 p-0">
              {signalCodes.map((code) => (
                <li key={code}>
                  <Card className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-container text-primary-container" aria-hidden="true">{signalIcons[code]}</span>
                    <div className="min-w-0">
                      <h3 className="m-0 text-title-lg text-on-surface">{copy.signalTitles[code]}</h3>
                      <dl className="m-0 mt-3 grid gap-3 md:grid-cols-2">
                        <div>
                          <dt className="font-label text-label-md text-on-surface">{copy.signalWhatSaid}</dt>
                          <dd className="m-0 mt-1 text-body-md text-on-surface-variant">{copy.signals[code]}</dd>
                        </div>
                        <div>
                          <dt className="font-label text-label-md text-on-surface">{copy.signalWhyRisky}</dt>
                          <dd className="m-0 mt-1 text-body-md text-on-surface-variant">{copy.signalWhy[code]}</dd>
                        </div>
                      </dl>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="result-steps-heading" className="mt-10">
          <h2 id="result-steps-heading" className="m-0 mb-4 text-headline-sm text-on-surface">{text.nextStepsTitle}</h2>
          <Card tone="success">
            <ul className="m-0 grid list-none gap-3 p-0">
              {analysis.safe_next_steps.map((step) => (
                <li key={step} className="flex items-start gap-3 text-body-lg text-on-surface">
                  <CircleCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />{copy.nextSteps[step]}
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <Accordion summary={text.whyTitle} icon={<Info aria-hidden="true" size={18} />} className="mt-8">
          <p className="m-0">{text.whyIntro}</p>
          {analysis.explanation && (
            <section aria-labelledby="result-ai-heading" className="mt-4">
              <h3 id="result-ai-heading" className="m-0 text-title-lg text-on-surface">{copy.aiExplanationTitle}</h3>
              <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{copy.aiExplanationNote}</p>
              <p className="mt-1 mb-0">{analysis.explanation.summary}</p>
              {analysis.explanation.signal_explanations.length > 0 && (
                <ul className="mt-2 mb-0 grid gap-1 pl-5">
                  {analysis.explanation.signal_explanations.map((item) => <li key={item.code}>{item.explanation}</li>)}
                </ul>
              )}
            </section>
          )}
          <h3 className="mt-4 mb-0 text-title-lg text-on-surface">{copy.limitationsTitle}</h3>
          <ul className="mt-2 mb-0 grid gap-1 pl-5">
            {analysis.limitations.map((limitation) => <li key={limitation}>{copy.limitations[limitation]}</li>)}
          </ul>
          <p className="mt-4 mb-0 font-label text-label-md">{text.rulesVersion}: <span className="font-mono">{analysis.rules_version}</span></p>
        </Accordion>

        <nav aria-label={text.actionsLabel} className="mt-8 flex flex-wrap gap-3">
          <LinkButton href="/detector" onClick={forgetResult} icon={<RotateCcw size={18} aria-hidden="true" />}>{text.checkAnother}</LinkButton>
          <LinkButton href="/assistant" variant="outline" icon={<Bot size={18} aria-hidden="true" />}>{text.askAssistant}</LinkButton>
          <LinkButton href={lesson ? `/academy/${lesson.id}` : "/academy"} variant="outline" icon={<GraduationCap size={18} aria-hidden="true" />}>
            {lesson ? `${text.learnAbout} ${lesson.category}` : text.browseAcademy}
          </LinkButton>
          <LinkButton href="/radar/report" variant="text" icon={<Flag size={18} aria-hidden="true" />}>{text.report}</LinkButton>
        </nav>
      </>
    );
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto w-full max-w-4xl px-4 py-10 md:px-6 md:py-14">
        <TranslationNotice />
        {body}
      </div>
    </main>
  );
}
