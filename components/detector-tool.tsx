"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, SearchCheck } from "lucide-react";
import { createAnalysisResult, clearAnalysisResult } from "../lib/analysis-result-session";
import {
  analyzeImage,
  analyzeMessage,
  analyzeUrl,
  getAnalysisCapabilities,
  type AnalysisResponse,
  type OcrStatus,
} from "../lib/api/analyses";
import { detectorCopy } from "../messages/detector";
import { useLocale } from "./localization/locale-provider";
import { TranslationNotice } from "./localization/translation-notice";

type CheckMode = "message" | "link" | "screenshot";
type AnalysisState = "idle" | "loading" | "error";
const pageCopy = {
  en: {
    eyebrow: "Private, advisory checks",
    title: "Check something suspicious",
    intro: "Paste a message, check a link’s structure, or select one screenshot. The result can help you decide what to verify next, but it cannot prove whether something is a scam.",
  },
  si: {
    eyebrow: "පුද්ගලික, උපදෙස්මය පරීක්ෂාව",
    title: "සැක සහිත දෙයක් පරීක්ෂා කරන්න",
    intro: "සැක සහිත පණිවිඩයක් අලවන්න, සබැඳියක ව්‍යුහය පරීක්ෂා කරන්න, නැතහොත් තිර රූපයක් තෝරන්න. ඊළඟට පරීක්ෂා කළ යුතු දේ තීරණය කිරීමට ප්‍රතිඵලය උපකාරී විය හැකි නමුත් වංචාවක් බව තහවුරු නොකරයි.",
  },
  ta: {
    eyebrow: "தனிப்பட்ட, ஆலோசனைக்கான சரிபார்ப்பு",
    title: "சந்தேகமான ஒன்றைச் சரிபார்க்கவும்",
    intro: "சந்தேகமான செய்தியை ஒட்டவும், இணைப்பின் அமைப்பைச் சரிபார்க்கவும் அல்லது ஒரு திரைப்பிடிப்பைத் தேர்ந்தெடுக்கவும். அடுத்து எதைச் சரிபார்க்க வேண்டும் என்பதை முடிவுசெய்ய இது உதவும்; ஆனால் மோசடி என்பதை உறுதிப்படுத்தாது.",
  },
} as const;

