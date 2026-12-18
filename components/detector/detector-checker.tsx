"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Image as ImageIcon, Lightbulb, Link2, LockKeyhole, MessageSquareText, SearchCheck } from "lucide-react";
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
import { takeDetectorHandoff } from "../../lib/detector-handoff";
import { detectorCopy } from "../../messages/detector";
import { secondOpinionCopy } from "../../messages/detector-second-opinion";
import { useLocale } from "../localization/locale-provider";
import { Button, Card, Checkbox, FileDrop, Input, StatusMessage, TabPanel, Tabs, Textarea } from "../ui";

export type CheckMode = "message" | "link" | "screenshot";
type AnalysisState = "idle" | "loading" | "error";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MODES: CheckMode[] = ["message", "link", "screenshot"];
const TAB_ID = "checker";
const INPUT_ID = "checker-input";
const HEADING_ID = "checker-mode-heading";

/**
 * Message / link / screenshot checker shared by the home page and /detector.
 * Submitted content is sent only when the user presses Analyze; the result is kept in
 * short-lived browser memory and opened at /detector/[analysisId].
 */
export function DetectorChecker({ variant = "home", className }: { variant?: "home" | "page"; className?: string }) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const copy = detectorCopy[locale];
  const opinionCopy = secondOpinionCopy[locale];
  const [mode, setMode] = useState<CheckMode>("message");
  const [input, setInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [analysisState, setAnalysisState] = useState<AnalysisState>("idle");
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [aiExplanationAvailable, setAiExplanationAvailable] = useState(false);
  const [aiConsentLocale, setAiConsentLocale] = useState<"en" | "si" | "ta" | null>(null);
  const [secondOpinionAvailable, setSecondOpinionAvailable] = useState(false);
  // Screenshot mode is offered only when the server has OCR switched on.
  const [screenshotAvailable, setScreenshotAvailable] = useState(false);
  // Tied to the locale it was given in, like the explanation consent, so it never carries over.
  const [secondOpinionLocale, setSecondOpinionLocale] = useState<"en" | "si" | "ta" | null>(null);
  const loading = analysisState === "loading";

  useEffect(() => {
    let active = true;
    void getAnalysisCapabilities().then((capabilities) => {
      if (!active) return;
      setAiExplanationAvailable(capabilities.llm_explanations_available);
      setSecondOpinionAvailable(capabilities.llm_second_opinion_available);
      setScreenshotAvailable(capabilities.screenshot_ocr_available);
    });
    return () => { active = false; };
  }, []);

  // Text handed over from the assistant ("This looks like a message you received").
  useEffect(() => {
    const handedOver = takeDetectorHandoff();
    if (!handedOver) return;
    window.requestAnimationFrame(() => {
      setMode("message");
      setInput(handedOver);
      document.getElementById(INPUT_ID)?.focus();
    });
  }, []);

  useEffect(() => {
    if (analysisState === "error") {
      document.getElementById("analysis-feedback")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [analysisState]);

  // Any edit invalidates a previous error and a consent given for the previous input.
  function resetForEdit() {
    setAiConsentLocale(null);
    setSecondOpinionLocale(null);
    setAnalysisState("idle");
    setAnalysisError(null);
  }

  function switchMode(next: CheckMode) {
    setMode(next);
    setInput("");
    setImageFile(null);
    resetForEdit();
  }

  // Helper cards switch mode from outside the tab list, so move focus to the new field.
  function switchModeAndFocus(next: CheckMode) {
    switchMode(next);
    window.requestAnimationFrame(() => document.getElementById(INPUT_ID)?.focus());
  }

  function loadExample() {
    setMode("message");
    setInput(t("exampleMessage"));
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
    const includeSecondOpinion = mode === "message" && secondOpinionAvailable && secondOpinionLocale === locale;
    setAnalysisState("loading");
    setAiConsentLocale(null);
    setSecondOpinionLocale(null);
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
          ? await analyzeMessage(input, locale, includeAiExplanation, includeSecondOpinion)
          : await analyzeUrl(input, locale, includeAiExplanation);
      }
      resultId = createAnalysisResult({
        analysis: result,
        ocrStatus,
        usedAiExplanation: includeAiExplanation,
        usedSecondOpinion: includeSecondOpinion,
      });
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

  const modes = screenshotAvailable ? MODES : MODES.filter((option) => option !== "screenshot");

  const tabIcons: Record<CheckMode, React.ReactNode> = {
    message: <MessageSquareText aria-hidden="true" size={18} />,
    link: <Link2 aria-hidden="true" size={18} />,
    screenshot: <ImageIcon aria-hidden="true" size={18} />,
  };
  const privacyNotice = mode === "link" ? copy.urlPrivacyNotice : mode === "screenshot" ? copy.imagePrivacyNotice : copy.privacyNotice;
  const isPage = variant === "page";
  const modeHeading = mode === "link" ? copy.modeHeadingLink : mode === "screenshot" ? copy.modeHeadingScreenshot : copy.modeHeadingMessage;
  // On /detector the per-mode heading labels the field; the home card keeps a short accessible name.
  const fieldLabel = (name: string) => (isPage ? { "aria-labelledby": HEADING_ID } : { "aria-label": name });

  const exampleChip = (
    <button
      type="button"
      disabled={loading}
      onClick={loadExample}
      className="inline-flex min-h-touch items-center gap-2 self-start rounded-full bg-surface-container-low px-4 font-label text-label-md text-primary hover:bg-surface-container disabled:opacity-60 sm:self-auto"
    >
      <Lightbulb size={16} aria-hidden="true" />{t("sample")}
    </button>
  );
  const analyzeButton = (
    <Button size="lg" icon={<SearchCheck size={18} aria-hidden="true" />} loading={loading} disabled={!canSubmit} onClick={() => void analyze()}>
      {loading ? copy.loading : t("analyze")}
    </Button>
  );

  const checker = (
    <Card padding="lg" className={cn("shadow-sm", !isPage && className)}>
      <Tabs
        idBase={TAB_ID}
        label={t("checkerTabs")}
        variant={isPage ? "filled" : "soft"}
        value={mode}
        onChange={switchMode}
        items={modes.map((option) => ({ id: option, label: t(option), icon: tabIcons[option], disabled: loading }))}
      />

      {isPage && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id={HEADING_ID} className="m-0 text-title-lg text-on-surface">{modeHeading}</h2>
          {mode === "message" && exampleChip}
        </div>
      )}

      {modes.map((option) => (
        <TabPanel key={option} idBase={TAB_ID} id={option} value={mode} className={isPage ? "mt-4" : "mt-5"}>
          {option === mode && (
            option === "screenshot" ? (
              <FileDrop
                id={INPUT_ID}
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
                id={INPUT_ID}
                {...fieldLabel(t("link"))}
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
                id={INPUT_ID}
                {...fieldLabel(t("message"))}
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

      {secondOpinionAvailable && mode === "message" && (
        <Checkbox
          id="ai-second-opinion-consent"
          className="mt-4"
          label={opinionCopy.consentLabel}
          description={opinionCopy.disclosure}
          checked={secondOpinionLocale === locale}
          disabled={loading}
          onChange={(event) => setSecondOpinionLocale(event.target.checked ? locale : null)}
        />
      )}

      {isPage ? (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          {analyzeButton}
          <p className="m-0 text-body-md text-on-surface-variant">{copy.advisoryNote}</p>
        </div>
      ) : (
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {exampleChip}
          {analyzeButton}
        </div>
      )}

      <div id="analysis-feedback" className="empty:hidden mt-4">
        {analysisState === "error" && <StatusMessage state="error">{analysisError ?? copy.unavailable}</StatusMessage>}
        {loading && <StatusMessage state="loading">{copy.loading}</StatusMessage>}
      </div>

      <div className="mt-5 grid gap-1.5 border-t border-outline-variant pt-4 text-body-md text-on-surface-variant">
        {isPage ? (
          // The page-level privacy callout already carries the "never share" warning.
          <p className="m-0 flex items-start gap-2">
            <LockKeyhole size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary" />{privacyNotice}
          </p>
        ) : (
          <>
            <p className="m-0 flex items-start gap-2 font-medium text-on-surface">
              <LockKeyhole size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary" />{t("neverShare")}
            </p>
            <p className="m-0 pl-6">{privacyNotice}</p>
          </>
        )}
      </div>
    </Card>
  );

  if (!isPage) return checker;

  const helpers: Array<{ target: CheckMode; icon: React.ReactNode; title: string; body: string; action: string }> = [
    { target: "link" as const, icon: <Link2 aria-hidden="true" size={20} />, title: copy.helperLinkTitle, body: copy.helperLinkBody, action: copy.helperLinkAction },
    { target: "screenshot" as const, icon: <ImageIcon aria-hidden="true" size={20} />, title: copy.helperScreenshotTitle, body: copy.helperScreenshotBody, action: copy.helperScreenshotAction },
  ].filter((helper) => modes.includes(helper.target));

  return (
    <div className={className}>
      {checker}
      {mode === "message" && (
        <ul className={cn("m-0 mt-5 grid list-none gap-4 p-0", helpers.length > 1 && "md:grid-cols-2")}>
          {helpers.map((helper) => (
            <li key={helper.target}>
              <Card tone="muted" className="flex h-full flex-col gap-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 shrink-0 text-primary-container" aria-hidden="true">{helper.icon}</span>
                  <div className="min-w-0">
                    <h3 className="m-0 text-title-lg text-on-surface">{helper.title}</h3>
                    <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{helper.body}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-auto self-start"
                  disabled={loading}
                  trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
                  onClick={() => switchModeAndFocus(helper.target)}
                >
                  {helper.action}
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
