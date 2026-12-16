import { describe, expect, it } from "vitest";
import { getAlertDistricts, getPublicAlerts } from "./radar";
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
