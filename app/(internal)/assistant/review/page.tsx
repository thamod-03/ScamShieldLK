"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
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
import type { MessageKey } from "../../../../messages/en";

type PageState = "loading" | "signin" | "forbidden" | "unavailable" | "ready";
type ChunkDraft = { section_title: string; excerpt: string };

const statusKeys: Record<AssistantReviewStatus, MessageKey> = {
  proposed: "assistantReviewProposed",
  approved: "assistantReviewApproved",
  revoked: "assistantReviewRevoked",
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
      setError(t(caught instanceof Error && caught.message === "conflict" ? "moderationConflict" : "assistantReviewUnavailable"));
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
    } catch {
      setError(t("assistantReviewUnavailable"));
    } finally {
      setBusy(false);
    }
  }

  const formatDate = (value: string | null) => value
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`))
    : "—";
  const formatTimestamp = (value: string | null) => value
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" }).format(new Date(value))
    : "—";

  return (
    <main id="main-content" tabIndex={-1} className="assistant-review-page">
      <div className="shell assistant-review-shell">
        <TranslationNotice />
        <header className="assistant-review-heading">
          <span className="eyebrow">ScamShield LK · Safety Assistant</span>
          <h1>{t("assistantReviewTitle")}</h1>
          <p>{t("assistantReviewIntro")}</p>
          <Link className="assistant-review-back" href="/assistant">{t("assistantReviewBack")}</Link>
        </header>
        {error && <p className="moderation-error" role="alert">{error}</p>}
        {notice && <p className="moderation-success" role="status">{notice}</p>}

        {pageState === "loading" && <section className="assistant-review-state" role="status">{t("moderationLoading")}</section>}
        {pageState === "signin" && <section className="assistant-review-state" role="alert"><p>{t("assistantReviewSignIn")}</p><Link className="button" href="/sign-in">{t("signIn")}</Link></section>}
        {pageState === "forbidden" && <section className="assistant-review-state" role="alert">{t("assistantReviewForbidden")}</section>}
        {pageState === "unavailable" && <section className="assistant-review-state" role="alert"><p>{t("assistantReviewUnavailable")}</p><button className="button button-secondary" type="button" onClick={() => void load(filter)}>{t("assistantReviewRetry")}</button></section>}

        {pageState === "ready" && <>
          <p className="assistant-review-safety">{t("assistantReviewSafety")}</p>

          <form className="assistant-review-proposal" onSubmit={(event) => void submitProposal(event)}>
            <h2>{t("assistantReviewAdd")}</h2>
            <div className="assistant-review-form-grid">
              <label className="moderation-label">{t("assistantReviewSourceId")}
                <input value={proposal.source_id} maxLength={80} pattern="[A-Za-z0-9_-]+" required onChange={(event) => setProposal({ ...proposal, source_id: event.target.value })} />
              </label>
              <label className="moderation-label">{t("assistantReviewPublisher")}
                <input value={proposal.publisher} maxLength={160} required onChange={(event) => setProposal({ ...proposal, publisher: event.target.value })} />
              </label>
              <label className="moderation-label">{t("assistantReviewSourceTitle")}
                <input value={proposal.title} maxLength={200} required onChange={(event) => setProposal({ ...proposal, title: event.target.value })} />
              </label>
              <label className="moderation-label">{t("assistantReviewUrl")}
                <input type="url" pattern="https://.*" value={proposal.canonical_url} maxLength={2048} required onChange={(event) => setProposal({ ...proposal, canonical_url: event.target.value })} />
              </label>
              <label className="moderation-label">{t("assistantReviewLanguage")}
                <select value={proposal.language} onChange={(event) => setProposal({ ...proposal, language: event.target.value as "en" | "si" | "ta" })}>
                  <option value="en">{t("localeEnglish")}</option><option value="si">{t("localeSinhala")}</option><option value="ta">{t("localeTamil")}</option>
                </select>
              </label>
              <label className="moderation-label">{t("assistantReviewPublicationDate")}
                <input type="date" value={proposal.publication_date} onChange={(event) => setProposal({ ...proposal, publication_date: event.target.value })} />
              </label>
            </div>
            <h3>{t("assistantReviewChunks")}</h3>
            {chunks.map((chunk, index) => <div className="assistant-review-chunk" key={index}>
              <label className="moderation-label">{t("assistantReviewSection")}
                <input value={chunk.section_title} maxLength={200} required onChange={(event) => setChunks((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, section_title: event.target.value } : item))} />
              </label>
              <label className="moderation-label">{t("assistantReviewExcerpt")}
                <textarea className="textarea" rows={4} maxLength={2500} value={chunk.excerpt} required onChange={(event) => setChunks((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, excerpt: event.target.value } : item))} />
              </label>
              {chunks.length > 1 && <button className="assistant-review-remove" type="button" onClick={() => setChunks((current) => current.filter((_, itemIndex) => itemIndex !== index))}>{t("assistantReviewRemoveChunk")}</button>}
            </div>)}
            <div className="assistant-review-form-actions">
              <button className="button button-outline" type="button" disabled={chunks.length >= 30} onClick={() => setChunks((current) => [...current, { section_title: "", excerpt: "" }])}>{t("assistantReviewAddChunk")}</button>
              <button className="button" type="submit" disabled={busy}>{t("assistantReviewPropose")}</button>
            </div>
          </form>

          <section className="assistant-review-catalog" aria-labelledby="assistant-review-queue-title">
            <div className="assistant-review-section-heading">
              <div><h2 id="assistant-review-queue-title">{t("assistantReviewQueue")}</h2><p>{t("assistantReviewSafety")}</p></div>
              <label className="moderation-label">{t("assistantReviewFilter")}
                <select value={filter} onChange={(event) => { const value = event.target.value as AssistantReviewStatus | "all"; setFilter(value); void load(value); }}>
                  <option value="proposed">{t("assistantReviewProposed")}</option><option value="approved">{t("assistantReviewApproved")}</option><option value="revoked">{t("assistantReviewRevoked")}</option><option value="all">{t("assistantReviewAll")}</option>
                </select>
              </label>
            </div>
            {sources.length === 0 && <p className="assistant-review-state">{t("assistantReviewEmpty")}</p>}
            {sources.map((source) => <article className="assistant-review-record" key={`${source.source_id}-${source.language}`}>
              <div className="assistant-review-record-heading">
                <div><span className={`assistant-review-status assistant-review-status-${source.status}`}>{t(statusKeys[source.status])}</span><h3>{source.title}</h3><p>{source.publisher} · {source.language.toUpperCase()} · {source.source_id}</p></div>
                <a href={source.canonical_url} target="_blank" rel="noreferrer">{t("assistantReviewUrl")}</a>
              </div>
              <dl className="assistant-review-meta">
                <div><dt>{t("assistantReviewPublicationDate")}</dt><dd>{formatDate(source.publication_date)}</dd></div>
                <div><dt>{t("assistantReviewSubmittedBy")}</dt><dd>{source.submitted_by?.slice(0, 8) ?? "—"}</dd></div>
                <div><dt>{t("assistantReviewReviewedAt")}</dt><dd>{formatTimestamp(source.reviewed_at)}</dd></div>
                <div><dt>{t("assistantReviewDue")}</dt><dd>{formatDate(source.review_due_on)}</dd></div>
              </dl>
              <div className="assistant-review-excerpts">{source.chunks.map((chunk) => <section key={chunk.chunk_index}>
                <h4>{chunk.section_title}</h4><p>{chunk.excerpt}</p>
              </section>)}</div>
              {source.status !== "revoked" && <div className="assistant-review-decisions">
                {source.status === "proposed" && <label className="moderation-label">{t("assistantReviewDue")}
                  <input type="date" min={reviewDateBounds.min} max={reviewDateBounds.max} value={reviewDates[source.source_id] ?? ""} onChange={(event) => setReviewDates({ ...reviewDates, [source.source_id]: event.target.value })} />
                </label>}
                <label className="moderation-select"><input type="checkbox" checked={confirmedSourceId === source.source_id} onChange={(event) => setConfirmedSourceId(event.target.checked ? source.source_id : "")} />{t("assistantReviewConfirm")}</label>
                <div className="assistant-review-form-actions">
                  {source.status === "proposed" && <>
                    <button className="button" type="button" disabled={busy || confirmedSourceId !== source.source_id || !reviewDates[source.source_id]} onClick={() => void makeDecision(source, "approve")}>{t("assistantReviewApprove")}</button>
                    <button className="button button-danger" type="button" disabled={busy || confirmedSourceId !== source.source_id} onClick={() => void makeDecision(source, "reject")}>{t("assistantReviewReject")}</button>
                  </>}
                  {source.status === "approved" && <button className="button button-danger" type="button" disabled={busy || confirmedSourceId !== source.source_id} onClick={() => void makeDecision(source, "revoke")}>{t("assistantReviewRevoke")}</button>}
                </div>
              </div>}
            </article>)}
          </section>
        </>}
      </div>
    </main>
  );
}
