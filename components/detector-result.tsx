"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { clearAnalysisResult, getAnalysisResult, type EphemeralAnalysisResult } from "../lib/analysis-result-session";
import { detectorCopy } from "../messages/detector";
import { useLocale } from "./localization/locale-provider";
import { TranslationNotice } from "./localization/translation-notice";

const resultCopy = {
  en: {
    eyebrow: "Private advisory result", title: "Your check", loading: "Opening this result…",
    missingTitle: "This result is no longer available", missing: "Results are kept only in temporary browser memory for up to 15 minutes. The submitted message or screenshot is not saved. Run the check again to see a new result.",
    checkAnother: "Check something else", home: "Back to home", usedAi: "Your submitted text or URL was not sent to Groq. The optional explanation used only the risk category, signal codes, and language.",
    noAi: "Your submitted content was processed for this result and is not stored.",
  },
  si: {
    eyebrow: "පුද්ගලික උපදෙස්මය ප්‍රතිඵලය", title: "ඔබගේ පරීක්ෂාව", loading: "මෙම ප්‍රතිඵලය විවෘත කරමින්…",
    missingTitle: "මෙම ප්‍රතිඵලය තවදුරටත් ලබාගත නොහැක", missing: "ප්‍රතිඵල උපරිම මිනිත්තු 15ක් තාවකාලික බ්‍රවුසර මතකයේ පමණක් තබා ගනී. ඔබ යැවූ පණිවිඩය හෝ තිර රුව සුරැකෙන්නේ නැත. නැවත පරීක්ෂා කර නව ප්‍රතිඵලයක් ලබාගන්න.",
    checkAnother: "වෙනත් දෙයක් පරීක්ෂා කරන්න", home: "මුල් පිටුවට", usedAi: "ඔබ යැවූ පෙළ හෝ සබැඳිය Groq වෙත යැව්වේ නැත. විකල්ප පැහැදිලි කිරීම සඳහා අවදානම් කාණ්ඩය, සංඥා කේත සහ භාෂාව පමණක් භාවිතා විය.",
    noAi: "ඔබ යැවූ අන්තර්ගතය මෙම ප්‍රතිඵලය සඳහා සැකසූ අතර සුරැකෙන්නේ නැත.",
  },
  ta: {
    eyebrow: "தனிப்பட்ட ஆலோசனை முடிவு", title: "உங்கள் சரிபார்ப்பு", loading: "இந்த முடிவு திறக்கப்படுகிறது…",
    missingTitle: "இந்த முடிவு இனி கிடைக்காது", missing: "முடிவுகள் அதிகபட்சம் 15 நிமிடங்கள் தற்காலிக உலாவி நினைவகத்தில் மட்டுமே வைக்கப்படும். நீங்கள் சமர்ப்பித்த செய்தியோ திரைப்பிடிப்போ சேமிக்கப்படாது. புதிய முடிவைப் பெற மீண்டும் சரிபார்க்கவும்.",
    checkAnother: "வேறொன்றைச் சரிபார்க்கவும்", home: "முகப்புக்குத் திரும்பு", usedAi: "நீங்கள் சமர்ப்பித்த உரையோ URL-ஓ Groq-க்கு அனுப்பப்படவில்லை. விருப்ப விளக்கத்திற்கு ஆபத்து வகை, அறிகுறிக் குறியீடுகள் மற்றும் மொழி மட்டும் பயன்படுத்தப்பட்டன.",
    noAi: "நீங்கள் சமர்ப்பித்த உள்ளடக்கம் இந்த முடிவுக்காகச் செயலாக்கப்பட்டது; சேமிக்கப்படவில்லை.",
  },
} as const;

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
    setResult(null);
  }

  return (
    <main id="main-content" tabIndex={-1} className="detector-page">
      <div className="shell detector-result-shell">
        <TranslationNotice />
        {!ready ? <p role="status">{text.loading}</p> : !result ? (
          <section className="detector-result-missing" aria-labelledby="detector-result-title">
            <span className="eyebrow">ScamShield LK</span>
            <h1 id="detector-result-title">{text.missingTitle}</h1>
            <p>{text.missing}</p>
            <Link className="button" href="/detector">{text.checkAnother}</Link>
          </section>
        ) : (
          <>
            <Link className="detector-result-back" href="/detector" onClick={forgetResult}><ArrowLeft size={16} aria-hidden="true" /> {text.checkAnother}</Link>
            <header className="detector-result-heading">
              <span className="eyebrow">{text.eyebrow}</span>
              <h1>{text.title}</h1>
              <p className="detector-intro">{copy.advisoryDisclaimer}</p>
            </header>
            <section className={"result result-" + result.analysis.risk} aria-live="polite">
              {result.ocrStatus && <p className={result.ocrStatus === "completed" ? "analysis-loading" : "analysis-error"}>
                {copy[result.ocrStatus === "completed" ? "ocrCompleted" : result.ocrStatus === "unreadable" ? "ocrUnreadable" : result.ocrStatus === "unsupported_language" ? "ocrUnsupported" : "ocrUnavailable"]}
              </p>}
              <h2>{copy.risk[result.analysis.risk]}</h2>
              <p>{copy.advisoryDisclaimer}</p>
              {result.analysis.explanation && <section className="ai-explanation" aria-label={copy.aiExplanationTitle}>
                <h3>{copy.aiExplanationTitle}</h3><p>{result.analysis.explanation.summary}</p>
                <ul>{result.analysis.explanation.signal_explanations.map((item) => <li key={item.code}>{item.explanation}</li>)}</ul>
              </section>}
              {result.analysis.signals.length > 0 && <><h3>{copy.signalsTitle}</h3><ul>{result.analysis.signals.map(({ code }) => <li key={code}>{copy.signals[code]}</li>)}</ul></>}
              <h3>{copy.nextStepsTitle}</h3><ul>{result.analysis.safe_next_steps.map((step) => <li key={step}>{copy.nextSteps[step]}</li>)}</ul>
              <h3>{copy.limitationsTitle}</h3><ul>{result.analysis.limitations.map((limitation) => <li key={limitation}>{copy.limitations[limitation]}</li>)}</ul>
              <p className="result-retention"><LockKeyhole size={14} aria-hidden="true" /> {result.usedAiExplanation ? text.usedAi : text.noAi}</p>
            </section>
            <div className="detector-result-actions">
              <Link className="button" href="/detector" onClick={forgetResult}>{text.checkAnother}</Link>
              <Link className="detector-result-home" href="/">{text.home}</Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
