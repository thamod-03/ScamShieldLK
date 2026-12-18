"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeInfo,
  CircleCheck,
  ExternalLink,
  Landmark,
  LifeBuoy,
  LockKeyhole,
  SearchCheck,
  Send,
  ShieldCheck,
  ShieldAlert,
  ShieldHalf,
  ThumbsDown,
  ThumbsUp,
  Siren,
} from "lucide-react";
import {
  askAssistant,
  checkUrgentQuestion,
  getAssistantAvailability,
  sendAssistantFeedback,
  type AssistantAnswer,
  type AssistantAvailability,
  type UrgentIntent,
} from "../../lib/api/assistant";
import { looksLikePastedMessage } from "../../lib/assistant/pasted-message";
import { handOffToDetector } from "../../lib/detector-handoff";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import { Accordion, Badge, Button, Callout, Card, Checkbox, Field, LinkButton, PageHeader, StatusMessage, Textarea } from "../ui";
import { assistantPageCopy } from "./assistant-copy";

const QUESTION_ID = "assistant-question";
const MAX_QUESTION = 1500;
const MIN_QUESTION = 3;
const LIST_ITEM = /^\s*(?:[-*•]|\d+[.)])\s+/;

/** Splits a plain-text answer into paragraphs and checklist runs. The text is rendered as text only. */
function answerBlocks(answer: string): Array<{ kind: "p"; text: string } | { kind: "list"; items: string[] }> {
  const blocks: Array<{ kind: "p"; text: string } | { kind: "list"; items: string[] }> = [];
  for (const raw of answer.split(/\n+/)) {
    const line = raw.trim();
    if (!line) continue;
    if (LIST_ITEM.test(line)) {
      const item = line.replace(LIST_ITEM, "");
      const last = blocks.at(-1);
      if (last?.kind === "list") last.items.push(item);
      else blocks.push({ kind: "list", items: [item] });
    } else {
      blocks.push({ kind: "p", text: line });
    }
  }
  return blocks;
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * /assistant: single-turn, source-grounded Safety Assistant (D9). Nothing is stored in the
 * browser or on the server; the submitted question is shown back only on this screen.
 * Every question first goes through the fixed-rule urgent check (RW-13), so people who already
 * shared a code, let someone into their device, or paid see fixed steps even when generated
 * answers are off. The urgent check never sends the question to an AI provider.
 */
export function AssistantWorkspace() {
  const { locale, t } = useLocale();
  const router = useRouter();
  const text = assistantPageCopy[locale];
  const [availability, setAvailability] = useState<AssistantAvailability | null | undefined>(undefined);
  const [question, setQuestion] = useState("");
  const [askedQuestion, setAskedQuestion] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);
  const [answerLanguage, setAnswerLanguage] = useState<"en" | "si" | "ta">(locale);
  const [answerState, setAnswerState] = useState<"idle" | "loading" | "abstained" | "error">("idle");
  const [feedbackState, setFeedbackState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [urgentIntents, setUrgentIntents] = useState<UrgentIntent[]>([]);
  const [urgentState, setUrgentState] = useState<"idle" | "loading" | "none" | "error">("idle");
  const [urgentLanguage, setUrgentLanguage] = useState<"en" | "si" | "ta">(locale);
  // Ignores replies that arrive after a newer question was sent.
  const requestId = useRef(0);

  useEffect(() => {
    let active = true;
    void getAssistantAvailability().then((result) => {
      if (active) setAvailability(result);
    });
    return () => { active = false; };
  }, []);

  const enabled = availability?.answers_enabled === true;
  const loading = answerState === "loading" || urgentState === "loading";
  const askModel = enabled;

  function editQuestion(value: string) {
    setQuestion(value);
    // Consent applies to one specific question only.
    setConsent(false);
  }

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitted = question.trim();
    if (submitted.length < MIN_QUESTION || loading || availability === undefined) return;
    if (askModel && !consent) return;
    const submittedLanguage = locale;
    const id = ++requestId.current;
    setAskedQuestion(submitted);
    setQuestion("");
    setAnswer(null);
    setUrgentIntents([]);
    setUrgentLanguage(submittedLanguage);
    setUrgentState("loading");
    setAnswerState(askModel ? "loading" : "idle");
    setFeedbackState("idle");
    setConsent(false);

    // Both requests start together; the fixed steps always render above any generated answer.
    const urgent = checkUrgentQuestion(submitted).then(
      (intents) => {
        if (id !== requestId.current) return;
        setUrgentIntents(intents);
        setUrgentState(intents.length > 0 ? "idle" : "none");
      },
      () => {
        if (id === requestId.current) setUrgentState("error");
      },
    );
    if (!askModel) {
      await urgent;
      return;
    }
    try {
      const result = await askAssistant(submitted, submittedLanguage);
      if (id !== requestId.current) return;
      if (result.status === "abstained" || !result.answer) {
        setAnswerState("abstained");
      } else {
        setAnswer(result);
        setAnswerLanguage(submittedLanguage);
        setAnswerState("idle");
      }
    } catch {
      if (id === requestId.current) setAnswerState("error");
    }
    await urgent;
  }

  async function submitFeedback(helpful: boolean) {
    if (!answer || feedbackState === "sending" || feedbackState === "sent") return;
    setFeedbackState("sending");
    try {
      await sendAssistantFeedback(helpful, answerLanguage);
      setFeedbackState("sent");
    } catch {
      setFeedbackState("error");
    }
  }

  const statusTitle = availability === undefined ? text.checking
    : availability === null ? text.offlineStatus
    : availability.status === "source_review_pending" ? text.reviewStatus
    : availability.status === "provider_disabled" ? t("assistantProviderDisabled")
    : t("assistantReadyStatus");
  const statusDetail = availability === null ? text.offline : enabled ? t("assistantReadyDetail") : text.detail;
  const composerHint = availability === undefined ? text.checking : enabled ? undefined : text.composerOff;
  const suggestions = enabled ? text.suggestions : text.urgentSuggestions;
  const urgentText = assistantPageCopy[urgentLanguage];
  // Live while typing, or after an abstained answer to a pasted message.
  const pastedText = looksLikePastedMessage(question) ? question
    : answerState === "abstained" && askedQuestion && looksLikePastedMessage(askedQuestion) ? askedQuestion
    : null;

  function openInDetector(value: string) {
    handOffToDetector(value);
    router.push("/detector");
  }

  const canSubmit = availability !== undefined && question.trim().length >= MIN_QUESTION && (!askModel || consent) && !loading;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6 md:py-14">
      <TranslationNotice />
      <PageHeader eyebrow={text.eyebrow} eyebrowIcon={<ShieldCheck aria-hidden="true" size={16} />} title={text.title} intro={text.intro} />

      {availability === undefined
        ? <StatusMessage state="loading">{text.checking}</StatusMessage>
        : <Callout tone="info" title={statusTitle}>{statusDetail}</Callout>}

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="assistant-conversation-heading" className="grid gap-5">
          <h2 id="assistant-conversation-heading" className="sr-only">{text.conversationLabel}</h2>

          {askedQuestion && (
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary-container px-4 py-3 text-body-lg text-on-primary">
                <span className="sr-only">{text.yourQuestion}: </span>{askedQuestion}
              </div>
            </div>
          )}

          {urgentIntents.length > 0 && (
            <Card as="section" tone="danger" padding="lg" aria-labelledby="assistant-urgent-heading" className="shadow-sm">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-error-container text-on-error-container" aria-hidden="true"><Siren aria-hidden="true" size={18} /></span>
                <h3 id="assistant-urgent-heading" className="m-0 text-title-lg text-on-surface">{urgentText.urgentHeading}</h3>
                <Badge tone="danger" size="sm" icon={<ShieldAlert aria-hidden="true" size={14} />}>{urgentText.urgentBadge}</Badge>
              </div>
              <p className="m-0 mb-4 text-body-lg text-on-surface">{urgentText.urgentIntro}</p>
              <div className="grid gap-5">
                {urgentIntents.map((intent) => {
                  const template = urgentText.urgentTemplates[intent];
                  return (
                    <div key={intent}>
                      <h4 className="m-0 mb-2 font-label text-label-lg text-on-surface">{template.title}</h4>
                      <ol className="m-0 grid list-none gap-3 p-0">
                        {template.steps.map((step, index) => (
                          <li key={step} className="flex items-start gap-3 text-body-md text-on-surface">
                            {/* The list is already ordered for assistive technology; the number is visual only. */}
                            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-error-container font-label text-label-md text-on-error-container" aria-hidden="true">{index + 1}</span>
                            <span className="min-w-0">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  );
                })}
              </div>
              <p className="m-0 mt-5 border-t border-outline-variant pt-4 text-body-md text-on-surface-variant">{urgentText.urgentNote}</p>
            </Card>
          )}

          <div className="grid gap-5 empty:hidden">
            {urgentState === "loading" && !askModel && <StatusMessage state="loading">{text.urgentChecking}</StatusMessage>}
            {urgentState === "none" && !askModel && <StatusMessage state="info">{text.notUrgentOff}</StatusMessage>}
            {urgentState === "error" && !askModel && <StatusMessage state="error">{text.urgentCheckError}</StatusMessage>}
            {answerState === "loading" && <StatusMessage state="loading">{t("assistantSubmitting")}</StatusMessage>}
            {answerState === "abstained" && <StatusMessage state="info">{t("assistantAbstained")}</StatusMessage>}
            {answerState === "error" && <StatusMessage state="error">{t("assistantAnswerError")}</StatusMessage>}
          </div>

          {answer?.answer && (
            <Card as="article" aria-labelledby="assistant-answer-heading" className="shadow-sm">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-primary-container text-on-primary" aria-hidden="true"><ShieldHalf aria-hidden="true" size={18} /></span>
                <h3 id="assistant-answer-heading" className="m-0 text-title-lg text-on-surface">{text.assistantName}</h3>
                <Badge tone="info" size="sm" icon={<BadgeInfo aria-hidden="true" size={14} />}>{text.generalGuidance}</Badge>
              </div>
              <p className="sr-only">{t("assistantAnswerTitle")}</p>
              <div className="grid gap-3 text-body-lg text-on-surface">
                {answerBlocks(answer.answer).map((block, index) => block.kind === "list" ? (
                  <ul key={index} className="m-0 grid list-none gap-2 p-0">
                    {block.items.map((item, itemIndex) => (
                      <li key={itemIndex} className="flex items-start gap-2">
                        <CircleCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-tertiary" />{item}
                      </li>
                    ))}
                  </ul>
                ) : <p key={index} className="m-0">{block.text}</p>)}
              </div>

              {answer.sources.length > 0 && (
                <div className="mt-5">
                  <h4 className="m-0 mb-2 font-label text-label-lg text-on-surface">{t("assistantCitations")}</h4>
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                    {answer.sources.map((source) => (
                      <li key={source.source_id}>
                        {isHttpsUrl(source.canonical_url) ? (
                          <a
                            href={source.canonical_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-touch items-center gap-1.5 rounded-full border border-primary-fixed-dim bg-surface-container-low px-4 font-label text-label-md text-primary hover:bg-surface-container"
                          >
                            {text.reviewedPrefix} {source.title}
                            <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> ({text.opensNewTab})</span>
                          </a>
                        ) : (
                          <span className="inline-flex min-h-touch items-center rounded-full bg-surface-container-low px-4 font-label text-label-md text-on-surface">
                            {text.reviewedPrefix} {source.title}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  <Accordion summary={text.sourceExcerpts} className="mt-3">
                    <ul className="m-0 grid list-none gap-4 p-0">
                      {answer.sources.map((source) => (
                        <li key={source.source_id}>
                          <p className="m-0 font-label text-label-md text-on-surface">{source.publisher} · {source.section_title}</p>
                          <blockquote lang={source.language} className="m-0 mt-1 border-l-2 border-outline pl-3">{source.excerpt}</blockquote>
                        </li>
                      ))}
                    </ul>
                  </Accordion>
                </div>
              )}

              <fieldset className="m-0 mt-5 border-0 border-t border-outline-variant p-0 pt-4" disabled={feedbackState === "sending" || feedbackState === "sent"}>
                <legend className="float-left mr-4 py-2 font-label text-label-lg text-on-surface">{t("assistantFeedbackQuestion")}</legend>
                {feedbackState === "sent"
                  ? <StatusMessage state="success" className="clear-both">{t("assistantFeedbackThanks")}</StatusMessage>
                  : (
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" icon={<ThumbsUp size={16} aria-hidden="true" />} onClick={() => void submitFeedback(true)}>{t("assistantFeedbackHelpful")}</Button>
                      <Button variant="outline" icon={<ThumbsDown size={16} aria-hidden="true" />} onClick={() => void submitFeedback(false)}>{t("assistantFeedbackNotHelpful")}</Button>
                    </div>
                  )}
                <div className="clear-both empty:hidden mt-3">
                  {feedbackState === "sending" && <StatusMessage state="loading">{t("assistantFeedbackSending")}</StatusMessage>}
                  {feedbackState === "error" && <StatusMessage state="error">{t("assistantFeedbackError")}</StatusMessage>}
                </div>
              </fieldset>
            </Card>
          )}

          <Card as="form" padding="lg" className="shadow-sm" onSubmit={(event: FormEvent<HTMLFormElement>) => void submitQuestion(event)} aria-label={text.composerLabel}>
            <p id="assistant-suggestions-label" className="m-0 mb-2 font-label text-label-md text-on-surface-variant">{text.suggestionsLabel}</p>
            <ul aria-labelledby="assistant-suggestions-label" className="m-0 mb-5 flex list-none flex-wrap gap-2 p-0">
              {suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    disabled={availability === undefined || loading}
                    onClick={() => { editQuestion(suggestion); document.getElementById(QUESTION_ID)?.focus(); }}
                    className="inline-flex min-h-touch items-center rounded-full bg-surface-container-low px-4 text-left font-label text-label-md text-primary hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>

            <Field id={QUESTION_ID} label={t("assistantQuestionLabel")} hint={composerHint}>
              {(props) => (
                <Textarea
                  {...props}
                  rows={4}
                  maxLength={MAX_QUESTION}
                  value={question}
                  disabled={availability === undefined || loading}
                  placeholder={text.placeholder}
                  onChange={(event) => editQuestion(event.target.value)}
                />
              )}
            </Field>

            {pastedText && (
              <Callout tone="info" title={text.pastedTitle} icon={<SearchCheck size={18} aria-hidden="true" />} className="mt-4">
                <p className="m-0">{text.pastedBody}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  icon={<SearchCheck size={16} aria-hidden="true" />}
                  trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
                  onClick={() => openInDetector(pastedText)}
                >
                  {text.pastedAction}
                </Button>
              </Callout>
            )}

            {!enabled && availability !== undefined && (
              <p className="mt-4 mb-0 text-body-md text-on-surface-variant">{text.urgentPrivacy}</p>
            )}

            {enabled && (
              <>
                <p className="mt-4 mb-0 text-body-md text-on-surface-variant">
                  {t("assistantProviderDisclosure")}{" "}
                  <a href="https://console.groq.com/docs/your-data" target="_blank" rel="noreferrer" className="text-primary-container underline underline-offset-4">
                    {t("assistantProviderDetails")}<span className="sr-only"> ({text.opensNewTab})</span>
                  </a>
                </p>
                <Checkbox
                  id="assistant-consent"
                  className="mt-4"
                  label={t("assistantConsent")}
                  checked={consent}
                  disabled={loading}
                  onChange={(event) => setConsent(event.target.checked)}
                />
              </>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant">
                <LockKeyhole size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-secondary" />{text.reminder}
              </p>
              <Button
                type="submit"
                size="lg"
                className="shrink-0"
                loading={loading}
                disabled={!canSubmit}
                trailingIcon={<Send size={18} aria-hidden="true" />}
              >
                {loading ? (askModel ? t("assistantSubmitting") : text.urgentChecking) : askModel ? text.send : text.checkUrgent}
              </Button>
            </div>
          </Card>
        </section>

        <aside aria-labelledby="assistant-recovery-heading" className="grid gap-5 lg:sticky lg:top-24">
          <Card tone="info" padding="lg">
            <h2 id="assistant-recovery-heading" className="m-0 flex items-start gap-2 text-headline-sm text-on-surface">
              <LifeBuoy size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-primary-container" />{text.recoveryTitle}
            </h2>
            <p className="mt-2 mb-4 text-body-md text-on-surface-variant">{text.recoveryIntro}</p>
            <ol className="m-0 grid list-none gap-3 p-0">
              {text.recoverySteps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-body-md text-on-surface">
                  {/* The list is already ordered for assistive technology; the number is visual only. */}
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-container font-label text-label-md text-on-primary" aria-hidden="true">{index + 1}</span>
                  <span className="min-w-0">{step}</span>
                </li>
              ))}
            </ol>
          </Card>

          <Card>
            <h2 className="m-0 mb-1 text-title-lg text-on-surface">{text.channelsTitle}</h2>
            <p className="m-0 mb-4 text-body-md text-on-surface-variant">{text.channelsIntro}</p>
            <ul className="m-0 grid list-none gap-3 p-0">
              {text.channels.map((channel, index) => (
                <li key={channel.name} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-container text-primary-container" aria-hidden="true">
                    {[<Landmark aria-hidden="true" key="bank" size={18} />, <ShieldCheck aria-hidden="true" key="cert" size={18} />, <Siren aria-hidden="true" key="police" size={18} />][index]}
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 font-label text-label-lg text-on-surface">{channel.name}</p>
                    <p className="m-0 text-body-md text-on-surface-variant">{channel.hint}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <LinkButton href="/detector" variant="outline" icon={<SearchCheck size={18} aria-hidden="true" />} trailingIcon={<ArrowRight size={16} aria-hidden="true" />}>
            {text.checkMessage}
          </LinkButton>
        </aside>
      </div>
    </div>
  );
}
