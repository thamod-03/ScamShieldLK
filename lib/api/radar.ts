export const radarCategories = [
  "bank_impersonation", "fake_job", "investment", "delivery_fee", "prize", "phishing", "other",
] as const;
export const radarChannels = [
  "sms", "phone_call", "messaging_app", "social_media", "email", "website", "other",
] as const;
export const radarDistricts = [
  "ampara", "anuradhapura", "badulla", "batticaloa", "colombo", "galle", "gampaha",
  "hambantota", "jaffna", "kalutara", "kandy", "kegalle", "kilinochchi", "kurunegala",
  "mannar", "matale", "matara", "monaragala", "mullaitivu", "nuwara_eliya",
  "polonnaruwa", "puttalam", "ratnapura", "trincomalee", "vavuniya",
] as const;
export type RadarCategory = typeof radarCategories[number];
export type RadarChannel = typeof radarChannels[number];
export type RadarDistrict = typeof radarDistricts[number];
export type RadarLocale = "en" | "si" | "ta";

export type PublicAlert = {
  id: string;
  category: RadarCategory;
  district: RadarDistrict | null;
  first_seen: string;
  last_seen: string;
  report_count: number;
  summary: string;
  language: RadarLocale;
  last_reviewed_at: string;
};

export type RadarFilters = {
  category?: RadarCategory;
  district?: RadarDistrict;
  language?: RadarLocale;
  date_from?: string;
  date_to?: string;
};

export type ReportSubmission = {
  category: RadarCategory;
  encounter_channel: RadarChannel;
  district?: RadarDistrict;
  occurred_on: string;
  language: RadarLocale;
  description: string;
  follow_up_consent: boolean;
  follow_up_email?: string;
  retention_acknowledged: true;
  evidence_image_mime_type?: "image/jpeg" | "image/png" | "image/webp";
  evidence_image_base64?: string;
  /** Explicit choice to link the report to the signed-in account (RW-06). */
  account_link?: boolean;
};

/** Plain-language status of one of the signed-in reporter's linked reports. */
export type MyReportStatus = "received" | "in_review" | "included_in_alert" | "closed";
export type MyReport = {
  id: string;
  category: RadarCategory;
  status: MyReportStatus;
  submitted_at: string;
  delete_at: string;
};
const myReportStatuses: readonly string[] = ["received", "in_review", "included_in_alert", "closed"];

const categorySet: readonly string[] = radarCategories;
const districtSet: readonly string[] = radarDistricts;
const localeSet: readonly string[] = ["en", "si", "ta"];

function apiUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) throw new Error("radar_unavailable");
  return base.replace(/\/+$/, "") + path;
}

async function decodeResponse(response: Response): Promise<unknown> {
  if (response.status === 422) throw new Error("report_invalid");
  if (response.status === 429) throw new Error("report_rate_limited");
  if (response.status === 401) throw new Error("report_sign_in_required");
  if (response.status === 409) throw new Error("report_account_link_needs_username");
  if (response.status === 503) {
    let detail: unknown;
    try {
      const payload = await response.json() as { detail?: unknown };
      detail = payload.detail;
    } catch {
      detail = null;
    }
    throw new Error(detail === "radar_intake_disabled" ? "report_intake_disabled" : "radar_unavailable");
  }
  if (!response.ok) throw new Error("radar_unavailable");
  try {
    return await response.json();
  } catch {
    throw new Error("radar_unavailable");
  }
}

