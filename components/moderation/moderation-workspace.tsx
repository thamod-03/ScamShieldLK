"use client";

import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { BarChart3, Globe, History, Inbox, Search, ShieldCheck } from "lucide-react";
import { createClient } from "../../lib/supabase/client";
import {
  decideModerationReport,
  getModerationAnalytics,
  getModerationTrends,
  getModerationAlerts,
  getModerationAudit,
  getModerationQueue,
  getModerationEvidenceUrl,
  linkDuplicateReport,
  manageModeratedAlert,
  publishModeratedAlert,
  type AlertManagementAction,
  type AlertManagementReason,
  type ModerationAlert,
  type ModerationAnalytics,
  type ModerationTrends,
  type ModerationAuditEvent,
  type ModerationAction,
  type ModerationReason,
  type ModerationReport,
} from "../../lib/api/moderation";
import { radarCategories, radarDistricts, type RadarCategory, type RadarDistrict } from "../../lib/api/radar";
import { districtName } from "../../lib/i18n/district-names";
import { cn } from "../../lib/cn";
import type { MessageKey } from "../../messages/en";
import { moderationScreenCopy } from "../../messages/moderation";
import { useLocale } from "../localization/locale-provider";
import { TranslationNotice } from "../localization/translation-notice";
import { Callout, Field, Input, LinkButton, Button, PageHeader, Select, StatusMessage, TabPanel, Tabs, ToggleGroup, EmptyState } from "../ui";
import { AlertsPanel, AnalyticsPanel, AuditPanel } from "./moderation-panels";
import { categoryLabel, fill, queueStatuses, shortId, StatusBadge, type QueueStatus } from "./moderation-shared";
import { PublicationPanel, type PublicationDraft } from "./publication-panel";
import { redactPrivateText } from "./pii";
import { ReportDetail } from "./report-detail";

type State = "loading" | "ready" | "signin" | "forbidden" | "unavailable";
type ActionError = "conflict" | "invalid" | "privacy_review" | "unavailable" | null;
type Section = "queue" | "alerts" | "analytics" | "audit";
type Reviewer = { id: string; email: string | null };

const RECEIVED_PRESETS = ["7", "30", "90"] as const;
type ReceivedPreset = typeof RECEIVED_PRESETS[number] | "";

/** The Sri Lanka calendar date `days` days ago, as YYYY-MM-DD. */
function colomboDateDaysAgo(days: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date(Date.now() - days * 86_400_000));
}

const errorKey: Record<Exclude<ActionError, null>, MessageKey> = {
  conflict: "moderationConflict",
  privacy_review: "moderationPrivacyReview",
  invalid: "moderationInvalid",
  unavailable: "moderationUnavailable",
};

function toActionError(code: string): Exclude<ActionError, null> {
  return code === "conflict" || code === "privacy_review" || code === "invalid" ? code : "unavailable";
}

