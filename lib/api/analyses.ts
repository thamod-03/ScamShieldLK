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
  | "url_embedded_credentials"
  | "secrecy_request"
  | "private_channel_request"
  | "account_threat"
  | "new_number_money_request";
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
  | "non_english_rules_unreviewed"
  | "ocr_quality_unvalidated"
  | "ocr_text_truncated"
  | "ocr_engine_unavailable"
  | "ocr_language_unsupported"
  | "ocr_no_text_extracted";

export type OcrStatus = "completed" | "unreadable" | "unsupported_language" | "unavailable";
export type ImageAnalysisResponse = { ocr_status: OcrStatus; analysis: AnalysisResponse };

export type AnalysisResponse = {
  risk: AnalysisRisk;
  signals: { code: SignalCode }[];
  safe_next_steps: NextStepCode[];
  limitations: LimitationCode[];
  rules_version: string;
  retention: "not_stored";
  explanation?: {
    summary: string;
    signal_explanations: { code: SignalCode; explanation: string }[];
  } | null;
  second_opinion?: AiSecondOpinion | null;
};

export type SecondOpinionAssessment = "possible_scam_signs" | "no_clear_signs" | "unsure";
export type SecondOpinionIndicator =
  | "impersonation"
  | "unexpected_prize_or_refund"
  | "payment_or_fee_request"
  | "personal_details_request"
  | "urgency_or_threat"
  | "too_good_to_be_true"
  | "link_or_app_install"
  | "move_to_private_chat"
  | "emotional_pressure"
  | "secrecy_request";
/** Advisory model view, only for messages the rules did not match. It never sets `risk`. */
export type AiSecondOpinion = {
  assessment: SecondOpinionAssessment;
  indicators: SecondOpinionIndicator[];
  summary: string;
};

export type AnalysisCapabilities = {
  llm_explanations_available: boolean;
  llm_second_opinion_available: boolean;
  screenshot_ocr_available: boolean;
};

const assessments: SecondOpinionAssessment[] = ["possible_scam_signs", "no_clear_signs", "unsure"];
export const secondOpinionIndicators: SecondOpinionIndicator[] = [
  "impersonation", "unexpected_prize_or_refund", "payment_or_fee_request", "personal_details_request",
  "urgency_or_threat", "too_good_to_be_true", "link_or_app_install", "move_to_private_chat",
  "emotional_pressure", "secrecy_request",
];

const risks: AnalysisRisk[] = ["high_risk", "suspicious", "low_risk", "inconclusive"];
const signalCodes: SignalCode[] = [
  "credential_request", "advance_payment_request", "guaranteed_income", "urgency_pressure",
  "shortened_url", "plain_http_url", "punycode_host", "ip_literal_host", "url_embedded_credentials",
  "secrecy_request", "private_channel_request", "account_threat", "new_number_money_request",
];
const nextStepCodes: NextStepCode[] = [
  "do_not_share_credentials", "do_not_pay_upfront", "verify_independently",
  "contact_bank_if_shared", "treat_as_inconclusive",
];
const limitationCodes: LimitationCode[] = [
  "rules_are_not_proof", "no_live_reputation_check", "no_ml_classifier", "non_english_rules_unreviewed",
  "ocr_quality_unvalidated", "ocr_text_truncated", "ocr_engine_unavailable",
  "ocr_language_unsupported", "ocr_no_text_extracted",
];

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && allowed.includes(value as T);
}

function isSecondOpinion(value: unknown): value is AiSecondOpinion | null | undefined {
  if (value === undefined || value === null) return true;
  if (typeof value !== "object") return false;
  const opinion = value as Record<string, unknown>;
  return (
    isOneOf(opinion.assessment, assessments) &&
    Array.isArray(opinion.indicators) &&
    opinion.indicators.length <= secondOpinionIndicators.length &&
    opinion.indicators.every((code) => isOneOf(code, secondOpinionIndicators)) &&
    typeof opinion.summary === "string" &&
    opinion.summary.length > 0 &&
    opinion.summary.length <= 400
  );
}

