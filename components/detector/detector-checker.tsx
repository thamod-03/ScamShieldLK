"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, Lightbulb, Link2, LockKeyhole, MessageSquareText, SearchCheck } from "lucide-react";
import { clearAnalysisResult, createAnalysisResult } from "../../lib/analysis-result-session";
import {
  analyzeImage,
  analyzeMessage,
  analyzeUrl,
  getAnalysisCapabilities,
  type AnalysisResponse,
  type OcrStatus,
} from "../../lib/api/analyses";
import { cn } from "../../lib/cn";
import { detectorCopy } from "../../messages/detector";
import { useLocale } from "../localization/locale-provider";
import { Button, Card, Checkbox, FileDrop, Input, StatusMessage, TabPanel, Tabs, Textarea } from "../ui";

export type CheckMode = "message" | "link" | "screenshot";
type AnalysisState = "idle" | "loading" | "error";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MODES: CheckMode[] = ["message", "link", "screenshot"];
const TAB_ID = "checker";

/**
 * Message / link / screenshot checker shared by the home page and /detector.
 * Submitted content is sent only when the user presses Analyze; the result is kept in
 * short-lived browser memory and opened at /detector/[analysisId].
 */
export function DetectorChecker({ variant = "home", className }: { variant?: "home" | "page"; className?: string }) {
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
  const loading = analysisState === "loading";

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

  // Any edit invalidates a previous error and a consent given for the previous input.
  function resetForEdit() {
    setAiConsentLocale(null);
    setAnalysisState("idle");
    setAnalysisError(null);
  }

  function switchMode(next: CheckMode) {
    setMode(next);
    setInput("");
    setImageFile(null);
    resetForEdit();
  }

  const canSubmit = (mode === "screenshot" ? Boolean(imageFile) : Boolean(input.trim())) && !loading;

  async function analyze() {
    if (!canSubmit) return;
    if (mode === "screenshot" && imageFile && imageFile.size > MAX_IMAGE_BYTES) {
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

  const tabIcons: Record<CheckMode, React.ReactNode> = {
    message: <MessageSquareText size={18} />,
    link: <Link2 size={18} />,
    screenshot: <ImageIcon size={18} />,
  };
  const privacyNotice = mode === "link" ? copy.urlPrivacyNotice : mode === "screenshot" ? copy.imagePrivacyNotice : copy.privacyNotice;

  return (
    <Card padding="lg" className={cn("shadow-sm", className)}>
      <Tabs
        idBase={TAB_ID}
        label={t("checkerTabs")}
        variant={variant === "home" ? "soft" : "filled"}
        value={mode}
        onChange={switchMode}
        items={MODES.map((option) => ({ id: option, label: t(option), icon: tabIcons[option], disabled: loading }))}
      />

      {MODES.map((option) => (
        <TabPanel key={option} idBase={TAB_ID} id={option} value={mode} className="mt-5">
          {option === mode && (
            option === "screenshot" ? (
              <FileDrop
                id="screenshot-file"
                accept="image/jpeg,image/png,image/webp"
                chooseLabel={copy.imageSelect}
                hint={copy.imageUploadHint}
                selectedName={imageFile ? copy.imageSelected : null}
                removeLabel={copy.imageRemove}
                disabled={loading}
                onFile={(file) => { setImageFile(file); resetForEdit(); }}
              />
            ) : option === "link" ? (
              <Input
                aria-label={t("link")}
                value={input}
                disabled={loading}
                maxLength={2048}
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t("linkPlaceholder")}
                onChange={(event) => { setInput(event.target.value); resetForEdit(); }}
              />
            ) : (
              <Textarea
                aria-label={t("message")}
                value={input}
                disabled={loading}
                maxLength={5000}
                rows={5}
                placeholder={t("messagePlaceholder")}
                onChange={(event) => { setInput(event.target.value); resetForEdit(); }}
              />
            )
          )}
        </TabPanel>
      ))}

      {aiExplanationAvailable && mode !== "screenshot" && (
        <Checkbox
          id="ai-explanation-consent"
          className="mt-4"
          label={copy.aiConsentLabel}
          description={copy.aiDisclosure}
          checked={aiConsentLocale === locale}
          disabled={loading}
          onChange={(event) => setAiConsentLocale(event.target.checked ? locale : null)}
        />
      )}

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          disabled={loading}
          onClick={() => { setMode("message"); setInput(t("exampleMessage")); setImageFile(null); resetForEdit(); }}
          className="inline-flex min-h-touch items-center gap-2 self-start rounded-full bg-surface-container-low px-4 font-label text-label-md text-primary hover:bg-surface-container disabled:opacity-60 sm:self-auto"
        >
          <Lightbulb size={16} aria-hidden="true" />{t("sample")}
        </button>
        <Button size="lg" icon={<SearchCheck size={18} aria-hidden="true" />} loading={loading} disabled={!canSubmit} onClick={() => void analyze()}>
          {loading ? copy.loading : t("analyze")}
        </Button>
      </div>

      <div id="analysis-feedback" className="empty:hidden mt-4">
        {analysisState === "error" && <StatusMessage state="error">{analysisError ?? copy.unavailable}</StatusMessage>}
        {loading && <StatusMessage state="loading">{copy.loading}</StatusMessage>}
      </div>

      <div className="mt-5 grid gap-1.5 border-t border-outline-variant pt-4 text-body-md text-on-surface-variant">
        <p className="m-0 flex items-start gap-2 font-medium text-on-surface">
          <LockKeyhole size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary" />{t("neverShare")}
        </p>
        <p className="m-0 pl-6">{privacyNotice}</p>
      </div>
    </Card>
  );
}
