import { radarCategories, radarChannels, radarDistricts, type RadarCategory, type RadarChannel, type RadarDistrict, type RadarLocale } from "./radar";

export type ModerationAction = "triage" | "needs_redaction" | "duplicate_candidate" | "rejected" | "approved_for_publication";
export type ModerationReason = "routine_triage" | "redaction_required" | "possible_duplicate" | "submission_policy" | "summary_reviewed" | "duplicate_reviewed_distinct";
export type AlertManagementAction = "correct_summary" | "withdraw";
export type AlertManagementReason = "verified_correction" | "privacy_concern" | "outdated_information" | "other_policy";
export type ModerationReport = {
  id: string;
  category: RadarCategory;
  encounter_channel: string;
  district: RadarDistrict | null;
  occurred_on: string;
  language: RadarLocale;
  description: string | null;
  follow_up_consent: boolean;
  follow_up_email: string | null;
  status: string;
  created_at: string;
  delete_at: string;
  possible_duplicate_ids: string[];
  evidence_available: boolean;
  /** Present only when the reporter chose to link the report to their account (RW-06). */
  reporter_username?: string | null;
};

export type ModerationAlert = {
  id: string;
  category: RadarCategory;
  district: RadarDistrict | null;
  first_seen: string;
  last_seen: string;
  report_count: number;
  public_summary: string;
  language: RadarLocale;
  last_reviewed_at: string;
};

export type ModerationAuditEvent = {
  kind: "report" | "alert";
  target_id: string;
  moderator_id: string;
  action: string;
  reason: string;
  from_status: string;
  to_status: string;
  created_at: string;
};

export type ModerationAnalytics = {
  generated_at: string;
  report_count: number;
  status_counts: { status: string; count: number }[];
  category_counts: { category: RadarCategory; count: number }[];
  daily_counts: { day: string; count: number }[];
};

export type PublishAlertInput = {
  report_ids: string[];
  category: RadarCategory;
  district: RadarDistrict | null;
  first_seen: string;
  last_seen: string;
  language: RadarLocale;
  public_summary: string;
  reason: ModerationReason;
  confirm_publication: true;
};

const localeSet: readonly string[] = ["en", "si", "ta"];
const activeStatuses: readonly string[] = [
  "submitted", "triage", "needs_redaction", "duplicate_candidate", "approved_for_publication",
];
const analyticsStatuses: readonly string[] = [
  ...activeStatuses, "rejected", "published",
];

function isModerationReport(value: unknown): value is ModerationReport {
  if (!value || typeof value !== "object") return false;
  const report = value as Record<string, unknown>;
  return typeof report.id === "string" && radarCategories.includes(report.category as RadarCategory) &&
    radarChannels.includes(report.encounter_channel as RadarChannel) &&
    (report.district === null || radarDistricts.includes(report.district as RadarDistrict)) &&
    typeof report.occurred_on === "string" && typeof report.created_at === "string" &&
    typeof report.delete_at === "string" && localeSet.includes(String(report.language)) &&
    Array.isArray(report.possible_duplicate_ids) && report.possible_duplicate_ids.length <= 50 &&
    report.possible_duplicate_ids.every((id) => typeof id === "string") &&
    activeStatuses.includes(String(report.status)) &&
    (typeof report.description === "string" || report.description === null) &&
    typeof report.follow_up_consent === "boolean" &&
    typeof report.evidence_available === "boolean" &&
    (report.reporter_username === undefined || report.reporter_username === null ||
      (typeof report.reporter_username === "string" && /^[a-z0-9_]{3,20}$/.test(report.reporter_username))) &&
    (report.follow_up_consent
      ? typeof report.follow_up_email === "string" && report.follow_up_email.length <= 254
      : report.follow_up_email === null) &&
    (report.description === null || report.description.length <= 1500);
}

export async function getModerationEvidenceUrl(token: string, reportId: string): Promise<string> {
  const payload = await send<unknown>(`/api/v1/moderation/reports/${encodeURIComponent(reportId)}/evidence`, token);
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const url = (payload as Record<string, unknown>).signed_url;
  if (typeof url !== "string" || !url.startsWith("https://")) throw new Error("unavailable");
  return url;
}

