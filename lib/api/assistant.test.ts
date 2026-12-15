import { describe, expect, it } from "vitest";
import { askAssistant, checkUrgentQuestion, getAssistantAvailability } from "./assistant";
import { mockApi, mockApiFailure } from "./test-helpers";

const citation = {
  source_id: "src-1",
  title: "Fictional guide",
  publisher: "Example publisher",
  canonical_url: "https://example.test/guide",
  section_title: "If you shared a code",
  excerpt: "Contact your bank using a number you already trust.",
  language: "en",
  reviewed_at: "2026-12-01",
};

describe("checkUrgentQuestion", () => {
  it("returns intents in display order", async () => {
    mockApi({ urgent: true, intents: ["money_sent", "credentials_shared"], rules_version: "urgent-v1" });
    await expect(checkUrgentQuestion("fictional")).resolves.toEqual(["credentials_shared", "money_sent"]);
  });

  it.each([
    ["urgent without intents", { urgent: true, intents: [] }],
    ["intents without urgent", { urgent: false, intents: ["money_sent"] }],
    ["unknown intent", { urgent: true, intents: ["lost_phone"] }],
    ["too many intents", { urgent: true, intents: ["money_sent", "money_sent", "money_sent", "money_sent"] }],
  ])("rejects %s", async (_, body) => {
    mockApi(body);
    await expect(checkUrgentQuestion("fictional")).rejects.toThrow("unavailable");
  });

  it("is unavailable when the API is down", async () => {
    mockApiFailure();
    await expect(checkUrgentQuestion("fictional")).rejects.toThrow("unavailable");
  });
});

describe("askAssistant", () => {
  it("accepts a cited answer", async () => {
    mockApi({ status: "answered", answer: "Call your bank.", sources: [citation] });
    await expect(askAssistant("fictional", "en")).resolves.toMatchObject({ status: "answered" });
  });

  it.each([
    ["an answer without sources", { status: "answered", answer: "Call your bank.", sources: [] }],
    ["a non-https citation", { status: "answered", answer: "x", sources: [{ ...citation, canonical_url: "http://example.test" }] }],
    ["an abstention with text", { status: "abstained", answer: "guess", sources: [] }],
    ["an unknown status", { status: "maybe", answer: null, sources: [] }],
  ])("rejects %s", async (_, body) => {
    mockApi(body);
    await expect(askAssistant("fictional", "en")).rejects.toThrow("unavailable");
  });
});

describe("getAssistantAvailability", () => {
  it("accepts a consistent pending state", async () => {
    mockApi({ status: "source_review_pending", answers_enabled: false, sources_available: 0 });
    await expect(getAssistantAvailability()).resolves.toMatchObject({ answers_enabled: false });
  });

  it.each([
    { status: "ready", answers_enabled: false, sources_available: 2 },
    { status: "ready", answers_enabled: true, sources_available: 0 },
    { status: "source_review_pending", answers_enabled: false, sources_available: 3 },
  ])("treats inconsistent state %o as unavailable", async (body) => {
    mockApi(body);
    await expect(getAssistantAvailability()).resolves.toBeNull();
  });
});