export function DetectorTool({ embedded = false }: { embedded?: boolean }) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const copy = detectorCopy[locale];
  const [mode, setMode] = useState<CheckMode>("message");
  const [input, setInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [analysisState, setAnalysisState] = useState<AnalysisState>("idle");
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [aiExplanationAvailable, setAiExplanationAvailable] = useState(false);
  const [aiConsentLocale, setAiConsentLocale] = useState<"en" | "si" | "ta" | null>(null);

  useEffect(() => {
    let active = true;
    void getAnalysisCapabilities().then((capabilities) => {
      if (active) setAiExplanationAvailable(capabilities.llm_explanations_available);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (analysisState === "error") {
      document.getElementById("analysis-feedback")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [analysisState]);

  function resetAnalysis() {
    setAnalysisState("idle");
    setAnalysisError(null);
  }

  async function analyze() {
    if ((mode === "screenshot" ? !imageFile : !input.trim()) || analysisState === "loading") return;
    if (mode === "screenshot" && imageFile && imageFile.size > 5 * 1024 * 1024) {
      setAnalysisError(copy.imageTooLarge);
      setAnalysisState("error");
      return;
    }
    const includeAiExplanation = mode !== "screenshot" && aiExplanationAvailable && aiConsentLocale === locale;
    setAnalysisState("loading");
    setAiConsentLocale(null);
    let resultId: string | null = null;
    try {
      let result: AnalysisResponse;
      let ocrStatus: OcrStatus | null = null;
      if (mode === "screenshot" && imageFile) {
        const imageResult = await analyzeImage(imageFile, locale);
        result = imageResult.analysis;
        ocrStatus = imageResult.ocr_status;
      } else {
        result = mode === "message"
          ? await analyzeMessage(input, locale, includeAiExplanation)
          : await analyzeUrl(input, locale, includeAiExplanation);
      }
      resultId = createAnalysisResult({ analysis: result, ocrStatus, usedAiExplanation: includeAiExplanation });
      router.push(`/detector/${resultId}`);
    } catch (error) {
      if (resultId) clearAnalysisResult(resultId);
      const code = error instanceof Error ? error.message : "analysis_unavailable";
      setAnalysisError(code === "invalid_url" ? copy.invalidUrl
        : code === "image_too_large" ? copy.imageTooLarge
        : code === "image_invalid" ? copy.imageInvalid
        : code === "image_rate_limited" ? copy.imageRateLimited
        : code === "image_busy" ? copy.imageBusy
        : copy.unavailable);
      setAnalysisState("error");
    }
  }

  return (
    <section className={embedded ? "hero" : "detector-page"} id={embedded ? "top" : undefined}>
      <div className="shell">
        <TranslationNotice />
        {embedded ? <>
          <div className="eyebrow">{t("homeEyebrow")}</div>
          <h1>{t("homeTitle")}</h1>
          <p>{t("homeIntro")}</p>
        </> : <>
          <div className="eyebrow">{pageCopy[locale].eyebrow}</div>
          <h1>{pageCopy[locale].title}</h1>
          <p className="detector-intro">{pageCopy[locale].intro}</p>
        </>}
        <div className="checker" id={embedded ? "checker" : undefined}>
          <p className="local-demo-note" role="note">{mode === "link" ? copy.urlPrivacyNotice : mode === "screenshot" ? copy.imagePrivacyNotice : copy.privacyNotice}</p>
          {aiExplanationAvailable && mode !== "screenshot" && (
            <div className="ai-consent">
              <p>{copy.aiDisclosure}</p>
              <label>
                <input type="checkbox" checked={aiConsentLocale === locale} disabled={analysisState === "loading"}
                  onChange={(event) => setAiConsentLocale(event.target.checked ? locale : null)} />
                <span>{copy.aiConsentLabel}</span>
              </label>
            </div>
          )}
          <div className="tab-list" role="tablist" aria-label={t("checkerTabs")}>
            {(["message", "link", "screenshot"] as const).map((option) => (
              <button key={option} type="button" className="tab" role="tab" aria-selected={mode === option}
                aria-controls="checker-input" id={"tab-" + option} disabled={analysisState === "loading"}
                onClick={() => { setMode(option); setInput(""); setImageFile(null); setAiConsentLocale(null); resetAnalysis(); }}>
                {t(option)}
              </button>
            ))}
          </div>
          <div id="checker-input" role="tabpanel" aria-labelledby={"tab-" + mode}>
            {mode === "screenshot" ? (
              <div className="screenshot-input">
                <label className="screenshot-upload" htmlFor="screenshot-file">{copy.imageSelect}</label>
                <input id="screenshot-file" className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp"
                  disabled={analysisState === "loading"}
                  onChange={(event) => { setImageFile(event.target.files?.[0] ?? null); event.currentTarget.value = ""; setAiConsentLocale(null); resetAnalysis(); }} />
                {imageFile && <p className="screenshot-selected" role="status">{copy.imageSelected}</p>}
                <p className="screenshot-note">{copy.imageUploadHint}</p>
              </div>
            ) : mode === "link" ? (
              <textarea className="textarea" aria-label={t("link")} value={input} disabled={analysisState === "loading"}
                maxLength={2048} onChange={(event) => { setInput(event.target.value); setAiConsentLocale(null); resetAnalysis(); }}
                placeholder={t("linkPlaceholder")} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
            ) : (
              <textarea className="textarea" aria-label={t("message")} value={input} disabled={analysisState === "loading"}
                maxLength={5000} onChange={(event) => { setInput(event.target.value); setAiConsentLocale(null); resetAnalysis(); }}
                placeholder={t("messagePlaceholder")} />
            )}
          </div>
          <button className="sample" type="button" disabled={analysisState === "loading"}
            onClick={() => { setMode("message"); setInput(t("exampleMessage")); setImageFile(null); setAiConsentLocale(null); resetAnalysis(); }}>
            {t("sample")}
          </button>
          <div className="checker-bottom">
            <span className="privacy"><LockKeyhole size={15} aria-hidden="true" />{t("neverShare")}</span>
            <button className="button" type="button" onClick={() => void analyze()}
              disabled={(mode === "screenshot" ? !imageFile : !input.trim()) || analysisState === "loading"}
              aria-busy={analysisState === "loading"}>
              <SearchCheck size={17} aria-hidden="true" />{analysisState === "loading" ? copy.loading : t("analyze")}
            </button>
          </div>
          <div id="analysis-feedback">
            {analysisState === "error" && <p className="analysis-error" role="alert">{analysisError ?? copy.unavailable}</p>}
            {analysisState === "loading" && <p className="analysis-loading" role="status" aria-live="polite">{copy.loading}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
