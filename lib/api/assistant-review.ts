export type AssistantReviewStatus = "proposed" | "approved" | "revoked";
export type AssistantReviewChunk = { chunk_index: number; section_title: string; excerpt: string };
export type AssistantReviewSource = {
  source_id: string;
  publisher: string;
  title: string;
  canonical_url: string;
  language: "en" | "si" | "ta";
  publication_date: string | null;
  status: AssistantReviewStatus;
  reviewed_at: string | null;
  reviewer_id: string | null;
  review_due_on: string | null;
  submitted_by: string | null;
  created_at: string;
  chunks: AssistantReviewChunk[];
};

export type AssistantSourceProposal = {
  source_id: string;
  publisher: string;
  title: string;
  canonical_url: string;
  language: "en" | "si" | "ta";
  publication_date: string | null;
  chunks: Array<{ section_title: string; excerpt: string }>;
};

async function send<T>(
  path: string,
  token: string,
  method: "GET" | "POST",
  body?: unknown,
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error("unavailable");
  let response: Response;
  try {
    response = await fetch(`${baseUrl.replace(/\/+$/, "")}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: "no-store",
    });
  } catch {
    throw new Error("unavailable");
  }
  if (response.status === 401) throw new Error("sign_in");
  if (response.status === 403) throw new Error("forbidden");
  if (response.status === 409) throw new Error("conflict");
  if (response.status === 422) throw new Error("invalid");
  if (!response.ok) throw new Error("unavailable");
  try {
    return await response.json() as T;
  } catch {
    throw new Error("unavailable");
  }
}

function isReviewSource(value: unknown): value is AssistantReviewSource {
  if (!value || typeof value !== "object") return false;
  const source = value as Record<string, unknown>;
  return typeof source.source_id === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(source.source_id) &&
    typeof source.publisher === "string" && typeof source.title === "string" &&
    typeof source.canonical_url === "string" && source.canonical_url.startsWith("https://") &&
    (source.language === "en" || source.language === "si" || source.language === "ta") &&
    (source.publication_date === null || typeof source.publication_date === "string") &&
    (source.status === "proposed" || source.status === "approved" || source.status === "revoked") &&
    (source.reviewed_at === null || typeof source.reviewed_at === "string") &&
    (source.reviewer_id === null || typeof source.reviewer_id === "string") &&
    (source.review_due_on === null || typeof source.review_due_on === "string") &&
    (source.submitted_by === null || typeof source.submitted_by === "string") &&
    typeof source.created_at === "string" && Array.isArray(source.chunks) &&
    source.chunks.length <= 30 && source.chunks.every((chunk) => {
      if (!chunk || typeof chunk !== "object") return false;
      const item = chunk as Record<string, unknown>;
      return Number.isInteger(item.chunk_index) && typeof item.section_title === "string" &&
        typeof item.excerpt === "string";
    });
}

export async function getAssistantReviewSources(
  token: string,
  status: AssistantReviewStatus | "all" = "proposed",
): Promise<AssistantReviewSource[]> {
  const query = status === "all" ? "" : `?status=${status}`;
  const result = await send<unknown>(`/api/v1/assistant/review/sources${query}`, token, "GET");
  if (!result || typeof result !== "object") throw new Error("unavailable");
  const queue = result as Record<string, unknown>;
  if (!Array.isArray(queue.sources) || queue.count !== queue.sources.length ||
      !queue.sources.every(isReviewSource)) throw new Error("unavailable");
  return queue.sources;
}

export async function proposeAssistantSource(token: string, proposal: AssistantSourceProposal) {
  const result = await send<unknown>(
    "/api/v1/assistant/review/sources",
    token,
    "POST",
    proposal,
  );
  if (!result || typeof result !== "object") throw new Error("unavailable");
  const receipt = result as Record<string, unknown>;
  if (receipt.source_id !== proposal.source_id || receipt.status !== "proposed") throw new Error("unavailable");
  return receipt;
}

export async function decideAssistantSource(
  token: string,
  sourceId: string,
  action: "approve" | "reject" | "revoke",
  reviewDueOn?: string,
) {
  const reason = action === "approve"
    ? "content_verified"
    : action === "reject" ? "unverified_or_out_of_scope" : "outdated_or_changed";
  const result = await send<unknown>(
    `/api/v1/assistant/review/sources/${encodeURIComponent(sourceId)}/decision`,
    token,
    "POST",
    {
      action,
      reason,
      review_due_on: action === "approve" ? reviewDueOn : null,
      confirm_review: true,
    },
  );
  if (!result || typeof result !== "object") throw new Error("unavailable");
  const receipt = result as Record<string, unknown>;
  if (receipt.source_id !== sourceId || receipt.action !== action ||
      receipt.status !== (action === "approve" ? "approved" : "revoked")) throw new Error("unavailable");
  return receipt;
}
