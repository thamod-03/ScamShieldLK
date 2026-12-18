"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { CircleCheck, Clock3, Flag, Inbox, SearchCheck } from "lucide-react";
import { loadMyReports, type MyReport, type MyReportStatus } from "../../lib/api/radar";
import { createClient } from "../../lib/supabase/client";
import { reportAccountCopy } from "../../messages/report-account";
import type { MessageKey } from "../../messages/en";
import { useLocale } from "../localization/locale-provider";
import { Badge, Button, Card, StatusMessage, type BadgeTone } from "../ui";

const statusStyle: Record<MyReportStatus, { tone: BadgeTone; icon: ReactNode }> = {
  received: { tone: "neutral", icon: <Inbox size={14} aria-hidden="true" /> },
  in_review: { tone: "info", icon: <SearchCheck size={14} aria-hidden="true" /> },
  included_in_alert: { tone: "success", icon: <CircleCheck size={14} aria-hidden="true" /> },
  closed: { tone: "neutral", icon: <Clock3 size={14} aria-hidden="true" /> },
};

/**
 * Status of reports the person chose to link to their account (RW-06). Only status and dates
 * come from the API; the report text never leaves the moderation workspace.
 */
export function MyReportsSection() {
  const { locale, t } = useLocale();
  const copy = reportAccountCopy[locale];
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [reports, setReports] = useState<MyReport[]>([]);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const { data } = await createClient()?.auth.getSession() ?? { data: { session: null } };
      const token = data.session?.access_token;
      if (!token) throw new Error("signed_out");
      setReports(await loadMyReports(token));
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => { active = false; };
  }, [load]);

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Asia/Colombo" }).format(new Date(value));

  return (
    <Card as="section" aria-labelledby="account-reports-heading" padding="lg" className="grid gap-4">
      <h2 id="account-reports-heading" className="m-0 flex items-center gap-2 text-title-lg text-on-surface">
        <Flag size={20} aria-hidden="true" className="text-primary-container" />{copy.myReportsTitle}
      </h2>
      <p className="m-0 text-body-md text-on-surface-variant">{copy.myReportsIntro}</p>
      {state === "loading" && <StatusMessage state="loading">{copy.myReportsLoading}</StatusMessage>}
      {state === "error" && (
        <StatusMessage state="error" action={<Button variant="outline" size="sm" onClick={() => void load()}>{t("retryAction")}</Button>}>
          {copy.myReportsUnavailable}
        </StatusMessage>
      )}
      {state === "ready" && reports.length === 0 && <StatusMessage state="info">{copy.myReportsEmpty}</StatusMessage>}
      {state === "ready" && reports.length > 0 && (
        <ul className="m-0 grid list-none gap-3 p-0">
          {reports.map((report) => {
            const status = copy.status[report.status];
            return (
              <li key={report.id} className="grid gap-1 rounded-xl border border-outline-variant p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-label text-label-lg text-on-surface">{t(`radarCategory_${report.category}` as MessageKey)}</span>
                  <Badge tone={statusStyle[report.status].tone} icon={statusStyle[report.status].icon} size="sm">{status.label}</Badge>
                </div>
                <p className="m-0 text-body-md text-on-surface-variant">{status.hint}</p>
                <p className="m-0 text-body-md text-on-surface-variant">
                  {copy.myReportsSubmitted.replace("{date}", formatDate(report.submitted_at))}
                  {" · "}
                  {copy.myReportsDeletes.replace("{date}", formatDate(report.delete_at))}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
