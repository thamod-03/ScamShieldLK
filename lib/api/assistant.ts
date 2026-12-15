export type AssistantAvailability = {
  status: "source_review_pending" | "provider_disabled" | "ready";
  answers_enabled: boolean;
  sources_available: number;
};

export type AssistantCitation = {
  source_id: string;
  title: string;
  publisher: string;
  canonical_url: string;
  section_title: string;
  excerpt: string;
  language: "en" | "si" | "ta";
  reviewed_at: string;
};

export type AssistantAnswer = {
  status: "answered" | "abstained";
  answer: string | null;
  sources: AssistantCitation[];
};

function isAssistantAvailability(value: unknown): value is AssistantAvailability {
  if (!value || typeof value !== "object") return false;
  const result = value as Record<string, unknown>;
  if (!(result.status === "source_review_pending" || result.status === "provider_disabled" || result.status === "ready") ||
      typeof result.answers_enabled !== "boolean" ||
      typeof result.sources_available !== "number" ||
      !Number.isInteger(result.sources_available) || result.sources_available < 0) return false;
  return result.answers_enabled === (result.status === "ready") &&
    (result.status === "source_review_pending" ? result.sources_available === 0 : result.sources_available > 0);
}

export async function askAssistant(
  question: string,
  language: "en" | "si" | "ta",
): Promise<AssistantAnswer> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error("unavailable");
  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/+$/, "")}/api/v1/assistant/answers`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ question, language, provider_consent: true }),
      cache: "no-store",
    });
  } catch {
    throw new Error("unavailable");
  }
  if (!response.ok) throw new Error("unavailable");

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("unavailable");
  }
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const result = payload as Record<string, unknown>;
  if ((result.status !== "answered" && result.status !== "abstained") || !Array.isArray(result.sources)) {
    throw new Error("unavailable");
  }
  if (result.status === "abstained") {
    if (result.answer !== null || result.sources.length !== 0) throw new Error("unavailable");
    return result as AssistantAnswer;
  }
  if (typeof result.answer !== "string" || !result.answer.trim() || result.sources.length === 0 ||
      !result.sources.every((source) => {
        if (!source || typeof source !== "object") return false;
        const citation = source as Record<string, unknown>;
        return typeof citation.source_id === "string" && typeof citation.title === "string" &&
          typeof citation.publisher === "string" && typeof citation.canonical_url === "string" &&
          citation.canonical_url.startsWith("https://") && typeof citation.section_title === "string" &&
          typeof citation.excerpt === "string" &&
          (citation.language === "en" || citation.language === "si" || citation.language === "ta") &&
          typeof citation.reviewed_at === "string";
      })) throw new Error("unavailable");
  return result as AssistantAnswer;
}

export const URGENT_INTENTS = ["credentials_shared", "remote_access_given", "money_sent"] as const;
export type UrgentIntent = (typeof URGENT_INTENTS)[number];

/**
 * Asks the API whether a question describes something that already happened (a shared
 * code, remote access, or a payment). Uses fixed rules only: no AI provider, nothing stored.
 * Throws "unavailable" so the caller can fall back to the always-visible recovery steps.
 */
export async function checkUrgentQuestion(question: string): Promise<UrgentIntent[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error("unavailable");
  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/+$/, "")}/api/v1/assistant/urgent-check`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      cache: "no-store",
    });
  } catch {
    throw new Error("unavailable");
  }
  if (!response.ok) throw new Error("unavailable");
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("unavailable");
  }
  if (!payload || typeof payload !== "object") throw new Error("unavailable");
  const result = payload as Record<string, unknown>;
  const intents = result.intents;
  if (typeof result.urgent !== "boolean" || !Array.isArray(intents) || intents.length > URGENT_INTENTS.length ||
      !intents.every((intent) => (URGENT_INTENTS as readonly unknown[]).includes(intent)) ||
      result.urgent !== (intents.length > 0)) throw new Error("unavailable");
  return URGENT_INTENTS.filter((intent) => intents.includes(intent));
}

export async function sendAssistantFeedback(
  helpful: boolean,
  language: "en" | "si" | "ta",
): Promise<void> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error("unavailable");
  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/+$/, "")}/api/v1/assistant/feedback`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ helpful, language }),
      cache: "no-store",
    });
  } catch {
    throw new Error("unavailable");
  }
  if (!response.ok) throw new Error("unavailable");
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("unavailable");
  }
  if (!payload || typeof payload !== "object" ||
      (payload as Record<string, unknown>).accepted !== true) throw new Error("unavailable");
}

export async function getAssistantAvailability(): Promise<AssistantAvailability | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) return null;

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/+$/, "")}/api/v1/assistant/availability`,
      { cache: "no-store" },
    );
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    return isAssistantAvailability(payload) ? payload : null;
  } catch {
    return null;
  }
}