function isModerationAlert(value: unknown): value is ModerationAlert {
  if (!value || typeof value !== "object") return false;
  const alert = value as Record<string, unknown>;
  return typeof alert.id === "string" && radarCategories.includes(alert.category as RadarCategory) &&
    (alert.district === null || radarDistricts.includes(alert.district as RadarDistrict)) &&
    typeof alert.first_seen === "string" && typeof alert.last_seen === "string" &&
    Number.isInteger(alert.report_count) && Number(alert.report_count) >= 3 &&
    typeof alert.public_summary === "string" && alert.public_summary.length <= 500 &&
    localeSet.includes(String(alert.language)) && typeof alert.last_reviewed_at === "string";
}

function apiUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) throw new Error("unavailable");
  return base.replace(/\/+$/, "") + path;
}

async function send<T>(path: string, token: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: "no-store",
    });
  } catch {
    throw new Error("unavailable");
  }
  if (response.status === 401) throw new Error("sign_in");
  if (response.status === 403) throw new Error("forbidden");
  if (response.status === 409) throw new Error("conflict");
  if (response.status === 422) {
    let detail: unknown;
    try {
      const payload = await response.json() as { detail?: unknown };
      detail = payload.detail;
    } catch {
      detail = null;
    }
    if (detail && typeof detail === "object" &&
        (detail as Record<string, unknown>).code === "summary_privacy_review_required") {
      throw new Error("privacy_review");
    }
    throw new Error("invalid");
  }
  if (!response.ok) throw new Error("unavailable");
  try {
    return await response.json() as T;
  } catch {
    throw new Error("unavailable");
  }
}

/** `receivedFrom` is a Sri Lanka calendar date (YYYY-MM-DD); omit it for the whole queue. */
export async function getModerationQueue(token: string, receivedFrom?: string): Promise<ModerationReport[]> {
  const params = new URLSearchParams({ limit: "50" });
  if (receivedFrom && /^\d{4}-\d{2}-\d{2}$/.test(receivedFrom)) params.set("received_from", receivedFrom);
  const payload = await send<unknown>(
    `/api/v1/moderation/reports?${params.toString()}`,
    token,
  );
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const queue = payload as Record<string, unknown>;
  if (!Array.isArray(queue.reports) || !Number.isInteger(queue.count) ||
      queue.reports.length !== queue.count || !queue.reports.every(isModerationReport)) {
    throw new Error("unavailable");
  }
  return queue.reports;
}

export async function getModerationAlerts(token: string): Promise<ModerationAlert[]> {
  const payload = await send<unknown>("/api/v1/moderation/alerts", token);
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const queue = payload as Record<string, unknown>;
  if (!Array.isArray(queue.alerts) || !Number.isInteger(queue.count) ||
      queue.alerts.length !== queue.count || !queue.alerts.every(isModerationAlert)) {
    throw new Error("unavailable");
  }
  return queue.alerts;
}

export async function getModerationAudit(token: string): Promise<ModerationAuditEvent[]> {
  const payload = await send<unknown>("/api/v1/moderation/audit?limit=50", token);
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const result = payload as Record<string, unknown>;
  if (!Array.isArray(result.events) || !Number.isInteger(result.count) ||
      result.events.length !== result.count || !result.events.every((event) => {
        if (!event || typeof event !== "object") return false;
        const value = event as Record<string, unknown>;
        return (value.kind === "report" || value.kind === "alert") &&
          typeof value.target_id === "string" && typeof value.moderator_id === "string" &&
          typeof value.action === "string" && typeof value.reason === "string" &&
          typeof value.from_status === "string" && typeof value.to_status === "string" &&
          typeof value.created_at === "string";
      })) throw new Error("unavailable");
  return result.events as ModerationAuditEvent[];
}

export async function getModerationAnalytics(token: string): Promise<ModerationAnalytics> {
  const payload = await send<unknown>("/api/v1/moderation/analytics", token);
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const result = payload as Record<string, unknown>;
  const validCounts = (items: unknown, key: "status" | "category") => Array.isArray(items) &&
    items.every((item) => {
      if (!item || typeof item !== "object") return false;
      const value = item as Record<string, unknown>;
      return typeof value[key] === "string" && Number.isInteger(value.count) && Number(value.count) >= 0 &&
        (key === "category"
          ? radarCategories.includes(value.category as RadarCategory)
          : analyticsStatuses.includes(value.status as string));
    });
  if (typeof result.generated_at !== "string" || !Number.isInteger(result.report_count) ||
      Number(result.report_count) < 0 || !validCounts(result.status_counts, "status") ||
      !validCounts(result.category_counts, "category") || !Array.isArray(result.daily_counts) ||
      result.daily_counts.length !== 14 || !result.daily_counts.every((item) => {
        if (!item || typeof item !== "object") return false;
        const value = item as Record<string, unknown>;
        return typeof value.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.day) &&
          Number.isInteger(value.count) && Number(value.count) >= 0;
      })) throw new Error("unavailable");
  return result as unknown as ModerationAnalytics;
}

