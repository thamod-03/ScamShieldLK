import { describe, expect, it } from "vitest";
import { getModerationEvidenceUrl, getModerationQueue, getModerationTrends, linkDuplicateReport } from "./moderation";
import { mockApi } from "./test-helpers";

const report = {
  id: "r1",
  category: "delivery_fee",
  encounter_channel: "sms",
  district: "colombo",
  occurred_on: "2026-01-05",
  language: "en",
  description: "Fictional report.",
  follow_up_consent: false,
  follow_up_email: null,
  status: "submitted",
  created_at: "2026-01-05T00:00:00Z",
  delete_at: "2026-04-05T00:00:00Z",
  possible_duplicate_ids: [],
  evidence_available: false,
};

describe("getModerationQueue", () => {
  it("accepts a consistent queue", async () => {
    mockApi({ reports: [report], count: 1 });
    await expect(getModerationQueue("token")).resolves.toEqual([report]);
  });

  it.each([
    ["an email without consent", { ...report, follow_up_email: "person@example.test" }],
    ["a published status", { ...report, status: "published" }],
    ["an overlong description", { ...report, description: "x".repeat(1501) }],
  ])("rejects %s", async (_, row) => {
    mockApi({ reports: [row], count: 1 });
    await expect(getModerationQueue("token")).rejects.toThrow("unavailable");
  });

  it("accepts a linked reporter username and rejects a malformed one", async () => {
    mockApi({ reports: [{ ...report, reporter_username: "reporter_a" }], count: 1 });
    await expect(getModerationQueue("token")).resolves.toEqual([{ ...report, reporter_username: "reporter_a" }]);
    mockApi({ reports: [{ ...report, reporter_username: "person@example.test" }], count: 1 });
    await expect(getModerationQueue("token")).rejects.toThrow("unavailable");
  });

  it("rejects a mismatched count", async () => {
    mockApi({ reports: [report], count: 2 });
    await expect(getModerationQueue("token")).rejects.toThrow("unavailable");
  });

  it.each([[401, "sign_in"], [403, "forbidden"], [500, "unavailable"]])(
    "maps HTTP %i to %s",
    async (status, error) => {
      mockApi({}, status);
      await expect(getModerationQueue("token")).rejects.toThrow(error);
    },
  );
});

describe("getModerationEvidenceUrl", () => {
  it("only accepts https signed URLs", async () => {
    mockApi({ signed_url: "http://storage.example.test/x" });
    await expect(getModerationEvidenceUrl("token", "r1")).rejects.toThrow("unavailable");
  });
});

describe("queue date filter", () => {
  it("sends a valid received_from date", async () => {
    const fetchMock = mockApi({ reports: [], count: 0 });
    await getModerationQueue("token", "2026-12-01");
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("received_from=2026-12-01");
  });

  it("ignores a malformed date", async () => {
    const fetchMock = mockApi({ reports: [], count: 0 });
    await getModerationQueue("token", "yesterday");
    expect(String(fetchMock.mock.calls[0]?.[0])).not.toContain("received_from");
  });
});

describe("linkDuplicateReport", () => {
  it("sends an explicit confirmation and accepts a matching receipt", async () => {
    const fetchMock = mockApi({ report_id: "r1", duplicate_of: "r2", status: "rejected" });
    await expect(linkDuplicateReport("token", "r1", "r2")).resolves.toMatchObject({ status: "rejected" });
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(init.body))).toEqual({ duplicate_of: "r2", confirm_link: true });
  });

  it("rejects a receipt for a different report", async () => {
    mockApi({ report_id: "r1", duplicate_of: "r3", status: "rejected" });
    await expect(linkDuplicateReport("token", "r1", "r2")).rejects.toThrow("unavailable");
  });

  it("maps a refused link to conflict", async () => {
    mockApi({ detail: "duplicate_link_conflict" }, 409);
    await expect(linkDuplicateReport("token", "r1", "r2")).rejects.toThrow("conflict");
  });
});

describe("getModerationTrends", () => {
  const trends = {
    generated_at: "2026-01-15T00:00:00Z",
    window_days: 14,
    current_from: "2026-01-02",
    previous_from: "2025-12-19",
    categories: [{ category: "delivery_fee", current: 6, previous: 2, rising: true }],
    patterns: [{ category: "delivery_fee", district: "galle", current: 4, previous: 0, rising: true }],
  };

  it("accepts aggregate counts", async () => {
    mockApi(trends);
    await expect(getModerationTrends("token")).resolves.toEqual(trends);
  });

  it.each([
    ["a pattern below 3", { ...trends, patterns: [{ ...trends.patterns[0], current: 2 }] }],
    ["a pattern without a district", { ...trends, patterns: [{ ...trends.patterns[0], district: null }] }],
    ["an unknown category", { ...trends, categories: [{ ...trends.categories[0], category: "other_thing" }] }],
    ["another window", { ...trends, window_days: 7 }],
  ])("rejects %s", async (_, payload) => {
    mockApi(payload);
    await expect(getModerationTrends("token")).rejects.toThrow("unavailable");
  });
});
