"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check, CircleAlert, Clock3, LoaderCircle, ShieldCheck } from "lucide-react";
import { createClient } from "../../lib/supabase/client";
import {
  decideModerationReport,
  getModerationAnalytics,
  getModerationAlerts,
  getModerationAudit,
  getModerationQueue,
  getModerationEvidenceUrl,
  manageModeratedAlert,
  publishModeratedAlert,
  type AlertManagementAction,
  type AlertManagementReason,
  type ModerationAlert,
  type ModerationAnalytics,
  type ModerationAuditEvent,
  type ModerationAction,
  type ModerationReason,
  type ModerationReport,
} from "../../lib/api/moderation";
import { radarCategories, radarDistricts, type RadarCategory, type RadarDistrict } from "../../lib/api/radar";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import type { MessageKey } from "../../messages/en";

const categoryLabel: Record<RadarCategory, MessageKey> = {
  bank_impersonation: "radarCategory_bank_impersonation",
  fake_job: "radarCategory_fake_job",
  investment: "radarCategory_investment",
  delivery_fee: "radarCategory_delivery_fee",
  prize: "radarCategory_prize",
  phishing: "radarCategory_phishing",
  other: "radarCategory_other",
};

type State = "loading" | "ready" | "signin" | "forbidden" | "unavailable";
type ActionError = "conflict" | "invalid" | "privacy_review" | "unavailable" | null;

function hasLikelyPrivateData(value: string): boolean {
  return /\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b|(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)|(?<!\d)\d{8,}(?!\d)|\b(?:https?:\/\/|www\.)\S+/i.test(value);
}

function redactReportText(value: string, locale: "en" | "si" | "ta"): string {
  const removed = {
    en: { email: "[email removed]", url: "[link removed]", number: "[number removed]" },
    si: { email: "[විද්‍යුත් තැපෑල ඉවත් කළා]", url: "[සබැඳිය ඉවත් කළා]", number: "[අංකය ඉවත් කළා]" },
    ta: { email: "[மின்னஞ்சல் நீக்கப்பட்டது]", url: "[இணைப்பு நீக்கப்பட்டது]", number: "[எண் நீக்கப்பட்டது]" },
  }[locale];
  return value
    .replace(/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g, removed.email)
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, removed.url)
    .replace(/(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)/g, removed.number)
    .replace(/(?<!\d)\d{8,}(?!\d)/g, removed.number);
}

