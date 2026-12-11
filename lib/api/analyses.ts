export type AnalysisRisk = "high_risk" | "suspicious" | "low_risk" | "inconclusive";
export type SignalCode =
  | "credential_request"
  | "advance_payment_request"
  | "guaranteed_income"
  | "urgency_pressure"
  | "shortened_url"
  | "plain_http_url"
  | "punycode_host"
  | "ip_literal_host"
  | "url_embedded_credentials";
export type NextStepCode =
  | "do_not_share_credentials"
  | "do_not_pay_upfront"
  | "verify_independently"
  | "contact_bank_if_shared"
  | "treat_as_inconclusive";
export type LimitationCode =
  | "rules_are_not_proof"
  | "no_live_reputation_check"
  | "no_ml_classifier"
  | "non_english_rules_unreviewed";

export type AnalysisResponse = {
  risk: AnalysisRisk;
  signals: { code: SignalCode }[];
  safe_next_steps: NextStepCode[];
  limitations: LimitationCode[];
  rules_version: string;
  retention: "not_stored";
};

const risks: AnalysisRisk[] = ["high_risk", "suspicious", "low_risk", "inconclusive"];
const signalCodes: SignalCode[] = [
  "credential_request", "advance_payment_request", "guaranteed_income", "urgency_pressure",
  "shortened_url", "plain_http_url", "punycode_host", "ip_literal_host", "url_embedded_credentials",
];
const nextStepCodes: NextStepCode[] = [
  "do_not_share_credentials", "do_not_pay_upfront", "verify_independently",
  "contact_bank_if_shared", "treat_as_inconclusive",
];
const limitationCodes: LimitationCode[] = [
  "rules_are_not_proof", "no_live_reputation_check", "no_ml_classifier", "non_english_rules_unreviewed",
];

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && allowed.includes(value as T);
}

function isAnalysisResponse(value: unknown): value is AnalysisResponse {
  if (!value || typeof value !== "object") return false;
  const result = value as Record<string, unknown>;
  return (
    isOneOf(result.risk, risks) &&
    Array.isArray(result.signals) &&
    result.signals.every(
      (signal) => !!signal && typeof signal === "object" &&
        isOneOf((signal as Record<string, unknown>).code, signalCodes),
    ) &&
    Array.isArray(result.safe_next_steps) &&
    result.safe_next_steps.every((code) => isOneOf(code, nextStepCodes)) &&
    Array.isArray(result.limitations) &&
    result.limitations.every((code) => isOneOf(code, limitationCodes)) &&
    typeof result.rules_version === "string" &&
    result.retention === "not_stored"
  );
}

async function postAnalysis(path: string, body: Record<string, string>): Promise<AnalysisResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error("analysis_unavailable");

  let response: Response;
  try {
    response = await fetch(baseUrl.replace(/\/+$/, "") + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new Error("analysis_unavailable");
  }

  if (response.status === 422 && path === "/api/v1/analyses/url") throw new Error("invalid_url");
  if (!response.ok) throw new Error("analysis_unavailable");

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("analysis_unavailable");
  }

  if (!isAnalysisResponse(payload)) throw new Error("analysis_unavailable");
  return payload;
}

export function analyzeMessage(text: string, language: "en" | "si" | "ta"): Promise<AnalysisResponse> {
  return postAnalysis("/api/v1/analyses", { input_type: "message", text, language_hint: language });
}

export function analyzeUrl(url: string, language: "en" | "si" | "ta"): Promise<AnalysisResponse> {
  return postAnalysis("/api/v1/analyses/url", { input_type: "url", url, language_hint: language });
}