export type CategoryTrend = { category: RadarCategory; current: number; previous: number; rising: boolean };
export type PatternTrend = CategoryTrend & { district: RadarDistrict };
export type ModerationTrends = {
  generated_at: string;
  window_days: 14;
  current_from: string;
  previous_from: string;
  categories: CategoryTrend[];
  patterns: PatternTrend[];
};

function isTrend(item: unknown, needsDistrict: boolean): boolean {
  if (!item || typeof item !== "object") return false;
  const value = item as Record<string, unknown>;
  return radarCategories.includes(value.category as RadarCategory) &&
    Number.isInteger(value.current) && Number(value.current) >= (needsDistrict ? 3 : 0) &&
    Number.isInteger(value.previous) && Number(value.previous) >= 0 &&
    typeof value.rising === "boolean" &&
    (!needsDistrict || radarDistricts.includes(value.district as RadarDistrict));
}

export async function getModerationTrends(token: string): Promise<ModerationTrends> {
  const payload = await send<unknown>("/api/v1/moderation/trends", token);
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const result = payload as Record<string, unknown>;
  const day = /^\d{4}-\d{2}-\d{2}$/;
  if (typeof result.generated_at !== "string" || result.window_days !== 14 ||
      typeof result.current_from !== "string" || !day.test(result.current_from) ||
      typeof result.previous_from !== "string" || !day.test(result.previous_from) ||
      !Array.isArray(result.categories) || !result.categories.every((item) => isTrend(item, false)) ||
      !Array.isArray(result.patterns) || !result.patterns.every((item) => isTrend(item, true))) {
    throw new Error("unavailable");
  }
  return result as unknown as ModerationTrends;
}

export async function decideModerationReport(
  token: string,
  reportId: string,
  action: ModerationAction,
  reason: ModerationReason,
) {
  const payload = await send<unknown>(
    `/api/v1/moderation/reports/${encodeURIComponent(reportId)}/decision`,
    token,
    { action, reason },
  );
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const receipt = payload as Record<string, unknown>;
  if (receipt.report_id !== reportId || !activeStatuses.includes(String(receipt.status)) && receipt.status !== "rejected") {
    throw new Error("unavailable");
  }
  return receipt;
}

/** Closes a report as a confirmed repeat of another, so it can never add to a public count. */
export async function linkDuplicateReport(token: string, reportId: string, duplicateOf: string) {
  const payload = await send<unknown>(
    `/api/v1/moderation/reports/${encodeURIComponent(reportId)}/duplicate-link`,
    token,
    { duplicate_of: duplicateOf, confirm_link: true },
  );
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const receipt = payload as Record<string, unknown>;
  if (receipt.report_id !== reportId || receipt.duplicate_of !== duplicateOf || receipt.status !== "rejected") {
    throw new Error("unavailable");
  }
  return receipt;
}

export async function publishModeratedAlert(token: string, publication: PublishAlertInput) {
  const payload = await send<unknown>(
    "/api/v1/moderation/alerts/publish",
    token,
    publication,
  );
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const receipt = payload as Record<string, unknown>;
  if (typeof receipt.alert_id !== "string" || receipt.status !== "published" ||
      !Number.isInteger(receipt.report_count) || Number(receipt.report_count) < 3 ||
      Number(receipt.report_count) !== publication.report_ids.length) {
    throw new Error("unavailable");
  }
  return receipt;
}

export async function manageModeratedAlert(
  token: string,
  alertId: string,
  expectedLastReviewedAt: string,
  action: AlertManagementAction,
  reason: AlertManagementReason,
  publicSummary?: string,
) {
  const payload = await send<unknown>(
    `/api/v1/moderation/alerts/${encodeURIComponent(alertId)}/decision`,
    token,
    {
      action,
      reason,
      expected_last_reviewed_at: expectedLastReviewedAt,
      public_summary: action === "correct_summary" ? publicSummary : null,
      confirm_change: true,
    },
  );
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const receipt = payload as Record<string, unknown>;
  const expectedStatus = action === "withdraw" ? "withdrawn" : "published";
  if (receipt.alert_id !== alertId || receipt.action !== action || receipt.status !== expectedStatus) {
    throw new Error("unavailable");
  }
  return receipt;
}