export function ModerationWorkspace() {
  const { locale, t } = useLocale();
  const [state, setState] = useState<State>("loading");
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [alerts, setAlerts] = useState<ModerationAlert[]>([]);
  const [analytics, setAnalytics] = useState<ModerationAnalytics | null>(null);
  const [auditEvents, setAuditEvents] = useState<ModerationAuditEvent[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [reason, setReason] = useState<ModerationReason | "">("");
  const [confirmed, setConfirmed] = useState(false);
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState<RadarCategory>("other");
  const [district, setDistrict] = useState<RadarDistrict | "">("");
  const [language, setLanguage] = useState<"en" | "si" | "ta">(locale);
  const [actionError, setActionError] = useState<ActionError>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [alertSummary, setAlertSummary] = useState("");
  const [alertReason, setAlertReason] = useState<AlertManagementReason | "">("");
  const [alertConfirmed, setAlertConfirmed] = useState(false);
  const [evidenceUrls, setEvidenceUrls] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setState("signin");
      return;
    }
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session?.access_token) {
      setState("signin");
      return;
    }
    try {
      const [nextReports, nextAlerts, nextAudit, nextAnalytics] = await Promise.all([
        getModerationQueue(session.access_token),
        getModerationAlerts(session.access_token),
        getModerationAudit(session.access_token),
        getModerationAnalytics(session.access_token),
      ]);
      setReports(nextReports);
      setAlerts(nextAlerts);
      setAuditEvents(nextAudit);
      setAnalytics(nextAnalytics);
      setSelectedIds((current) => current.filter((id) => nextReports.some((report) => report.id === id && report.status !== "duplicate_candidate")));
      setSelectedAlertId((current) => current && nextAlerts.some((alert) => alert.id === current) ? current : null);
      setState("ready");
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "unavailable";
      setState(code === "sign_in" ? "signin" : code === "forbidden" ? "forbidden" : "unavailable");
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => { active = false; };
  }, [load]);

  async function tokenOrFail() {
    const supabase = createClient();
    const { data: { session }, error } = supabase ? await supabase.auth.getSession() : { data: { session: null }, error: null };
    if (error || !session?.access_token) throw new Error("sign_in");
    return session.access_token;
  }

  async function revealEvidence(reportId: string) {
    try {
      const url = await getModerationEvidenceUrl(await tokenOrFail(), reportId);
      setEvidenceUrls((current) => ({ ...current, [reportId]: url }));
      window.setTimeout(() => setEvidenceUrls((current) => {
        if (current[reportId] !== url) return current;
        const next = { ...current };
        delete next[reportId];
        return next;
      }), 55_000);
    } catch {
      setActionError("unavailable");
    }
  }

  async function decide(reportId: string, action: ModerationAction, reasonOverride?: ModerationReason) {
    setBusy(true);
    setActionError(null);
    setNotice("");
    try {
      const decisionReason = reasonOverride || reason;
      if (!decisionReason) {
        setActionError("invalid");
        return;
      }
      await decideModerationReport(await tokenOrFail(), reportId, action, decisionReason);
      if (action === "duplicate_candidate") {
        setSelectedIds((current) => current.filter((id) => id !== reportId));
        setConfirmed(false);
      }
      setReason("");
      setConfirmed(false);
      setNotice(t("moderationDecisionSaved"));
      await load();
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "unavailable";
      if (code === "sign_in") { setState("signin"); return; }
      if (code === "forbidden") { setState("forbidden"); return; }
      if (code === "conflict") {
        setConfirmed(false);
        await load();
      }
      setActionError(code === "conflict" ? "conflict" : code === "privacy_review" ? "privacy_review" : code === "invalid" ? "invalid" : "unavailable");
    } finally {
      setBusy(false);
    }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setActionError(null);
    setNotice("");
    const selected = reports.filter((report) => selectedIds.includes(report.id));
    const sortedDates = selected.map((report) => report.occurred_on).sort();
    try {
      await publishModeratedAlert(await tokenOrFail(), {
        report_ids: selectedIds,
        category,
        district: district || null,
        first_seen: sortedDates[0] ?? "",
        last_seen: sortedDates.at(-1) ?? "",
        language,
        public_summary: summary,
        reason: reason as ModerationReason,
        confirm_publication: true,
      });
      setSelectedIds([]);
      setSummary("");
      setReason("");
      setConfirmed(false);
      setNotice(t("moderationPublished"));
      await load();
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "unavailable";
      if (code === "sign_in") { setState("signin"); return; }
      if (code === "forbidden") { setState("forbidden"); return; }
      if (code === "conflict") {
        setConfirmed(false);
        await load();
      }
      setActionError(code === "conflict" ? "conflict" : code === "privacy_review" ? "privacy_review" : code === "invalid" ? "invalid" : "unavailable");
    } finally {
      setBusy(false);
    }
  }

  async function manageAlert(action: AlertManagementAction) {
    if (!selectedAlertId || !alertReason || !alertConfirmed) return;
    const selectedAlert = alerts.find((alert) => alert.id === selectedAlertId);
    if (!selectedAlert) return;
    setBusy(true);
    setActionError(null);
    setNotice("");
    try {
      await manageModeratedAlert(
        await tokenOrFail(),
        selectedAlert.id,
        selectedAlert.last_reviewed_at,
        action,
        alertReason,
        action === "correct_summary" ? alertSummary : undefined,
      );
      setNotice(t(action === "withdraw" ? "moderationAlertWithdrawn" : "moderationAlertCorrected"));
      setSelectedAlertId(null);
      setAlertReason("");
      setAlertConfirmed(false);
      await load();
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "unavailable";
      if (code === "sign_in") { setState("signin"); return; }
      if (code === "forbidden") { setState("forbidden"); return; }
      if (code === "conflict") await load();
      setActionError(code === "conflict" ? "conflict" : code === "privacy_review" ? "privacy_review" : code === "invalid" ? "invalid" : "unavailable");
    } finally {
      setBusy(false);
    }
  }

  function toggleReport(id: string) {
    setConfirmed(false);
    setSelectedIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : current.length < 50 ? [...current, id] : current);
  }

  const selectedReports = reports.filter((report) => selectedIds.includes(report.id));
  const selectedDates = selectedReports.map((report) => report.occurred_on).sort();
  const statusCounts = analytics?.status_counts ?? [];
  const reviewCount = statusCounts
    .filter(({ status }) => status !== "published" && status !== "rejected")
    .reduce((total, item) => total + item.count, 0);
  const duplicateCandidateCount = statusCounts.find(({ status }) => status === "duplicate_candidate")?.count ?? 0;
  const dailyPeak = Math.max(1, ...(analytics?.daily_counts.map(({ count }) => count) ?? []));
  const formatDate = (value?: string) => value
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value))
    : "—";
  const formatTimestamp = (value: string) => new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(value));

  return (
    <main id="main-content" tabIndex={-1} className="moderation-page">
      <div className="shell moderation-shell">
        <TranslationNotice />
        <div className="moderation-heading">
          <span className="eyebrow">ScamShield LK · ScamRadar</span>
          <h1>{t("moderationTitle")}</h1>
          <p>{t("moderationIntro")}</p>
        </div>
        <div className="moderation-safety" role="note">
          <ShieldCheck size={19} aria-hidden="true" />
          <p>{t("moderationPrivacyNote")}</p>
        </div>

        {state === "loading" && <p className="moderation-state" role="status" aria-live="polite"><LoaderCircle size={18} className="spin" />{t("moderationLoading")}</p>}
        {state === "signin" && <section className="moderation-state" role="alert"><CircleAlert size={20} /><p>{t("moderationSignIn")}</p><Link className="button" href="/sign-in">{t("signIn")}</Link></section>}
        {state === "forbidden" && <section className="moderation-state" role="alert"><ShieldCheck size={20} /><p>{t("moderationForbidden")}</p></section>}
        {state === "unavailable" && <section className="moderation-state" role="alert"><CircleAlert size={20} /><p>{t("moderationUnavailable")}</p><button className="button button-secondary" onClick={() => void load()}>{t("retryAction")}</button></section>}

        {state === "ready" && <>
          {busy && <p className="moderation-state" role="status" aria-live="polite"><LoaderCircle size={18} className="spin" />{t("moderationSaving")}</p>}
          {notice && <p className="moderation-success" role="status" aria-live="polite"><Check size={17} />{notice}</p>}
          {actionError && <p className="moderation-error" role="alert">{t(actionError === "conflict" ? "moderationConflict" : actionError === "privacy_review" ? "moderationPrivacyReview" : actionError === "invalid" ? "moderationInvalid" : "moderationUnavailable")}</p>}
          {analytics && <section className="moderation-analytics" aria-labelledby="moderation-analytics-title">
            <div className="moderation-section-heading"><div><h2 id="moderation-analytics-title">{t("moderationAnalyticsTitle")}</h2><p>{t("moderationAnalyticsHint")}</p></div><span className="moderation-status">{t("moderationAnalyticsUpdated")} {formatTimestamp(analytics.generated_at)}</span></div>
            <div className="moderation-analytics-summary">
              <article><span>{t("moderationAnalyticsTotal")}</span><strong>{analytics.report_count}</strong></article>
              <article><span>{t("moderationAnalyticsOpen")}</span><strong>{reviewCount}</strong></article>
              <article><span>{t("moderationAnalyticsDuplicate")}</span><strong>{duplicateCandidateCount}</strong></article>
            </div>
            <div className="moderation-analytics-grid">
              <section aria-labelledby="moderation-category-counts-title"><h3 id="moderation-category-counts-title">{t("moderationAnalyticsCategory")}</h3>
                {analytics.category_counts.length === 0 ? <p>{t("moderationAnalyticsEmpty")}</p> : <ul>{analytics.category_counts.map((item) => <li key={item.category}><span>{t(categoryLabel[item.category])}</span><strong>{item.count}</strong></li>)}</ul>}
              </section>
              <section aria-labelledby="moderation-status-counts-title"><h3 id="moderation-status-counts-title">{t("moderationAnalyticsStatus")}</h3>
                {analytics.status_counts.length === 0 ? <p>{t("moderationAnalyticsEmpty")}</p> : <ul>{analytics.status_counts.map((item) => <li key={item.status}><span>{t(`moderationStatus_${item.status}` as MessageKey)}</span><strong>{item.count}</strong></li>)}</ul>}
              </section>
              <section className="moderation-analytics-trend" aria-labelledby="moderation-trend-title"><h3 id="moderation-trend-title">{t("moderationAnalyticsTrend")}</h3>
                <ol>{analytics.daily_counts.map((item) => <li key={item.day}><time dateTime={item.day}>{formatDate(item.day)}</time><progress className="moderation-analytics-track" max={dailyPeak} value={item.count} aria-label={formatDate(item.day)} /><strong>{item.count}</strong></li>)}</ol>
              </section>
            </div>
          </section>}
          <div className="moderation-layout">
            <section className="moderation-queue" aria-labelledby="queue-title">
              <div className="moderation-section-heading"><div><h2 id="queue-title">{t("moderationQueue")}</h2><p>{t("moderationQueueHint")}</p></div><span className="moderation-count">{reports.length}</span></div>
              {reports.length === 0 && <p className="moderation-empty">{t("moderationEmpty")}</p>}
              {reports.map((report) => <article className="moderation-report" id={`report-${report.id}`} key={report.id} tabIndex={-1}>
                <div className="moderation-report-top">
                  <span className="radar-category">{t(categoryLabel[report.category])}</span>
                  <span className="moderation-status">{t(`moderationStatus_${report.status}` as MessageKey)}</span>
                </div>
                <dl className="moderation-meta">
                  <div><dt>{t("moderationChannel")}</dt><dd>{t(`radarChannel_${report.encounter_channel}` as MessageKey)}</dd></div>
                  <div><dt>{t("moderationDistrict")}</dt><dd>{report.district ? report.district.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ") : t("radarNoDistrict")}</dd></div>
                  <div><dt>{t("moderationDate")}</dt><dd>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(report.occurred_on))}</dd></div>
                  <div><dt>{t("moderationLanguage")}</dt><dd>{t(report.language === "en" ? "localeEnglish" : report.language === "si" ? "localeSinhala" : "localeTamil")}</dd></div>
                  <div><dt>{t("moderationExpires")}</dt><dd>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(report.delete_at))}</dd></div>
                </dl>
                {report.description && <div className="moderation-private"><strong>{t("moderationPrivateDescription")}</strong>{hasLikelyPrivateData(report.description) && <p className="moderation-warning" role="status"><AlertTriangle size={15} aria-hidden="true" />{t("moderationPrivacyReview")}</p>}<p>{report.description}</p><button className="button button-secondary" type="button" disabled={busy} onClick={() => { setSummary(redactReportText(report.description ?? "", locale)); setConfirmed(false); setNotice(t("moderationRedactedDraftNotice")); }}>{t("moderationDraftFromReport")}</button></div>}
                {report.evidence_available && <div className="moderation-private"><button className="button button-secondary" type="button" onClick={() => void revealEvidence(report.id)}>{t("moderationEvidenceView")}</button>{evidenceUrls[report.id] && <>
                  {/* Private 60-second Supabase signed URL is shown only in this moderator view. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="moderation-evidence-preview" src={evidenceUrls[report.id]} alt={t("moderationEvidenceAlt")} referrerPolicy="no-referrer" />
                  <button className="button button-secondary" type="button" onClick={() => setEvidenceUrls((current) => { const next = { ...current }; delete next[report.id]; return next; })}>{t("moderationEvidenceHide")}</button></>}</div>}
                {report.possible_duplicate_ids.length > 0 && <aside className="moderation-safety" role="note">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <div><strong>{t("moderationDuplicateSuggestion")}</strong>
                    <p>{t("moderationDuplicateMethod")}</p>
                    <ul>{report.possible_duplicate_ids.map((id) => <li key={id}><a href={`#report-${id}`}>{t("moderationOpenCandidate")} · {id.slice(0, 8)}</a></li>)}</ul>
                  </div>
                </aside>}
                {report.follow_up_consent && report.follow_up_email && <p className="moderation-contact"><strong>{t("moderationContactConsented")}</strong> {report.follow_up_email}</p>}
                {report.status === "duplicate_candidate"
                  ? <p className="moderation-warning" role="note"><AlertTriangle size={15} aria-hidden="true" />{t("moderationDuplicateGroupingBlocked")}</p>
                  : <label className="moderation-select"><input type="checkbox" checked={selectedIds.includes(report.id)} onChange={() => toggleReport(report.id)} />{t("moderationSelectForAlert")}</label>}
                <label className="moderation-label">{t("moderationReason")}<select value={reason} onChange={(event) => setReason(event.target.value as ModerationReason | "")}><option value="">{t("moderationChooseReason")}</option>{(["routine_triage", "redaction_required", "possible_duplicate", "submission_policy", "summary_reviewed"] as const).map((code) => <option key={code} value={code}>{t(`moderationReason_${code}` as MessageKey)}</option>)}</select></label>
                <div className="moderation-actions">
                  <button className="button button-secondary" disabled={busy || (report.status !== "duplicate_candidate" && !reason.trim())} onClick={() => void decide(report.id, "triage", report.status === "duplicate_candidate" ? "duplicate_reviewed_distinct" : undefined)}>{t(report.status === "duplicate_candidate" ? "moderationResolveDuplicate" : "moderationMarkTriage")}</button>
                  <button className="button button-secondary" disabled={busy || !reason.trim()} onClick={() => void decide(report.id, "needs_redaction")}>{t("moderationNeedsRedaction")}</button>
                  <button className="button button-secondary" disabled={busy || !reason.trim()} onClick={() => void decide(report.id, "duplicate_candidate")}>{t("moderationMarkDuplicate")}</button>
                  <button className="button button-danger" disabled={busy || !reason.trim()} onClick={() => void decide(report.id, "rejected")}>{t("moderationReject")}</button>
                </div>
              </article>)}
            </section>

            <form className="moderation-publish" onSubmit={(event) => void publish(event)}>
              <div className="moderation-publish-icon"><AlertTriangle size={20} /></div>
              <h2>{t("moderationPublishTitle")}</h2>
              <p>{t("moderationPublishHint")}</p>
              <p className="moderation-selected">{t("moderationSelectedCount")}: <strong>{selectedIds.length}</strong></p>
              <label className="moderation-label">{t("reportCategory")}<select value={category} onChange={(event) => { setCategory(event.target.value as RadarCategory); setConfirmed(false); }}>{radarCategories.map((item) => <option key={item} value={item}>{t(categoryLabel[item])}</option>)}</select></label>
              <label className="moderation-label">{t("reportDistrict")}<select value={district} onChange={(event) => { setDistrict(event.target.value as RadarDistrict | ""); setConfirmed(false); }}><option value="">{t("radarAllDistricts")}</option>{radarDistricts.map((item) => <option key={item} value={item}>{item.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ")}</option>)}</select></label>
              <label className="moderation-label">{t("reportLanguage")}<select value={language} onChange={(event) => { setLanguage(event.target.value as "en" | "si" | "ta"); setConfirmed(false); }}><option value="en">{t("localeEnglish")}</option><option value="si">{t("localeSinhala")}</option><option value="ta">{t("localeTamil")}</option></select></label>
              <label className="moderation-label">{t("moderationPublicSummary")}<textarea value={summary} maxLength={500} rows={5} onChange={(event) => { setSummary(event.target.value); setConfirmed(false); }} required /></label>
              {hasLikelyPrivateData(summary) && <p className="moderation-error" role="status">{t("moderationPrivacyReview")}</p>}
              <label className="moderation-label">{t("moderationPublicationReason")}<select value={reason} onChange={(event) => setReason(event.target.value as ModerationReason | "")} required><option value="">{t("moderationChooseReason")}</option>{(["routine_triage", "redaction_required", "possible_duplicate", "submission_policy", "summary_reviewed"] as const).map((code) => <option key={code} value={code}>{t(`moderationReason_${code}` as MessageKey)}</option>)}</select></label>
              <section className="moderation-preview" aria-live="polite" aria-label={t("moderationPreview")}>
                <strong>{t("moderationPreview")}</strong>
                <p className="moderation-preview-meta">{t(categoryLabel[category])} · {district ? district.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ") : t("radarNoDistrict")}<br />{t("radarFirstSeen")}: {formatDate(selectedDates[0])} · {t("radarLastSeen")}: {formatDate(selectedDates.at(-1))}<br />{t("moderationSelectedCount")}: {selectedIds.length} · {t(language === "en" ? "localeEnglish" : language === "si" ? "localeSinhala" : "localeTamil")}</p>
                <p className="moderation-preview-summary">{summary.trim() || t("moderationPreviewEmpty")}</p>
              </section>
              <label className="moderation-select"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />{t("moderationConfirmText")}</label>
              <p className="moderation-warning"><Clock3 size={16} />{t("moderationRetentionReminder")}</p>
              <button className="button moderation-publish-button" disabled={busy || selectedIds.length < 3 || !summary.trim() || !reason || !confirmed}>{busy ? t("moderationSaving") : t("moderationPublishConfirm")}</button>
            </form>
          </div>
          <section className="moderation-public-alerts" aria-labelledby="published-alerts-title">
            <div className="moderation-section-heading">
              <div><h2 id="published-alerts-title">{t("moderationAlertsTitle")}</h2><p>{t("moderationAlertsHint")}</p></div>
              <span className="moderation-count">{alerts.length}</span>
            </div>
            {alerts.length === 0 && <p className="moderation-empty">{t("moderationAlertsEmpty")}</p>}
            {alerts.map((alert) => {
              const isSelected = selectedAlertId === alert.id;
              const draftChanged = alertSummary.trim() !== alert.public_summary;
              return <article className="moderation-report" key={alert.id}>
                <div className="moderation-report-top">
                  <span className="radar-category">{t(categoryLabel[alert.category])}</span>
                  <span className="moderation-status">{alert.report_count} {t("moderationAlertCountLabel")}</span>
                </div>
                <dl className="moderation-meta">
                  <div><dt>{t("moderationDistrict")}</dt><dd>{alert.district ? alert.district.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ") : t("radarNoDistrict")}</dd></div>
                  <div><dt>{t("radarFirstSeen")}</dt><dd>{formatDate(alert.first_seen)}</dd></div>
                  <div><dt>{t("radarLastSeen")}</dt><dd>{formatDate(alert.last_seen)}</dd></div>
                  <div><dt>{t("moderationLanguage")}</dt><dd>{t(alert.language === "en" ? "localeEnglish" : alert.language === "si" ? "localeSinhala" : "localeTamil")}</dd></div>
                </dl>
                <div className="moderation-private"><strong>{t("moderationAlertSummary")}</strong><p>{alert.public_summary}</p></div>
                <button
                  className="button button-secondary"
                  type="button"
                  aria-expanded={isSelected}
                  aria-controls={`alert-change-${alert.id}`}
                  disabled={busy}
                  onClick={() => {
                    setSelectedAlertId(alert.id);
                    setAlertSummary(alert.public_summary);
                    setAlertReason("");
                    setAlertConfirmed(false);
                  }}
                >{t("moderationAlertManage")}</button>
                {isSelected && <div className="moderation-alert-change" id={`alert-change-${alert.id}`}>
                  <label className="moderation-label">{t("moderationPublicSummary")}<textarea value={alertSummary} maxLength={500} rows={4} onChange={(event) => { setAlertSummary(event.target.value); setAlertConfirmed(false); }} /></label>
                  {hasLikelyPrivateData(alertSummary) && <p className="moderation-error" role="status">{t("moderationPrivacyReview")}</p>}
                  <section className="moderation-preview" aria-live="polite" aria-label={t("moderationPreview")}>
                    <strong>{t("moderationPreview")}</strong>
                    <p className="moderation-preview-summary">{alertSummary.trim() || t("moderationPreviewEmpty")}</p>
                  </section>
                  <label className="moderation-label">{t("moderationAlertReason")}<select value={alertReason} onChange={(event) => { setAlertReason(event.target.value as AlertManagementReason | ""); setAlertConfirmed(false); }} required><option value="">{t("moderationChooseReason")}</option>{(["verified_correction", "privacy_concern", "outdated_information", "other_policy"] as const).map((code) => <option key={code} value={code}>{t(`moderationAlertReason_${code}` as MessageKey)}</option>)}</select></label>
                  <label className="moderation-select"><input type="checkbox" checked={alertConfirmed} onChange={(event) => setAlertConfirmed(event.target.checked)} />{t("moderationAlertConfirm")}</label>
                  <div className="moderation-actions">
                    <button className="button button-secondary" type="button" disabled={busy || !draftChanged || !alertSummary.trim() || !alertReason || !alertConfirmed} onClick={() => void manageAlert("correct_summary")}>{t("moderationAlertCorrect")}</button>
                    <button className="button button-danger" type="button" disabled={busy || !alertReason || !alertConfirmed} onClick={() => void manageAlert("withdraw")}>{t("moderationAlertWithdraw")}</button>
                  </div>
                </div>}
              </article>;
            })}
          </section>
          <section className="moderation-public-alerts" aria-labelledby="moderation-audit-title">
            <div className="moderation-section-heading">
              <div><h2 id="moderation-audit-title">{t("moderationAuditTitle")}</h2><p>{t("moderationAuditHint")}</p></div>
              <span className="moderation-count">{auditEvents.length}</span>
            </div>
            {auditEvents.length === 0 ? <p className="moderation-empty">{t("moderationAuditEmpty")}</p> : auditEvents.map((event) => (
              <article className="moderation-report" key={`${event.kind}-${event.target_id}-${event.created_at}`}>
                <div className="moderation-report-top">
                  <span className="moderation-status">{t(event.kind === "report" ? "moderationAuditReport" : "moderationAuditAlert")}</span>
                  <time dateTime={event.created_at}>{formatTimestamp(event.created_at)}</time>
                </div>
                <dl className="moderation-meta">
                  <div><dt>{t("moderationAuditAction")}</dt><dd>{t(`moderationAuditAction_${event.action}` as MessageKey)}</dd></div>
                  <div><dt>{t("moderationAuditReason")}</dt><dd>{t(`moderationAuditReason_${event.reason}` as MessageKey)}</dd></div>
                  <div><dt>{t("moderationAuditState")}</dt><dd>{t(`moderationAuditStatus_${event.from_status}` as MessageKey)} → {t(`moderationAuditStatus_${event.to_status}` as MessageKey)}</dd></div>
                  <div><dt>{t("moderationAuditActor")}</dt><dd>{event.moderator_id.slice(0, 8)}</dd></div>
                </dl>
              </article>
            ))}
          </section>
        </>}
      </div>
    </main>
  );
}
