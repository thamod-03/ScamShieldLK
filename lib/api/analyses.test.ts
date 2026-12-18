import { describe, expect, it, vi } from "vitest";
import { analyzeMessage, analyzeUrl } from "./analyses";
import { mockApi, mockApiFailure } from "./test-helpers";

const valid = {
  risk: "high_risk",
  signals: [{ code: "credential_request" }],
  safe_next_steps: ["do_not_share_credentials", "verify_independently"],
  limitations: ["rules_are_not_proof"],
  rules_version: "text-rules-v6",
  retention: "not_stored",
};

describe("analysis client", () => {
  it("returns a valid response and posts to the trimmed base URL", async () => {
    const fetchMock = mockApi(valid);
    await expect(analyzeMessage("fictional text", "en", false)).resolves.toEqual(valid);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.test/api/v1/analyses",
      expect.objectContaining({ method: "POST", cache: "no-store" }),
    );
  });

  it.each([
    ["unknown risk", { ...valid, risk: "safe" }],
    ["unknown signal", { ...valid, signals: [{ code: "made_up" }] }],
    ["unknown step", { ...valid, safe_next_steps: ["click_the_link"] }],
    ["retained input", { ...valid, retention: "stored" }],
    ["long explanation", { ...valid, explanation: { summary: "x".repeat(401), signal_explanations: [] } }],
    ["unknown second-opinion assessment", { ...valid, second_opinion: { assessment: "safe", indicators: [], summary: "x" } }],
    ["unknown second-opinion indicator", { ...valid, second_opinion: { assessment: "unsure", indicators: ["made_up"], summary: "x" } }],
    ["empty second-opinion summary", { ...valid, second_opinion: { assessment: "unsure", indicators: [], summary: "" } }],
    ["not an object", "nope"],
  ])("rejects a response with %s", async (_, body) => {
    mockApi(body);
    await expect(analyzeMessage("fictional text", "en", false)).rejects.toThrow("analysis_unavailable");
  });

  it("sends second-opinion consent and accepts a valid second opinion", async () => {
    const withOpinion = {
      ...valid,
      risk: "inconclusive",
      signals: [],
      second_opinion: {
        assessment: "possible_scam_signs",
        indicators: ["secrecy_request"],
        summary: "It asks you to keep a request secret.",
      },
    };
    const fetchMock = mockApi(withOpinion);
    await expect(analyzeMessage("fictional text", "en", false, true)).resolves.toEqual(withOpinion);
    const body = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body));
    expect(body.second_opinion_consent).toBe(true);
  });

  it("does not ask for a second opinion by default", async () => {
    const fetchMock = mockApi(valid);
    await analyzeMessage("fictional text", "en", false);
    const body = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body));
    expect(body.second_opinion_consent).toBe(false);
  });

  it("maps a rejected URL to invalid_url", async () => {
    mockApi({ detail: "unsupported" }, 422);
    await expect(analyzeUrl("ftp://x.test", "en", false)).rejects.toThrow("invalid_url");
  });

  it("reports network failure as unavailable", async () => {
    mockApiFailure();
    await expect(analyzeMessage("fictional text", "en", false)).rejects.toThrow("analysis_unavailable");
  });

  it("is unavailable without an API base URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "");
    await expect(analyzeMessage("fictional text", "en", false)).rejects.toThrow("analysis_unavailable");
  });
});