export function ModerationWorkspace() {
  const { locale, t } = useLocale();
  const text = moderationScreenCopy[locale];
  const [state, setState] = useState<State>("loading");
  const [reviewer, setReviewer] = useState<Reviewer | null>(null);
  const [section, setSection] = useState<Section>("queue");
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [alerts, setAlerts] = useState<ModerationAlert[]>([]);
  const [analytics, setAnalytics] = useState<ModerationAnalytics | null>(null);
  const [trends, setTrends] = useState<ModerationTrends | null>(null);
  const [auditEvents, setAuditEvents] = useState<ModerationAuditEvent[]>([]);
  const [statusFilter, setStatusFilter] = useState<QueueStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<RadarCategory | "">("");
  const [districtFilter, setDistrictFilter] = useState<RadarDistrict | "">("");
  const [query, setQuery] = useState("");
  const [receivedPreset, setReceivedPreset] = useState<ReceivedPreset>("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draft, setDraft] = useState<PublicationDraft>({ category: "other", district: "", language: locale, summary: "", reason: "", confirmed: false });
  const [actionError, setActionError] = useState<ActionError>(null);
  // Overrides the generic message for a specific action's conflict.
  const [actionErrorText, setActionErrorText] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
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
    // D7: the email is shown only to the signed-in moderator; others are shown as short opaque IDs.
    setReviewer({ id: session.user.id, email: session.user.email ?? null });
    try {
      const [nextReports, nextAlerts, nextAudit, nextAnalytics, nextTrends] = await Promise.all([
        getModerationQueue(session.access_token, receivedPreset ? colomboDateDaysAgo(Number(receivedPreset)) : undefined),
        getModerationAlerts(session.access_token),
        getModerationAudit(session.access_token),
        getModerationAnalytics(session.access_token),
        // Trends are a helper view; if they fail the rest of the workspace still loads.
        getModerationTrends(session.access_token).catch(() => null),
      ]);
      setReports(nextReports);
      setAlerts(nextAlerts);
      setAuditEvents(nextAudit);
      setAnalytics(nextAnalytics);
      setTrends(nextTrends);
      setSelectedIds((current) => current.filter((id) => nextReports.some((report) => report.id === id && report.status !== "duplicate_candidate")));
      setActiveId((current) => current && nextReports.some((report) => report.id === current) ? current : nextReports[0]?.id ?? null);
      setState("ready");
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "unavailable";
      setState(code === "sign_in" ? "signin" : code === "forbidden" ? "forbidden" : "unavailable");
    }
  }, [receivedPreset]);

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

  /** Shared error handling for every write. Returns true on success. */
  async function run(write: (token: string) => Promise<unknown>, successNotice: string, conflictText = ""): Promise<boolean> {
    setBusy(true);
    setActionError(null);
    setActionErrorText("");
    setNotice("");
    try {
      await write(await tokenOrFail());
      setNotice(successNotice);
      await load();
      return true;
    } catch (caught) {
      const code = caught instanceof Error ? caught.message : "unavailable";
      if (code === "sign_in") { setState("signin"); return false; }
      if (code === "forbidden") { setState("forbidden"); return false; }
      if (code === "conflict") {
        setDraft((current) => ({ ...current, confirmed: false }));
        await load();
      }
      setActionError(toActionError(code));
      if (code === "conflict" && conflictText) setActionErrorText(conflictText);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function revealEvidence(reportId: string) {
    try {
      const url = await getModerationEvidenceUrl(await tokenOrFail(), reportId);
      setEvidenceUrls((current) => ({ ...current, [reportId]: url }));
      // The signed URL lasts 60 seconds; hide the image before it expires.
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

  function hideEvidence(reportId: string) {
    setEvidenceUrls((current) => {
      const next = { ...current };
      delete next[reportId];
      return next;
    });
  }

  async function decide(reportId: string, action: ModerationAction, reason: ModerationReason) {
    const saved = await run((token) => decideModerationReport(token, reportId, action, reason), t("moderationDecisionSaved"));
    if (saved && action === "duplicate_candidate") {
      setSelectedIds((current) => current.filter((id) => id !== reportId));
      setDraft((current) => ({ ...current, confirmed: false }));
    }
  }

  async function linkDuplicate(reportId: string, duplicateOf: string) {
    const saved = await run((token) => linkDuplicateReport(token, reportId, duplicateOf), text.linkDone, text.linkConflict);
    if (saved) {
      setSelectedIds((current) => current.filter((id) => id !== reportId));
      setDraft((current) => ({ ...current, confirmed: false }));
    }
  }

  async function publish() {
    const selected = reports.filter((report) => selectedIds.includes(report.id));
    const dates = selected.map((report) => report.occurred_on).sort();
    const saved = await run((token) => publishModeratedAlert(token, {
      report_ids: selectedIds,
      category: draft.category,
      district: draft.district || null,
      first_seen: dates[0] ?? "",
      last_seen: dates.at(-1) ?? "",
      language: draft.language,
      public_summary: draft.summary,
      reason: draft.reason as ModerationReason,
      confirm_publication: true,
    }), t("moderationPublished"));
    if (saved) {
      setSelectedIds([]);
      setDraft((current) => ({ ...current, summary: "", reason: "", confirmed: false }));
    }
  }

  function manageAlert(alert: ModerationAlert, action: AlertManagementAction, reason: AlertManagementReason, summary: string) {
    return run(
      (token) => manageModeratedAlert(token, alert.id, alert.last_reviewed_at, action, reason, action === "correct_summary" ? summary : undefined),
      t(action === "withdraw" ? "moderationAlertWithdrawn" : "moderationAlertCorrected"),
    );
  }

  function toggleGroup(id: string) {
    setDraft((current) => ({ ...current, confirmed: false }));
    setSelectedIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : current.length < 50 ? [...current, id] : current);
  }

  function draftFromReport(report: ModerationReport) {
    setDraft((current) => ({
      ...current,
      summary: redactPrivateText(report.description ?? "", text.removed),
      language: report.language,
      confirmed: false,
    }));
    setNotice(t("moderationRedactedDraftNotice"));
  }

  function openReport(id: string) {
    setStatusFilter("all");
    setCategoryFilter("");
    setDistrictFilter("");
    setQuery("");
    setActiveId(id);
    window.requestAnimationFrame(() => document.getElementById("report-detail-title")?.focus());
  }

  const formatDate = (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const report of reports) counts[report.status] = (counts[report.status] ?? 0) + 1;
    return counts;
  }, [reports]);

  const needle = query.trim().toLowerCase();
  const visibleReports = reports.filter((report) => {
    if (statusFilter !== "all" && report.status !== statusFilter) return false;
    if (categoryFilter && report.category !== categoryFilter) return false;
    if (districtFilter && report.district !== districtFilter) return false;
    if (!needle) return true;
    const haystack = [
      report.id,
      t(categoryLabel[report.category]),
      report.district ? districtName(report.district, locale) : t("radarNoDistrict"),
      report.occurred_on,
      formatDate(report.occurred_on),
    ].join(" ").toLowerCase();
    return haystack.includes(needle);
  });
  const activeReport = reports.find((report) => report.id === activeId) ?? null;
  const linkCandidates = activeReport
    ? reports
      .filter((report) => report.id !== activeReport.id && report.category === activeReport.category)
      .sort((a, b) => Number(activeReport.possible_duplicate_ids.includes(b.id)) - Number(activeReport.possible_duplicate_ids.includes(a.id)) ||
        a.occurred_on.localeCompare(b.occurred_on))
    : [];
  const selectedReports = reports.filter((report) => selectedIds.includes(report.id));

  function handleRowKeys(event: KeyboardEvent<HTMLTableSectionElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-report-row]"));
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    event.preventDefault();
    const next = buttons[Math.min(buttons.length - 1, Math.max(0, index + (event.key === "ArrowDown" ? 1 : -1)))];
    next.focus();
    setActiveId(next.dataset.reportRow ?? null);
  }

  const tabs = [
    { id: "queue" as const, label: `${text.tabQueue} (${reports.length})`, icon: <Inbox size={16} aria-hidden="true" /> },
    { id: "alerts" as const, label: `${text.tabAlerts} (${alerts.length})`, icon: <Globe size={16} aria-hidden="true" /> },
    { id: "analytics" as const, label: text.tabAnalytics, icon: <BarChart3 size={16} aria-hidden="true" /> },
    { id: "audit" as const, label: text.tabAudit, icon: <History size={16} aria-hidden="true" /> },
  ];

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-10">
        <TranslationNotice />
        <PageHeader
          eyebrow="ScamRadar"
          eyebrowIcon={<ShieldCheck size={16} aria-hidden="true" />}
          title={t("moderationTitle")}
          intro={t("moderationIntro")}
          actions={reviewer?.email ? (
            <div className="grid max-w-xs gap-1 text-right">
              <p className="m-0 font-label text-label-lg text-on-surface">{fill(text.reviewer, { email: reviewer.email })}</p>
              <p className="m-0 text-body-sm text-on-surface-variant">{text.reviewerNote}</p>
            </div>
          ) : undefined}
        />
        <Callout tone="restricted" className="mb-6">{t("moderationPrivacyNote")}</Callout>

        {state === "loading" && <StatusMessage state="loading">{t("moderationLoading")}</StatusMessage>}
        {state === "signin" && <StatusMessage state="error" action={<LinkButton href="/sign-in" size="sm">{t("signIn")}</LinkButton>}>{t("moderationSignIn")}</StatusMessage>}
        {state === "forbidden" && <StatusMessage state="error">{t("moderationForbidden")}</StatusMessage>}
        {state === "unavailable" && <StatusMessage state="error" action={<Button variant="outline" size="sm" onClick={() => void load()}>{t("retryAction")}</Button>}>{t("moderationUnavailable")}</StatusMessage>}

        {state === "ready" && (
          <>
            <div className="mb-4 grid gap-2" aria-live="polite">
              {busy && <StatusMessage state="loading">{t("moderationSaving")}</StatusMessage>}
              {notice && <StatusMessage state="success">{notice}</StatusMessage>}
              {actionError && <StatusMessage state="error">{actionErrorText || t(errorKey[actionError])}</StatusMessage>}
            </div>

            <Tabs idBase="moderation" label={text.sectionsLabel} items={tabs} value={section} onChange={setSection} className="mb-6" />

            <TabPanel idBase="moderation" id="queue" value={section} className="grid gap-6">
              <section aria-labelledby="queue-title" className="grid gap-4">
                <div>
                  <h2 id="queue-title" className="m-0 text-headline-sm text-on-surface">{t("moderationQueue")}</h2>
                  <p className="mt-1 mb-0 text-body-md text-on-surface-variant">{t("moderationQueueHint")}</p>
                </div>
                <ToggleGroup
                  name="moderation-status"
                  legend={text.statusFilter}
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: "all" as const, label: `${text.statusAll} (${reports.length})` },
                    ...queueStatuses.map((status) => ({ value: status, label: `${t(`moderationStatus_${status}` as MessageKey)} (${statusCounts[status] ?? 0})` })),
                  ]}
                />
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
                  <Field id="moderation-search" label={text.search}>
                    {(props) => (
                      <div className="relative">
                        <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-on-surface-variant" />
                        <Input {...props} type="search" className="pl-10" value={query} onChange={(event) => setQuery(event.target.value)} />
                      </div>
                    )}
                  </Field>
                  <Field id="moderation-category" label={t("radarFilterCategory")}>
                    {(props) => (
                      <Select {...props} value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as RadarCategory | "")}>
                        <option value="">{t("radarAllCategories")}</option>
                        {radarCategories.map((item) => <option key={item} value={item}>{t(categoryLabel[item])}</option>)}
                      </Select>
                    )}
                  </Field>
                  <Field id="moderation-district" label={t("radarFilterDistrict")}>
                    {(props) => (
                      <Select {...props} value={districtFilter} onChange={(event) => setDistrictFilter(event.target.value as RadarDistrict | "")}>
                        <option value="">{t("radarAllDistricts")}</option>
                        {radarDistricts.map((item) => <option key={item} value={item}>{districtName(item, locale)}</option>)}
                      </Select>
                    )}
                  </Field>
                  {/* Server-side: the queue is reloaded with only reports received since that date. */}
                  <Field id="moderation-received" label={text.receivedFilter}>
                    {(props) => (
                      <Select {...props} value={receivedPreset} disabled={busy} onChange={(event) => setReceivedPreset(event.target.value as ReceivedPreset)}>
                        <option value="">{text.receivedAny}</option>
                        {RECEIVED_PRESETS.map((days) => <option key={days} value={days}>{fill(text.receivedLast, { days })}</option>)}
                      </Select>
                    )}
                  </Field>
                </div>
              </section>

              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
                <div className="grid gap-2">
                  <p className="m-0 text-body-sm text-on-surface-variant" aria-live="polite">{fill(text.showing, { shown: visibleReports.length, total: reports.length })}</p>
                  {reports.length === 0 ? <EmptyState title={t("moderationEmpty")} /> : visibleReports.length === 0 ? <EmptyState title={text.noMatch} /> : (
                    <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
                      <table className="w-full border-collapse text-left text-body-md">
                        <caption className="sr-only">{t("moderationQueue")}</caption>
                        <thead className="bg-surface-container-low font-label text-label-md text-on-surface-variant">
                          <tr>
                            <th scope="col" className="px-3 py-3">{text.colId}</th>
                            <th scope="col" className="px-3 py-3">{text.colCategory}</th>
                            <th scope="col" className="px-3 py-3">{text.colDistrict}</th>
                            <th scope="col" className="px-3 py-3">{text.colDate}</th>
                            <th scope="col" className="px-3 py-3">{text.colStatus}</th>
                          </tr>
                        </thead>
                        <tbody onKeyDown={handleRowKeys}>
                          {visibleReports.map((report) => {
                            const active = report.id === activeId;
                            return (
                              <tr key={report.id} className={cn("border-t border-outline-variant", active && "bg-secondary-container/40")}>
                                <td className="px-1 py-1">
                                  <button
                                    type="button"
                                    data-report-row={report.id}
                                    aria-current={active ? "true" : undefined}
                                    aria-label={fill(text.openReport, { id: shortId(report.id) })}
                                    onClick={() => setActiveId(report.id)}
                                    className={cn(
                                      "min-h-touch rounded-lg px-2 font-mono text-label-lg text-primary-container underline-offset-2 hover:underline",
                                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container",
                                      active && "font-bold",
                                    )}
                                  >
                                    {shortId(report.id)}
                                    {selectedIds.includes(report.id) && <span aria-hidden="true"> •</span>}
                                  </button>
                                </td>
                                <td className="px-3 py-2 text-on-surface">{t(categoryLabel[report.category])}</td>
                                <td className="px-3 py-2 text-on-surface">{report.district ? districtName(report.district, locale) : t("radarNoDistrict")}</td>
                                <td className="px-3 py-2 whitespace-nowrap text-on-surface">{formatDate(report.occurred_on)}</td>
                                <td className="px-3 py-2"><StatusBadge status={report.status} label={t(`moderationStatus_${report.status}` as MessageKey)} /></td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {activeReport ? (
                  <ReportDetail
                    key={activeReport.id}
                    report={activeReport}
                    text={text}
                    auditEvents={auditEvents}
                    reviewerId={reviewer?.id ?? null}
                    evidenceUrl={evidenceUrls[activeReport.id]}
                    inGroup={selectedIds.includes(activeReport.id)}
                    busy={busy}
                    linkCandidates={linkCandidates}
                    onDecide={(action, reason) => void decide(activeReport.id, action, reason)}
                    onLinkDuplicate={(duplicateOf) => void linkDuplicate(activeReport.id, duplicateOf)}
                    onToggleGroup={() => toggleGroup(activeReport.id)}
                    onDraftSummary={() => draftFromReport(activeReport)}
                    onRevealEvidence={() => void revealEvidence(activeReport.id)}
                    onHideEvidence={() => hideEvidence(activeReport.id)}
                    onOpenReport={openReport}
                    canOpenReport={(id) => reports.some((report) => report.id === id)}
                  />
                ) : reports.length > 0 && <EmptyState title={text.selectPrompt} />}
              </div>

              <PublicationPanel
                text={text}
                draft={draft}
                selected={selectedReports}
                busy={busy}
                onChange={(next) => setDraft((current) => ({ ...current, ...next }))}
                onRemove={toggleGroup}
                onPublish={() => void publish()}
              />
            </TabPanel>

            <TabPanel idBase="moderation" id="alerts" value={section}>
              <AlertsPanel alerts={alerts} busy={busy} onManage={manageAlert} />
            </TabPanel>
            <TabPanel idBase="moderation" id="analytics" value={section}>
              <AnalyticsPanel analytics={analytics} trends={trends} />
            </TabPanel>
            <TabPanel idBase="moderation" id="audit" value={section}>
              <AuditPanel events={auditEvents} text={text} reviewerId={reviewer?.id ?? null} />
            </TabPanel>
          </>
        )}
      </div>
    </main>
  );
}
