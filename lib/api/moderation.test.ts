import { describe, expect, it } from "vitest";
import { getModerationEvidenceUrl, getModerationQueue } from "./moderation";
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
