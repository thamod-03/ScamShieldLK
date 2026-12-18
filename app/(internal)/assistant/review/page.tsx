"use client";

import { FormEvent, useCallback, useEffect, useState, type ReactNode } from "react";
import { CircleCheck, Clock3, ExternalLink, Plus, ShieldAlert, Trash2, XCircle } from "lucide-react";
import {
  decideAssistantSource,
  getAssistantReviewSources,
  proposeAssistantSource,
  type AssistantReviewSource,
  type AssistantReviewStatus,
} from "../../../../lib/api/assistant-review";
import { createClient } from "../../../../lib/supabase/client";
import { useLocale } from "../../../../components/localization/locale-provider";
import { TranslationNotice } from "../../../../components/localization/translation-notice";
import { Badge, BackLink, Button, Callout, Card, Checkbox, EmptyState, Field, Input, LinkButton, PageHeader, Select, StatusMessage, Textarea, type BadgeTone } from "../../../../components/ui";
import type { MessageKey } from "../../../../messages/en";

type PageState = "loading" | "signin" | "forbidden" | "unavailable" | "ready";
type ChunkDraft = { section_title: string; excerpt: string };

// Each status has its own icon and label, so meaning never depends on colour alone.
const statusStyle: Record<AssistantReviewStatus, { key: MessageKey; tone: BadgeTone; icon: ReactNode }> = {
  proposed: { key: "assistantReviewProposed", tone: "neutral", icon: <Clock3 aria-hidden="true" size={14} /> },
  approved: { key: "assistantReviewApproved", tone: "success", icon: <CircleCheck aria-hidden="true" size={14} /> },
  revoked: { key: "assistantReviewRevoked", tone: "danger", icon: <XCircle aria-hidden="true" size={14} /> },
};