function isAnalysisResponse(value: unknown): value is AnalysisResponse {
  if (!value || typeof value !== "object") return false;
  const result = value as Record<string, unknown>;
  return (
    isSecondOpinion(result.second_opinion) &&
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
    result.retention === "not_stored" &&
    (result.explanation === undefined || result.explanation === null || (
      typeof result.explanation === "object" &&
      typeof (result.explanation as Record<string, unknown>).summary === "string" &&
      ((result.explanation as Record<string, unknown>).summary as string).length <= 400 &&
      Array.isArray((result.explanation as Record<string, unknown>).signal_explanations) &&
      ((result.explanation as Record<string, unknown>).signal_explanations as unknown[]).length <= signalCodes.length &&
      ((result.explanation as Record<string, unknown>).signal_explanations as unknown[]).every(
        (item) => !!item && typeof item === "object" &&
          isOneOf((item as Record<string, unknown>).code, signalCodes) &&
          typeof (item as Record<string, unknown>).explanation === "string" &&
          ((item as Record<string, unknown>).explanation as string).length <= 300,
      )
    ))
  );
}

async function postAnalysis(path: string, body: Record<string, string | boolean>): Promise<AnalysisResponse> {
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

export function analyzeMessage(
  text: string,
  language: "en" | "si" | "ta",
  explanationConsent: boolean,
  secondOpinionConsent = false,
): Promise<AnalysisResponse> {
  return postAnalysis("/api/v1/analyses", {
    input_type: "message", text, language_hint: language, explanation_consent: explanationConsent,
    second_opinion_consent: secondOpinionConsent,
  });
}

export function analyzeUrl(
  url: string,
  language: "en" | "si" | "ta",
  explanationConsent: boolean,
): Promise<AnalysisResponse> {
  return postAnalysis("/api/v1/analyses/url", {
    input_type: "url", url, language_hint: language, explanation_consent: explanationConsent,
  });
}

export async function analyzeImage(
  image: File,
  language: "en" | "si" | "ta",
): Promise<ImageAnalysisResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error("analysis_unavailable");

  let response: Response;
  try {
    response = await fetch(
      `${baseUrl.replace(/\/+$/, "")}/api/v1/analyses/image?language_hint=${language}`,
      {
        method: "POST",
        headers: { "Content-Type": image.type },
        body: image,
        cache: "no-store",
      },
    );
  } catch {
    throw new Error("analysis_unavailable");
  }
  if (response.status === 413) throw new Error("image_too_large");
  if (response.status === 415 || response.status === 422) throw new Error("image_invalid");
  if (response.status === 429) throw new Error("image_rate_limited");
  if (response.status === 503) throw new Error("image_busy");
  if (!response.ok) throw new Error("analysis_unavailable");
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("analysis_unavailable");
  }
  if (!payload || typeof payload !== "object") throw new Error("analysis_unavailable");
  const result = payload as Record<string, unknown>;
  const statuses: readonly string[] = ["completed", "unreadable", "unsupported_language", "unavailable"];
  if (!statuses.includes(String(result.ocr_status)) || !isAnalysisResponse(result.analysis)) {
    throw new Error("analysis_unavailable");
  }
  return result as ImageAnalysisResponse;
}

export async function getAnalysisCapabilities(): Promise<AnalysisCapabilities> {
  const none = { llm_explanations_available: false, llm_second_opinion_available: false, screenshot_ocr_available: false };
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) return none;
  try {
    const response = await fetch(baseUrl.replace(/\/+$/, "") + "/api/v1/analysis-capabilities", {
      cache: "no-store",
    });
    if (!response.ok) return none;
    const result: unknown = await response.json();
    if (!result || typeof result !== "object") return none;
    const capabilities = result as Record<string, unknown>;
    return {
      llm_explanations_available: capabilities.llm_explanations_available === true,
      llm_second_opinion_available: capabilities.llm_second_opinion_available === true,
      screenshot_ocr_available: capabilities.screenshot_ocr_available === true,
    };
  } catch {
    return none;
  }
}
