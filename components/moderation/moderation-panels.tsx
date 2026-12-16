"use client";

import { TrendingUp } from "lucide-react";
import { useState } from "react";
import type { AlertManagementAction, AlertManagementReason, ModerationAlert, ModerationAnalytics, ModerationAuditEvent, ModerationTrends } from "../../lib/api/moderation";
import { districtName } from "../../lib/i18n/district-names";
import type { MessageKey } from "../../messages/en";
import { moderationScreenCopy, type ModerationScreenCopy } from "../../messages/moderation";
import { useLocale } from "../localization/locale-provider";
import { Badge, Button, Card, CardHeader, Checkbox, EmptyState, Field, ProgressBar, Select, Textarea } from "../ui";
import { categoryLabel, fill, shortId } from "./moderation-shared";
import { hasLikelyName, hasLikelyPrivateData } from "./pii";

const alertReasons: AlertManagementReason[] = ["verified_correction", "privacy_concern", "outdated_information", "other_policy"];

function useFormatters() {
  const { locale } = useLocale();
  return {
    date: (value?: string) => value ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value)) : "—",
    timestamp: (value: string) => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" }).format(new Date(value)),
  };
}

const localeKey = (language: string): MessageKey => language === "en" ? "localeEnglish" : language === "si" ? "localeSinhala" : "localeTamil";