export default function AssistantSourceReviewPage() {
  const { locale, t } = useLocale();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [token, setToken] = useState<string | null>(null);
  const [sources, setSources] = useState<AssistantReviewSource[]>([]);
  const [filter, setFilter] = useState<AssistantReviewStatus | "all">("proposed");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmedSourceId, setConfirmedSourceId] = useState("");
  const [reviewDates, setReviewDates] = useState<Record<string, string>>({});
  const [reviewDateBounds, setReviewDateBounds] = useState({ min: "", max: "" });
  const [chunks, setChunks] = useState<ChunkDraft[]>([{ section_title: "", excerpt: "" }]);
  const [proposal, setProposal] = useState({
    source_id: "",
    publisher: "",
    title: "",
    canonical_url: "",
    language: "en" as "en" | "si" | "ta",
    publication_date: "",
  });

  const load = useCallback(async (nextFilter: AssistantReviewStatus | "all") => {
    const supabase = createClient();
    if (!supabase) {
      setPageState("signin");
      return;
    }
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session?.access_token) {
      setToken(null);
      setPageState("signin");
      return;
    }
    setToken(session.access_token);
    try {
      const records = await getAssistantReviewSources(session.access_token, nextFilter);
      setSources(records);
      setPageState("ready");
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "unavailable";
      setPageState(code === "sign_in" ? "signin" : code === "forbidden" ? "forbidden" : "unavailable");
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const today = new Date();
      const toInputDate = (date: Date) => {
        const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
        return local.toISOString().slice(0, 10);
      };
      const max = new Date(today);
      max.setDate(max.getDate() + 365);
      setReviewDateBounds({ min: toInputDate(today), max: toInputDate(max) });
      void load("proposed");
    });
    return () => { active = false; };
  }, [load]);

  async function submitProposal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || chunks.length === 0 || chunks.some((chunk) => !chunk.section_title.trim() || !chunk.excerpt.trim())) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await proposeAssistantSource(token, {
        ...proposal,
        publication_date: proposal.publication_date || null,
        chunks: chunks.map((chunk) => ({
          section_title: chunk.section_title.trim(),
          excerpt: chunk.excerpt.trim(),
        })),
      });
      setNotice(t("assistantReviewProposedSaved"));
      setProposal({ source_id: "", publisher: "", title: "", canonical_url: "", language: locale, publication_date: "" });
      setChunks([{ section_title: "", excerpt: "" }]);
      setFilter("proposed");
      await load("proposed");
    } catch (caught) {
      setError(t(caught instanceof Error && caught.message === "conflict" ? "assistantReviewConflict" : "assistantReviewUnavailable"));
    } finally {
      setBusy(false);
    }
  }

  async function makeDecision(source: AssistantReviewSource, action: "approve" | "reject" | "revoke") {
    if (!token || confirmedSourceId !== source.source_id ||
        (action === "approve" && !reviewDates[source.source_id])) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await decideAssistantSource(token, source.source_id, action, reviewDates[source.source_id]);
      setConfirmedSourceId("");
      setNotice(t("assistantReviewDecisionSaved"));
      await load(filter);
    } catch (caught) {
      if (caught instanceof Error && caught.message === "conflict") {
        // Someone else acted on this source first: show the current state, not an outage.
        setConfirmedSourceId("");
        setError(t("assistantReviewConflict"));
        await load(filter);
      } else {
        setError(t("assistantReviewUnavailable"));
      }
    } finally {
      setBusy(false);
    }
  }

  const updateChunk = (index: number, next: Partial<ChunkDraft>) =>
    setChunks((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...next } : item));

  const formatDate = (value: string | null) => value
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`))
    : "—";
  const formatTimestamp = (value: string | null) => value
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" }).format(new Date(value))
    : "—";

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto w-full max-w-5xl px-4 py-8 md:px-6 md:py-10">
        <TranslationNotice />
        <BackLink href="/assistant">{t("assistantReviewBack")}</BackLink>
        <PageHeader eyebrow="Safety Assistant" title={t("assistantReviewTitle")} intro={t("assistantReviewIntro")} />

        <div className="mb-4 grid gap-2 empty:hidden" aria-live="polite">
          {busy && <StatusMessage state="loading">{t("moderationSaving")}</StatusMessage>}
          {error && <StatusMessage state="error">{error}</StatusMessage>}
          {notice && <StatusMessage state="success">{notice}</StatusMessage>}
        </div>

        {pageState === "loading" && <StatusMessage state="loading">{t("moderationLoading")}</StatusMessage>}
        {pageState === "signin" && <StatusMessage state="error" action={<LinkButton href="/sign-in" size="sm">{t("signIn")}</LinkButton>}>{t("assistantReviewSignIn")}</StatusMessage>}
        {pageState === "forbidden" && <StatusMessage state="error">{t("assistantReviewForbidden")}</StatusMessage>}
        {pageState === "unavailable" && <StatusMessage state="error" action={<Button variant="outline" size="sm" onClick={() => void load(filter)}>{t("assistantReviewRetry")}</Button>}>{t("assistantReviewUnavailable")}</StatusMessage>}

        {pageState === "ready" && (
          <div className="grid gap-8">
            <Callout tone="restricted" icon={<ShieldAlert aria-hidden="true" size={18} />}>{t("assistantReviewSafety")}</Callout>

            <Card as="form" padding="lg" aria-labelledby="assistant-review-add-title" className="grid gap-5" onSubmit={(event: FormEvent<HTMLFormElement>) => void submitProposal(event)}>
              <h2 id="assistant-review-add-title" className="m-0 text-headline-sm text-on-surface">{t("assistantReviewAdd")}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <Field id="source-id" label={t("assistantReviewSourceId")} required>
                  {(props) => <Input {...props} value={proposal.source_id} maxLength={80} pattern="[A-Za-z0-9_-]+" onChange={(event) => setProposal({ ...proposal, source_id: event.target.value })} />}
                </Field>
                <Field id="source-publisher" label={t("assistantReviewPublisher")} required>
                  {(props) => <Input {...props} value={proposal.publisher} maxLength={160} onChange={(event) => setProposal({ ...proposal, publisher: event.target.value })} />}
                </Field>
                <Field id="source-title" label={t("assistantReviewSourceTitle")} required>
                  {(props) => <Input {...props} value={proposal.title} maxLength={200} onChange={(event) => setProposal({ ...proposal, title: event.target.value })} />}
                </Field>
                <Field id="source-url" label={t("assistantReviewUrl")} required>
                  {(props) => <Input {...props} type="url" pattern="https://.*" value={proposal.canonical_url} maxLength={2048} onChange={(event) => setProposal({ ...proposal, canonical_url: event.target.value })} />}
                </Field>
                <Field id="source-language" label={t("assistantReviewLanguage")}>
                  {(props) => (
                    <Select {...props} value={proposal.language} onChange={(event) => setProposal({ ...proposal, language: event.target.value as "en" | "si" | "ta" })}>
                      <option value="en">{t("localeEnglish")}</option>
                      <option value="si">{t("localeSinhala")}</option>
                      <option value="ta">{t("localeTamil")}</option>
                    </Select>
                  )}
                </Field>
                <Field id="source-publication-date" label={t("assistantReviewPublicationDate")}>
                  {(props) => <Input {...props} type="date" value={proposal.publication_date} onChange={(event) => setProposal({ ...proposal, publication_date: event.target.value })} />}
                </Field>
              </div>

              <fieldset className="m-0 grid min-w-0 gap-4 border-0 p-0">
                <legend className="mb-3 p-0 text-title-lg text-on-surface">{t("assistantReviewChunks")}</legend>
                {chunks.map((chunk, index) => (
                  <div key={index} className="grid gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
                    <Field id={`chunk-${index}-section`} label={`${index + 1}. ${t("assistantReviewSection")}`} required>
                      {(props) => <Input {...props} value={chunk.section_title} maxLength={200} onChange={(event) => updateChunk(index, { section_title: event.target.value })} />}
                    </Field>
                    <Field id={`chunk-${index}-excerpt`} label={t("assistantReviewExcerpt")} required>
                      {(props) => <Textarea {...props} rows={4} maxLength={2500} value={chunk.excerpt} onChange={(event) => updateChunk(index, { excerpt: event.target.value })} />}
                    </Field>
                    {chunks.length > 1 && (
                      <Button variant="text" size="sm" className="justify-self-start" icon={<Trash2 size={14} aria-hidden="true" />}
                        onClick={() => setChunks((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
                        {t("assistantReviewRemoveChunk")}
                      </Button>
                    )}
                  </div>
                ))}
              </fieldset>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" icon={<Plus size={16} aria-hidden="true" />} disabled={chunks.length >= 30}
                  onClick={() => setChunks((current) => [...current, { section_title: "", excerpt: "" }])}>
                  {t("assistantReviewAddChunk")}
                </Button>
                <Button type="submit" disabled={busy}>{t("assistantReviewPropose")}</Button>
              </div>
            </Card>

            <section aria-labelledby="assistant-review-queue-title" className="grid gap-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="assistant-review-queue-title" className="m-0 text-headline-sm text-on-surface">{t("assistantReviewQueue")}</h2>
                <Field id="assistant-review-filter" label={t("assistantReviewFilter")} className="min-w-48">
                  {(props) => (
                    <Select {...props} value={filter} onChange={(event) => { const value = event.target.value as AssistantReviewStatus | "all"; setFilter(value); void load(value); }}>
                      <option value="proposed">{t("assistantReviewProposed")}</option>
                      <option value="approved">{t("assistantReviewApproved")}</option>
                      <option value="revoked">{t("assistantReviewRevoked")}</option>
                      <option value="all">{t("assistantReviewAll")}</option>
                    </Select>
                  )}
                </Field>
              </div>

              {sources.length === 0 ? <EmptyState title={t("assistantReviewEmpty")} /> : (
                <ul className="m-0 grid list-none gap-4 p-0">
                  {sources.map((source) => {
                    const style = statusStyle[source.status];
                    const confirmId = `confirm-${source.source_id}-${source.language}`;
                    const confirmed = confirmedSourceId === source.source_id;
                    return (
                      <Card as="li" key={`${source.source_id}-${source.language}`} padding="lg" className="grid gap-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="grid min-w-0 gap-1">
                            <Badge tone={style.tone} size="sm" icon={style.icon} className="justify-self-start">{t(style.key)}</Badge>
                            <h3 className="m-0 text-title-lg wrap-break-word text-on-surface">{source.title}</h3>
                            <p className="m-0 text-body-sm break-all text-on-surface-variant">{source.publisher} · {source.language.toUpperCase()} · <span className="font-mono">{source.source_id}</span></p>
                          </div>
                          <a href={source.canonical_url} target="_blank" rel="noreferrer"
                            className="inline-flex min-h-touch items-center gap-1.5 font-label text-label-lg break-all text-primary-container underline underline-offset-4">
                            {t("assistantReviewUrl")}<ExternalLink size={14} aria-hidden="true" />
                          </a>
                        </div>
                        <dl className="m-0 grid grid-cols-2 gap-3 text-body-md md:grid-cols-4">
                          <div><dt className="font-label text-label-md text-on-surface-variant">{t("assistantReviewPublicationDate")}</dt><dd className="m-0 text-on-surface">{formatDate(source.publication_date)}</dd></div>
                          <div><dt className="font-label text-label-md text-on-surface-variant">{t("assistantReviewSubmittedBy")}</dt><dd className="m-0 font-mono text-on-surface">{source.submitted_by?.slice(0, 8).toUpperCase() ?? "—"}</dd></div>
                          <div><dt className="font-label text-label-md text-on-surface-variant">{t("assistantReviewReviewedAt")}</dt><dd className="m-0 text-on-surface">{formatTimestamp(source.reviewed_at)}</dd></div>
                          <div><dt className="font-label text-label-md text-on-surface-variant">{t("assistantReviewDue")}</dt><dd className="m-0 text-on-surface">{formatDate(source.review_due_on)}</dd></div>
                        </dl>
                        <div className="grid gap-3">
                          {source.chunks.map((chunk) => (
                            <section key={chunk.chunk_index} className="rounded-r-lg border-l-4 border-primary-fixed-dim bg-surface-container-low p-3">
                              <h4 className="m-0 mb-1 font-label text-label-lg text-on-surface">{chunk.section_title}</h4>
                              <p lang={source.language} className="m-0 text-body-md wrap-break-word whitespace-pre-wrap text-on-surface">{chunk.excerpt}</p>
                            </section>
                          ))}
                        </div>
                        {source.status !== "revoked" && (
                          <div className="grid gap-3 border-t border-outline-variant pt-4">
                            {source.status === "proposed" && (
                              <Field id={`due-${source.source_id}-${source.language}`} label={t("assistantReviewDue")} className="max-w-xs">
                                {(props) => <Input {...props} type="date" min={reviewDateBounds.min} max={reviewDateBounds.max} value={reviewDates[source.source_id] ?? ""}
                                  onChange={(event) => setReviewDates({ ...reviewDates, [source.source_id]: event.target.value })} />}
                              </Field>
                            )}
                            <Checkbox id={confirmId} label={t("assistantReviewConfirm")} checked={confirmed}
                              onChange={(event) => setConfirmedSourceId(event.target.checked ? source.source_id : "")} />
                            <div className="flex flex-wrap gap-2">
                              {source.status === "proposed" && (
                                <>
                                  <Button disabled={busy || !confirmed || !reviewDates[source.source_id]} onClick={() => void makeDecision(source, "approve")}>{t("assistantReviewApprove")}</Button>
                                  <Button variant="destructive-outline" disabled={busy || !confirmed} onClick={() => void makeDecision(source, "reject")}>{t("assistantReviewReject")}</Button>
                                </>
                              )}
                              {source.status === "approved" && (
                                <Button variant="destructive" disabled={busy || !confirmed} onClick={() => void makeDecision(source, "revoke")}>{t("assistantReviewRevoke")}</Button>
                              )}
                            </div>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