export async function getReportIntakeAvailability(): Promise<boolean> {
  let response: Response;
  try {
    response = await fetch(apiUrl("/api/v1/radar/availability"), {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new Error("radar_unavailable");
  }
  if (!response.ok) throw new Error("radar_unavailable");
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("radar_unavailable");
  }
  if (!payload || typeof payload !== "object" ||
      typeof (payload as Record<string, unknown>).intake_enabled !== "boolean") {
    throw new Error("radar_unavailable");
  }
  return (payload as { intake_enabled: boolean }).intake_enabled;
}

function isPublicAlert(value: unknown): value is PublicAlert {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return typeof row.id === "string" && categorySet.includes(String(row.category)) &&
    (row.district === null || districtSet.includes(String(row.district))) &&
    typeof row.first_seen === "string" && typeof row.last_seen === "string" &&
    typeof row.report_count === "number" && Number.isInteger(row.report_count) && row.report_count >= 3 &&
    typeof row.summary === "string" && row.summary.length > 0 && row.summary.length <= 500 &&
    localeSet.includes(String(row.language)) && typeof row.last_reviewed_at === "string";
}

/** Published alerts, newest `last_seen` first (API order). `limit` is clamped to the API's 1–50 range. */
export async function getPublicAlerts(filters: RadarFilters, { limit = 50 }: { limit?: number } = {}): Promise<PublicAlert[]> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  params.set("limit", String(Math.min(Math.max(Math.trunc(limit), 1), 50)));
  let response: Response;
  try {
    response = await fetch(`${apiUrl("/api/v1/alerts")}?${params.toString()}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new Error("radar_unavailable");
  }
  const payload = await decodeResponse(response);
  if (!payload || typeof payload !== "object") throw new Error("radar_unavailable");
  const result = payload as Record<string, unknown>;
  if (!Array.isArray(result.alerts) || result.count_disclaimer !== "community_submissions_not_verified_victims") {
    throw new Error("radar_unavailable");
  }
  const alerts = result.alerts.filter(isPublicAlert);
  if (alerts.length !== result.alerts.length) throw new Error("radar_unavailable");
  return alerts;
}

export type DistrictCount = { district: RadarDistrict; report_count: number };

export async function getAlertDistricts(filters: RadarFilters): Promise<DistrictCount[]> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && key !== "district") params.set(key, value);
  });
  const query = params.toString();
  let response: Response;
  try {
    response = await fetch(`${apiUrl("/api/v1/alerts/districts")}${query ? `?${query}` : ""}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new Error("radar_unavailable");
  }
  const payload = await decodeResponse(response);
  if (!payload || typeof payload !== "object") throw new Error("radar_unavailable");
  const result = payload as Record<string, unknown>;
  if (!Array.isArray(result.districts) || result.count_disclaimer !== "community_submissions_not_verified_victims") {
    throw new Error("radar_unavailable");
  }
  const valid = result.districts.every((item) => {
    if (!item || typeof item !== "object") return false;
    const value = item as Record<string, unknown>;
    return typeof value.district === "string" && districtSet.includes(value.district) &&
      Number.isInteger(value.report_count) && Number(value.report_count) >= 3;
  });
  if (!valid) throw new Error("radar_unavailable");
  return result.districts as DistrictCount[];
}

/**
 * Sends a report. The access token is sent only when the reporter chose to link the report,
 * so an anonymous report never carries account details.
 */
export async function submitCommunityReport(report: ReportSubmission, accessToken?: string): Promise<{ accountLinked: boolean }> {
  if (report.account_link && !accessToken) throw new Error("report_sign_in_required");
  let response: Response;
  try {
    response = await fetch(apiUrl("/api/v1/reports"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(report.account_link && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(report),
      cache: "no-store",
    });
  } catch {
    throw new Error("report_unavailable");
  }
  const payload = await decodeResponse(response);
  if (!payload || typeof payload !== "object") throw new Error("report_unavailable");
  const receipt = payload as Record<string, unknown>;
  if (typeof receipt.report_id !== "string" || receipt.status !== "submitted" ||
      receipt.private_data_retention_days !== 90 || typeof receipt.evidence_received !== "boolean" ||
      receipt.evidence_received !== Boolean(report.evidence_image_base64) ||
      receipt.account_linked !== Boolean(report.account_link)) {
    throw new Error("report_unavailable");
  }
  return { accountLinked: receipt.account_linked === true };
}

/** Status of the signed-in reporter's linked reports. Never includes report content. */
export async function loadMyReports(accessToken: string): Promise<MyReport[]> {
  let response: Response;
  try {
    response = await fetch(apiUrl("/api/v1/reports/mine"), {
      headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
  } catch {
    throw new Error("my_reports_unavailable");
  }
  if (!response.ok) throw new Error(response.status === 401 ? "report_sign_in_required" : "my_reports_unavailable");
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("my_reports_unavailable");
  }
  const list = (payload as { reports?: unknown } | null)?.reports;
  if (!Array.isArray(list)) throw new Error("my_reports_unavailable");
  return list.map((item) => {
    const row = item as Record<string, unknown>;
    if (typeof row.id !== "string" || typeof row.category !== "string" || !categorySet.includes(row.category) ||
        typeof row.status !== "string" || !myReportStatuses.includes(row.status) ||
        typeof row.submitted_at !== "string" || typeof row.delete_at !== "string") {
      throw new Error("my_reports_unavailable");
    }
    return {
      id: row.id,
      category: row.category as RadarCategory,
      status: row.status as MyReportStatus,
      submitted_at: row.submitted_at,
      delete_at: row.delete_at,
    };
  });
}
