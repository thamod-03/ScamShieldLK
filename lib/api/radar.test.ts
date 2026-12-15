import { describe, expect, it } from "vitest";
import { getPublicAlerts } from "./radar";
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