/** Published alerts: correct the public summary or withdraw the alert. */
export function AlertsPanel({ alerts, busy, onManage }: {
  alerts: ModerationAlert[];
  busy: boolean;
  onManage: (alert: ModerationAlert, action: AlertManagementAction, reason: AlertManagementReason, summary: string) => Promise<boolean>;
}) {
  const { locale, t } = useLocale();
  const text = moderationScreenCopy[locale];
  const format = useFormatters();
  const [openId, setOpenId] = useState<string | null>(null);
  const [summary, setSummary] = useState("");
  const [reason, setReason] = useState<AlertManagementReason | "">("");
  const [confirmed, setConfirmed] = useState(false);

  async function manage(alert: ModerationAlert, action: AlertManagementAction) {
    if (!reason || !confirmed) return;
    if (await onManage(alert, action, reason, summary)) {
      setOpenId(null);
      setReason("");
      setConfirmed(false);
    }
  }

  return (
    <section aria-labelledby="published-alerts-title">
      <CardHeader id="published-alerts-title" title={t("moderationAlertsTitle")} description={t("moderationAlertsHint")} trailing={<Badge size="sm">{alerts.length}</Badge>} />
      {alerts.length === 0 ? <EmptyState title={t("moderationAlertsEmpty")} /> : (
        <ul className="m-0 grid list-none gap-4 p-0">
          {alerts.map((alert) => {
            const open = openId === alert.id;
            const changed = summary.trim() !== alert.public_summary;
            return (
              <Card as="li" key={alert.id} className="grid gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="info" size="sm">{t(categoryLabel[alert.category])}</Badge>
                  <span className="font-label text-label-md text-on-surface-variant">{alert.report_count} {t("moderationAlertCountLabel")}</span>
                </div>
                <p className="m-0 text-body-md text-on-surface-variant">
                  {alert.district ? districtName(alert.district, locale) : t("radarNoDistrict")} · {t("radarFirstSeen")}: {format.date(alert.first_seen)} · {t("radarLastSeen")}: {format.date(alert.last_seen)} · {t(localeKey(alert.language))}
                </p>
                <p lang={alert.language} className="m-0 text-body-lg text-on-surface">{alert.public_summary}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="justify-self-start"
                  aria-expanded={open}
                  aria-controls={`alert-change-${alert.id}`}
                  disabled={busy}
                  onClick={() => { setOpenId(open ? null : alert.id); setSummary(alert.public_summary); setReason(""); setConfirmed(false); }}
                >
                  {t("moderationAlertManage")}
                </Button>
                {open && (
                  <div id={`alert-change-${alert.id}`} className="grid gap-3 rounded-xl bg-surface-container-low p-4">
                    <Field id={`alert-summary-${alert.id}`} label={t("moderationPublicSummary")} error={[hasLikelyPrivateData(summary) && t("moderationPrivacyReview"), hasLikelyName(summary) && text.nameWarning].filter(Boolean).join(" ") || undefined}>
                      {(props) => <Textarea {...props} rows={4} maxLength={500} value={summary} onChange={(event) => { setSummary(event.target.value); setConfirmed(false); }} />}
                    </Field>
                    <Field id={`alert-reason-${alert.id}`} label={t("moderationAlertReason")}>
                      {(props) => (
                        <Select {...props} value={reason} onChange={(event) => { setReason(event.target.value as AlertManagementReason | ""); setConfirmed(false); }}>
                          <option value="">{t("moderationChooseReason")}</option>
                          {alertReasons.map((code) => <option key={code} value={code}>{t(`moderationAlertReason_${code}` as MessageKey)}</option>)}
                        </Select>
                      )}
                    </Field>
                    <Checkbox id={`alert-confirm-${alert.id}`} label={t("moderationAlertConfirm")} checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" disabled={busy || !changed || !summary.trim() || !reason || !confirmed} onClick={() => void manage(alert, "correct_summary")}>{t("moderationAlertCorrect")}</Button>
                      <Button variant="destructive-outline" disabled={busy || !reason || !confirmed} onClick={() => void manage(alert, "withdraw")}>{t("moderationAlertWithdraw")}</Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Aggregate counts only; no report content. */
export function AnalyticsPanel({ analytics, trends }: { analytics: ModerationAnalytics | null; trends: ModerationTrends | null }) {
  const { locale, t } = useLocale();
  const format = useFormatters();
  if (!analytics) return <EmptyState title={t("moderationAnalyticsEmpty")} />;
  const statusCounts = analytics.status_counts;
  const open = statusCounts.filter(({ status }) => status !== "published" && status !== "rejected").reduce((sum, item) => sum + item.count, 0);
  const duplicates = statusCounts.find(({ status }) => status === "duplicate_candidate")?.count ?? 0;
  const categoryPeak = Math.max(1, ...analytics.category_counts.map(({ count }) => count));
  const dailyPeak = Math.max(1, ...analytics.daily_counts.map(({ count }) => count));
  const stats = [
    { label: t("moderationAnalyticsTotal"), value: analytics.report_count },
    { label: t("moderationAnalyticsOpen"), value: open },
    { label: t("moderationAnalyticsDuplicate"), value: duplicates },
  ];

  return (
    <section aria-labelledby="moderation-analytics-title" className="grid gap-4">
      <CardHeader id="moderation-analytics-title" title={t("moderationAnalyticsTitle")} description={t("moderationAnalyticsHint")}
        trailing={<span className="font-label text-label-md text-on-surface-variant">{t("moderationAnalyticsUpdated")} {format.timestamp(analytics.generated_at)}</span>} />
      <dl className="m-0 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} tone="muted" className="grid gap-1">
            <dt className="font-label text-label-lg text-on-surface-variant">{stat.label}</dt>
            <dd className="m-0 text-headline-md text-on-surface">{stat.value}</dd>
          </Card>
        ))}
      </dl>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card as="section" aria-labelledby="moderation-category-counts-title" className="grid gap-3">
          <h3 id="moderation-category-counts-title" className="m-0 text-title-lg text-on-surface">{t("moderationAnalyticsCategory")}</h3>
          {analytics.category_counts.length === 0 ? <p className="m-0 text-body-md text-on-surface-variant">{t("moderationAnalyticsEmpty")}</p>
            : analytics.category_counts.map((item) => (
              <ProgressBar key={item.category} id={`analytics-category-${item.category}`} label={t(categoryLabel[item.category])} value={item.count} max={categoryPeak} valueText={String(item.count)} />
            ))}
        </Card>
        <Card as="section" aria-labelledby="moderation-status-counts-title" className="grid gap-3">
          <h3 id="moderation-status-counts-title" className="m-0 text-title-lg text-on-surface">{t("moderationAnalyticsStatus")}</h3>
          {statusCounts.length === 0 ? <p className="m-0 text-body-md text-on-surface-variant">{t("moderationAnalyticsEmpty")}</p> : (
            <ul className="m-0 grid list-none gap-2 p-0">
              {statusCounts.map((item) => (
                <li key={item.status} className="flex items-center justify-between gap-3 border-b border-outline-variant pb-2 text-body-md">
                  <span className="text-on-surface">{t(`moderationStatus_${item.status}` as MessageKey)}</span>
                  <strong className="text-on-surface">{item.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Card as="section" aria-labelledby="moderation-trend-title" className="grid gap-3">
        <h3 id="moderation-trend-title" className="m-0 text-title-lg text-on-surface">{t("moderationAnalyticsTrend")}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {analytics.daily_counts.map((item) => (
            <ProgressBar key={item.day} id={`analytics-day-${item.day}`} label={<time dateTime={item.day}>{format.date(item.day)}</time>} value={item.count} max={dailyPeak} valueText={String(item.count)} />
          ))}
        </div>
      </Card>
      <PatternsCard trends={trends} locale={locale} />
    </section>
  );
}

function RisingBadge() {
  const { t } = useLocale();
  return (
    <Badge size="sm" tone="accent" icon={<TrendingUp size={14} aria-hidden="true" />}>{t("moderationTrendsRising")}</Badge>
  );
}

/** Emerging patterns: counts only, a 14-day window compared with the 14 days before it. */
function PatternsCard({ trends, locale }: { trends: ModerationTrends | null; locale: Parameters<typeof districtName>[1] }) {
  const { t } = useLocale();
  const format = useFormatters();
  return (
    <Card as="section" aria-labelledby="moderation-patterns-title" className="grid gap-3">
      <h3 id="moderation-patterns-title" className="m-0 text-title-lg text-on-surface">{t("moderationTrendsTitle")}</h3>
      {!trends ? <p className="m-0 text-body-md text-on-surface-variant">{t("moderationTrendsUnavailable")}</p> : (
        <>
          <p className="m-0 text-body-md text-on-surface-variant">
            {fill(t("moderationTrendsHint"), { from: format.date(trends.current_from), previous: format.date(trends.previous_from) })}
          </p>
          {trends.categories.length === 0 ? <p className="m-0 text-body-md text-on-surface-variant">{t("moderationAnalyticsEmpty")}</p> : (
            <table className="w-full border-collapse text-left text-body-md">
              <caption className="sr-only">{t("moderationTrendsCategoryCaption")}</caption>
              <thead>
                <tr className="border-b border-outline-variant font-label text-label-lg text-on-surface-variant">
                  <th scope="col" className="py-2 pr-3 font-medium">{t("moderationAnalyticsCategory")}</th>
                  <th scope="col" className="py-2 pr-3 font-medium">{t("moderationTrendsCurrent")}</th>
                  <th scope="col" className="py-2 pr-3 font-medium">{t("moderationTrendsPrevious")}</th>
                  <th scope="col" className="py-2 font-medium"><span className="sr-only">{t("moderationTrendsRising")}</span></th>
                </tr>
              </thead>
              <tbody>
                {trends.categories.map((item) => (
                  <tr key={item.category} className="border-b border-outline-variant">
                    <th scope="row" className="py-2 pr-3 font-normal text-on-surface">{t(categoryLabel[item.category])}</th>
                    <td className="py-2 pr-3 text-on-surface">{item.current}</td>
                    <td className="py-2 pr-3 text-on-surface-variant">{item.previous}</td>
                    <td className="py-2">{item.rising ? <RisingBadge /> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <h4 className="m-0 font-label text-label-lg text-on-surface">{t("moderationTrendsPatterns")}</h4>
          {trends.patterns.length === 0 ? <p className="m-0 text-body-md text-on-surface-variant">{t("moderationTrendsPatternsEmpty")}</p> : (
            <ul className="m-0 grid list-none gap-2 p-0">
              {trends.patterns.map((item) => (
                <li key={`${item.category}-${item.district}`} className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-2 text-body-md">
                  <span className="text-on-surface">{t(categoryLabel[item.category])} · {districtName(item.district, locale)}</span>
                  <span className="flex items-center gap-2 text-on-surface-variant">
                    {fill(t("moderationTrendsCounts"), { current: item.current, previous: item.previous })}
                    {item.rising ? <RisingBadge /> : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="m-0 text-body-sm text-on-surface-variant">{t("moderationTrendsNote")}</p>
        </>
      )}
    </Card>
  );
}

/** Full audit log: fixed codes, opaque reviewer IDs and timestamps only. */
export function AuditPanel({ events, text, reviewerId }: { events: ModerationAuditEvent[]; text: ModerationScreenCopy; reviewerId: string | null }) {
  const { t } = useLocale();
  const format = useFormatters();
  return (
    <section aria-labelledby="moderation-audit-title">
      <CardHeader id="moderation-audit-title" title={t("moderationAuditTitle")} description={t("moderationAuditHint")} trailing={<Badge size="sm">{events.length}</Badge>} />
      {events.length === 0 ? <EmptyState title={t("moderationAuditEmpty")} /> : (
        <div className="overflow-x-auto rounded-xl border border-outline-variant">
          <table className="w-full border-collapse text-left text-body-md">
            <thead className="bg-surface-container-low font-label text-label-md text-on-surface-variant">
              <tr>
                <th scope="col" className="px-4 py-3">{t("moderationAuditAction")}</th>
                <th scope="col" className="px-4 py-3">{text.colId}</th>
                <th scope="col" className="px-4 py-3">{t("moderationAuditState")}</th>
                <th scope="col" className="px-4 py-3">{t("moderationAuditReason")}</th>
                <th scope="col" className="px-4 py-3">{t("moderationAuditActor")}</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={`${event.kind}-${event.target_id}-${event.created_at}`} className="border-t border-outline-variant align-top">
                  <td className="px-4 py-3">
                    <span className="block text-on-surface">{t(`moderationAuditAction_${event.action}` as MessageKey)}</span>
                    <time dateTime={event.created_at} className="text-body-sm text-on-surface-variant">{format.timestamp(event.created_at)}</time>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block text-body-sm text-on-surface-variant">{t(event.kind === "report" ? "moderationAuditReport" : "moderationAuditAlert")}</span>
                    <span className="font-mono text-on-surface">{shortId(event.target_id)}</span>
                  </td>
                  <td className="px-4 py-3 text-on-surface">{t(`moderationAuditStatus_${event.from_status}` as MessageKey)} → {t(`moderationAuditStatus_${event.to_status}` as MessageKey)}</td>
                  <td className="px-4 py-3 text-on-surface">{t(`moderationAuditReason_${event.reason}` as MessageKey)}</td>
                  <td className="px-4 py-3 font-mono text-on-surface">{event.moderator_id === reviewerId ? text.actorYou : fill(text.actor, { id: shortId(event.moderator_id) })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
