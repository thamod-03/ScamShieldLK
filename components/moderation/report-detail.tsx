"use client";

import { useState } from "react";
import { AlertTriangle, BadgeCheck, Eye, EyeOff, FileText, History, Link2, Mail, Plus, X } from "lucide-react";
import type { ModerationAction, ModerationAuditEvent, ModerationReason, ModerationReport } from "../../lib/api/moderation";
import { districtName } from "../../lib/i18n/district-names";
import type { MessageKey } from "../../messages/en";
import type { ModerationScreenCopy } from "../../messages/moderation";
import { reportAccountCopy } from "../../messages/report-account";
import { useLocale } from "../localization/locale-provider";
import { Badge, Button, Card, Checkbox, Field, Select, Timeline } from "../ui";
import { categoryLabel, decisionReasons, fill, shortId, StatusBadge } from "./moderation-shared";
import { segmentPrivateText, type PiiType } from "./pii";

const PII_TYPES: PiiType[] = ["email", "phone", "number", "url", "name"];

export function ReportDetail({ report, text, auditEvents, reviewerId, evidenceUrl, inGroup, busy, linkCandidates, onDecide, onLinkDuplicate, onToggleGroup, onDraftSummary, onRevealEvidence, onHideEvidence, onOpenReport, canOpenReport }: {
  report: ModerationReport;
  text: ModerationScreenCopy;
  auditEvents: ModerationAuditEvent[];
  reviewerId: string | null;
  evidenceUrl: string | undefined;
  inGroup: boolean;
  busy: boolean;
  /** Other open reports in the same category, suggested duplicates first. */
  linkCandidates: ModerationReport[];
  onDecide: (action: ModerationAction, reason: ModerationReason) => void;
  onLinkDuplicate: (duplicateOf: string) => void;
  onToggleGroup: () => void;
  onDraftSummary: () => void;
  onRevealEvidence: () => void;
  onHideEvidence: () => void;
  onOpenReport: (id: string) => void;
  canOpenReport: (id: string) => boolean;
}) {
  const { locale, t } = useLocale();
  // Local display toggles only; never persisted (UI-13).
  const [masked, setMasked] = useState<Record<PiiType, boolean>>({ email: true, phone: true, number: true, url: true, name: true });
  const [reason, setReason] = useState<ModerationReason | "">("");
  const [linkTarget, setLinkTarget] = useState("");
  const [linkConfirmed, setLinkConfirmed] = useState(false);

  const segments = report.description ? segmentPrivateText(report.description) : [];
  const counts = PII_TYPES.reduce((acc, type) => ({ ...acc, [type]: segments.filter((segment) => segment.type === type).length }), {} as Record<PiiType, number>);
  const maskLabels: Record<PiiType, string> = { email: text.maskEmail, phone: text.maskPhone, number: text.maskNumber, url: text.maskUrl, name: text.maskName };
  const isDuplicate = report.status === "duplicate_candidate";
  const isTriaged = report.status === "triage";
  const isApproved = report.status === "approved_for_publication";
  const formatDate = (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));
  const formatTimestamp = (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" }).format(new Date(value));
  const reportEvents = auditEvents
    .filter((event) => event.kind === "report" && event.target_id === report.id)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  function decide(action: ModerationAction) {
    if (isDuplicate && action === "triage") {
      onDecide("triage", "duplicate_reviewed_distinct");
    } else if (reason) {
      onDecide(action, reason);
    }
    setReason("");
  }

  return (
    <Card as="section" aria-labelledby="report-detail-title" padding="lg" className="grid gap-5">
      <header className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="report-detail-title" tabIndex={-1} className="m-0 font-mono text-headline-sm text-on-surface">{shortId(report.id)}</h2>
          <StatusBadge status={report.status} label={t(`moderationStatus_${report.status}` as MessageKey)} />
        </div>
        <p className="m-0 text-body-md text-on-surface-variant">
          {t(categoryLabel[report.category])} · {report.district ? districtName(report.district, locale) : t("radarNoDistrict")} · {fill(text.submitted, { time: formatTimestamp(report.created_at) })}
        </p>
        <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2 text-body-md sm:grid-cols-4">
          <div><dt className="font-label text-label-md text-on-surface-variant">{t("moderationChannel")}</dt><dd className="m-0 text-on-surface">{t(`radarChannel_${report.encounter_channel}` as MessageKey)}</dd></div>
          <div><dt className="font-label text-label-md text-on-surface-variant">{t("moderationDate")}</dt><dd className="m-0 text-on-surface">{formatDate(report.occurred_on)}</dd></div>
          <div><dt className="font-label text-label-md text-on-surface-variant">{t("moderationLanguage")}</dt><dd className="m-0 text-on-surface">{t(report.language === "en" ? "localeEnglish" : report.language === "si" ? "localeSinhala" : "localeTamil")}</dd></div>
          <div><dt className="font-label text-label-md text-on-surface-variant">{t("moderationExpires")}</dt><dd className="m-0 text-on-surface">{formatDate(report.delete_at)}</dd></div>
          <div className="col-span-2">
            <dt className="font-label text-label-md text-on-surface-variant">{reportAccountCopy[locale].moderatorLinked}</dt>
            <dd className="m-0 break-all text-on-surface">{report.reporter_username ? `@${report.reporter_username}` : reportAccountCopy[locale].moderatorAnonymous}</dd>
          </div>
        </dl>
      </header>

      <section aria-labelledby="report-evidence-heading" className="rounded-xl border-2 border-error bg-error-container/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="report-evidence-heading" className="m-0 flex items-center gap-2 font-label text-label-lg text-on-error-container">
            <EyeOff size={16} aria-hidden="true" />{text.evidenceTitle}
          </h3>
          <Badge tone="danger" size="sm">{text.evidenceBadge}</Badge>
        </div>

        {report.description ? (
          <>
            <p lang={report.language} className="mt-3 mb-0 whitespace-pre-wrap text-body-lg text-on-surface">
              {segments.map((segment, index) => segment.type === null
                ? <span key={index}>{segment.text}</span>
                : masked[segment.type]
                  ? <mark key={index} className="rounded bg-on-surface px-1 font-label text-label-md text-surface">{text.removed[segment.type]}</mark>
                  : <mark key={index} className="rounded bg-error-container px-0.5 text-on-error-container underline decoration-error decoration-2">{segment.text}</mark>)}
            </p>
            {PII_TYPES.some((type) => counts[type] > 0) && (
              <fieldset className="m-0 mt-4 border-0 p-0">
                <legend className="mb-2 font-label text-label-md text-on-surface">{text.maskTitle}</legend>
                <div className="flex flex-wrap gap-2">
                  {PII_TYPES.filter((type) => counts[type] > 0).map((type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={masked[type]}
                      onClick={() => setMasked((current) => ({ ...current, [type]: !current[type] }))}
                      className="inline-flex min-h-touch items-center gap-1.5 rounded-full border border-outline bg-surface-container-lowest px-3 font-label text-label-md text-on-surface aria-pressed:border-on-surface aria-pressed:bg-on-surface aria-pressed:text-surface"
                    >
                      {masked[type] ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                      {fill(maskLabels[type], { count: counts[type] })}
                    </button>
                  ))}
                </div>
                <p className="mt-2 mb-0 text-body-sm text-on-surface-variant">{text.maskNote}</p>
              </fieldset>
            )}
            <Button variant="outline" size="sm" className="mt-4" icon={<FileText size={14} aria-hidden="true" />} disabled={busy} onClick={onDraftSummary}>
              {t("moderationDraftFromReport")}
            </Button>
          </>
        ) : (
          <p className="mt-3 mb-0 text-body-md text-on-surface-variant">{text.noDescription}</p>
        )}

        {report.evidence_available && (
          <div className="mt-4 grid gap-2">
            {evidenceUrl ? (
              <>
                {/* Private 60-second Supabase signed URL, shown only in this moderator view. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="max-h-96 w-auto max-w-full rounded-lg border border-outline" src={evidenceUrl} alt={t("moderationEvidenceAlt")} referrerPolicy="no-referrer" />
                <Button variant="outline" size="sm" className="justify-self-start" icon={<EyeOff size={14} aria-hidden="true" />} onClick={onHideEvidence}>{t("moderationEvidenceHide")}</Button>
              </>
            ) : (
              <Button variant="outline" size="sm" className="justify-self-start" icon={<Eye size={14} aria-hidden="true" />} onClick={onRevealEvidence}>{t("moderationEvidenceView")}</Button>
            )}
          </div>
        )}

        {report.follow_up_consent && report.follow_up_email && (
          <p className="mt-4 mb-0 flex flex-wrap items-center gap-2 text-body-md text-on-surface">
            <Mail size={16} aria-hidden="true" /><strong>{t("moderationContactConsented")}</strong> {report.follow_up_email}
          </p>
        )}
      </section>

      {report.possible_duplicate_ids.length > 0 && (
        <section aria-labelledby="report-duplicates-heading" className="rounded-xl bg-surface-container-low p-4">
          <h3 id="report-duplicates-heading" className="m-0 flex items-center gap-2 font-label text-label-lg text-on-surface">
            <AlertTriangle size={16} aria-hidden="true" />{t("moderationDuplicateSuggestion")}
          </h3>
          <p className="mt-1 mb-2 text-body-md text-on-surface-variant">{t("moderationDuplicateMethod")}</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {report.possible_duplicate_ids.map((id) => (
              <li key={id}>
                <Button variant="outline" size="sm" aria-label={fill(text.openCandidate, { id: shortId(id) })} disabled={!canOpenReport(id)} onClick={() => onOpenReport(id)}>
                  <span className="font-mono">{shortId(id)}</span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="report-decision-heading" className="grid gap-3">
        <h3 id="report-decision-heading" className="m-0 text-title-lg text-on-surface">{text.decisionTitle}</h3>
        {isDuplicate ? (
          <p className="m-0 flex items-start gap-2 text-body-md text-on-surface-variant"><AlertTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />{t("moderationDuplicateGroupingBlocked")}</p>
        ) : (
          <Button
            variant={inGroup ? "outline" : "soft"}
            className="justify-self-start"
            icon={inGroup ? <X size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            aria-pressed={inGroup}
            disabled={busy}
            onClick={onToggleGroup}
          >
            {inGroup ? text.groupRemove : text.groupAdd}
          </Button>
        )}
        <Field id="report-decision-reason" label={t("moderationReason")}>
          {(props) => (
            <Select {...props} value={reason} disabled={busy} onChange={(event) => setReason(event.target.value as ModerationReason | "")}>
              <option value="">{t("moderationChooseReason")}</option>
              {decisionReasons.map((code) => <option key={code} value={code}>{t(`moderationReason_${code}` as MessageKey)}</option>)}
            </Select>
          )}
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={busy || (!isDuplicate && !reason)} onClick={() => decide("triage")}>
            {t(isDuplicate ? "moderationResolveDuplicate" : "moderationMarkTriage")}
          </Button>
          <Button variant="outline" disabled={busy || !reason} onClick={() => decide("needs_redaction")}>{text.requestEdits}</Button>
          <Button variant="outline" disabled={busy || !reason} onClick={() => decide("duplicate_candidate")}>{t("moderationMarkDuplicate")}</Button>
          <Button variant="destructive-outline" disabled={busy || !reason} onClick={() => decide("rejected")}>{t("moderationReject")}</Button>
        </div>
      </section>

      <section aria-labelledby="report-approve-heading" className="grid gap-2 rounded-xl bg-surface-container-low p-4">
        <h3 id="report-approve-heading" className="m-0 flex items-center gap-2 font-label text-label-lg text-on-surface">
          <BadgeCheck size={16} aria-hidden="true" />{text.approve}
        </h3>
        {isApproved ? (
          <p className="m-0 text-body-md text-on-surface-variant">{text.approvedNote}</p>
        ) : (
          <>
            <p id="report-approve-hint" className="m-0 text-body-md text-on-surface-variant">{isTriaged ? text.approveHint : text.approveNeedsTriage}</p>
            <Button
              variant="soft"
              className="justify-self-start"
              icon={<BadgeCheck size={16} aria-hidden="true" />}
              aria-describedby="report-approve-hint"
              disabled={busy || !isTriaged}
              onClick={() => onDecide("approved_for_publication", "summary_reviewed")}
            >
              {text.approve}
            </Button>
          </>
        )}
      </section>

      <section aria-labelledby="report-link-heading" className="grid gap-3 rounded-xl border border-outline-variant p-4">
        <h3 id="report-link-heading" className="m-0 flex items-center gap-2 font-label text-label-lg text-on-surface">
          <Link2 size={16} aria-hidden="true" />{text.linkTitle}
        </h3>
        <p className="m-0 text-body-md text-on-surface-variant">{text.linkHint}</p>
        {linkCandidates.length === 0 ? (
          <p className="m-0 text-body-md text-on-surface-variant">{text.linkNone}</p>
        ) : (
          <>
            <Field id="report-link-target" label={text.linkTarget}>
              {(props) => (
                <Select {...props} value={linkTarget} disabled={busy} onChange={(event) => { setLinkTarget(event.target.value); setLinkConfirmed(false); }}>
                  <option value="">{text.linkChoose}</option>
                  {linkCandidates.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {shortId(candidate.id)} · {formatDate(candidate.occurred_on)} · {candidate.district ? districtName(candidate.district, locale) : t("radarNoDistrict")}
                      {report.possible_duplicate_ids.includes(candidate.id) ? ` (${text.linkSuggested})` : ""}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Checkbox
              id="report-link-confirm"
              label={text.linkConfirm}
              checked={linkConfirmed}
              disabled={busy || !linkTarget}
              onChange={(event) => setLinkConfirmed(event.target.checked)}
            />
            <Button
              variant="destructive-outline"
              className="justify-self-start"
              icon={<Link2 size={16} aria-hidden="true" />}
              disabled={busy || !linkTarget || !linkConfirmed}
              onClick={() => onLinkDuplicate(linkTarget)}
            >
              {text.linkAction}
            </Button>
          </>
        )}
      </section>

      <section aria-labelledby="report-timeline-heading">
        <h3 id="report-timeline-heading" className="m-0 mb-3 flex items-center gap-2 text-title-lg text-on-surface">
          <History size={18} aria-hidden="true" />{text.timelineTitle}
        </h3>
        {reportEvents.length === 0 ? (
          <p className="m-0 text-body-md text-on-surface-variant">{text.timelineEmpty}</p>
        ) : (
          <Timeline
            label={text.timelineTitle}
            items={reportEvents.map((event) => ({
              id: `${event.created_at}-${event.action}`,
              dateTime: event.created_at,
              time: formatTimestamp(event.created_at),
              title: t(`moderationAuditAction_${event.action}` as MessageKey),
              detail: `${t(`moderationAuditStatus_${event.from_status}` as MessageKey)} → ${t(`moderationAuditStatus_${event.to_status}` as MessageKey)} · ${t(`moderationAuditReason_${event.reason}` as MessageKey)} · ${event.moderator_id === reviewerId ? text.actorYou : fill(text.actor, { id: shortId(event.moderator_id) })}`,
            }))}
          />
        )}
      </section>
    </Card>
  );
}
