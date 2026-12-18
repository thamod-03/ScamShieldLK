import { describe, expect, it } from "vitest";
import { getAlertDistricts, getPublicAlerts, loadMyReports, submitCommunityReport, type ReportSubmission } from "./radar";
import { mockApi } from "./test-helpers";

const alert = {
  id: "a1",
  category: "delivery_fee",
  district: "colombo",
  first_seen: "2026-01-01",
  last_seen: "2026-01-07",
  report_count: 3,
  summary: "Fictional redelivery fee pattern.",
  language: "en",
  last_reviewed_at: "2026-01-08T00:00:00Z",
};
const page = (alerts: unknown[]) => ({
  alerts,
  count_disclaimer: "community_submissions_not_verified_victims",
});

describe("getPublicAlerts", () => {
  it("returns valid alerts and clamps the limit", async () => {
    const fetchMock = mockApi(page([alert]));
    await expect(getPublicAlerts({}, { limit: 500 })).resolves.toEqual([alert]);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("limit=50");
  });

  it.each([
    ["a count below 3", { ...alert, report_count: 2 }],
    ["an unknown district", { ...alert, district: "atlantis" }],
    ["an empty summary", { ...alert, summary: "" }],
    ["a long summary", { ...alert, summary: "x".repeat(501) }],
  ])("rejects the whole page for %s", async (_, row) => {
    mockApi(page([alert, row]));
    await expect(getPublicAlerts({})).rejects.toThrow("radar_unavailable");
  });

  it("requires the community-submissions disclaimer", async () => {
    mockApi({ alerts: [alert], count_disclaimer: "verified_victims" });
    await expect(getPublicAlerts({})).rejects.toThrow("radar_unavailable");
  });
});

describe("getAlertDistricts", () => {
  const totals = (districts: unknown[]) => ({ districts, count_disclaimer: "community_submissions_not_verified_victims" });

  it("returns district totals and never sends a district filter", async () => {
    const fetchMock = mockApi(totals([{ district: "galle", report_count: 7 }]));
    await expect(getAlertDistricts({ category: "delivery_fee", district: "kandy" }))
      .resolves.toEqual([{ district: "galle", report_count: 7 }]);
    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).toContain("/api/v1/alerts/districts?category=delivery_fee");
    expect(url).not.toContain("district=");
  });

  it.each([
    ["a total below 3", { district: "galle", report_count: 2 }],
    ["a fractional total", { district: "galle", report_count: 3.5 }],
    ["an unknown district", { district: "atlantis", report_count: 5 }],
  ])("rejects the response for %s", async (_, row) => {
    mockApi(totals([row]));
    await expect(getAlertDistricts({})).rejects.toThrow("radar_unavailable");
  });

  it("requires the community-submissions disclaimer", async () => {
    mockApi({ districts: [] });
    await expect(getAlertDistricts({})).rejects.toThrow("radar_unavailable");
  });
});

const submission: ReportSubmission = {
  category: "prize",
  encounter_channel: "sms",
  occurred_on: "2026-01-05",
  language: "en",
  description: "",
  follow_up_consent: false,
  retention_acknowledged: true,
};
const receipt = { report_id: "r1", status: "submitted", private_data_retention_days: 90, evidence_received: false };

describe("submitCommunityReport", () => {
  it("never sends the access token for an anonymous report", async () => {
    const fetchMock = mockApi({ ...receipt, account_linked: false });
    await expect(submitCommunityReport(submission, "token")).resolves.toEqual({ accountLinked: false });
    const headers = fetchMock.mock.calls[0][1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it("sends the token only with an explicit account link", async () => {
    const fetchMock = mockApi({ ...receipt, account_linked: true });
    await expect(submitCommunityReport({ ...submission, account_link: true }, "token")).resolves.toEqual({ accountLinked: true });
    const headers = fetchMock.mock.calls[0][1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer token");
  });

  it("refuses to link without a token", async () => {
    mockApi({ ...receipt, account_linked: true });
    await expect(submitCommunityReport({ ...submission, account_link: true })).rejects.toThrow("report_sign_in_required");
  });

  it("rejects a receipt whose link does not match the request", async () => {
    mockApi({ ...receipt, account_linked: false });
    await expect(submitCommunityReport({ ...submission, account_link: true }, "token")).rejects.toThrow("report_unavailable");
  });

  it("explains a missing username", async () => {
    mockApi({ detail: "report_account_link_needs_username" }, 409);
    await expect(submitCommunityReport({ ...submission, account_link: true }, "token")).rejects.toThrow("report_account_link_needs_username");
  });
});

describe("loadMyReports", () => {
  const row = { id: "r1", category: "prize", status: "in_review", submitted_at: "2026-12-01T10:00:00Z", delete_at: "2027-03-01T10:00:00Z" };

  it("accepts status-only rows", async () => {
    mockApi({ reports: [row] });
    await expect(loadMyReports("token")).resolves.toEqual([row]);
  });

  it.each([
    ["an internal status", { ...row, status: "needs_redaction" }],
    ["an unknown category", { ...row, category: "lottery" }],
  ])("rejects %s", async (_, bad) => {
    mockApi({ reports: [bad] });
    await expect(loadMyReports("token")).rejects.toThrow("my_reports_unavailable");
  });

  it("asks to sign in again on 401", async () => {
    mockApi({ detail: "invalid_access_token" }, 401);
    await expect(loadMyReports("token")).rejects.toThrow("report_sign_in_required");
  });
});
