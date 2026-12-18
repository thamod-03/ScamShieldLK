import type { AnalysisResponse, OcrStatus } from "./api/analyses";

export type EphemeralAnalysisResult = {
  analysis: AnalysisResponse;
  ocrStatus: OcrStatus | null;
  usedAiExplanation: boolean;
  /** True when the user consented to sending a redacted copy for a second opinion. */
  usedSecondOpinion?: boolean;
};

type Entry = { result: EphemeralAnalysisResult; expiresAt: number };

const RESULT_LIFETIME_MS = 15 * 60 * 1000;
const MAX_RESULTS = 5;
const results = new Map<string, Entry>();

export function createAnalysisResult(result: EphemeralAnalysisResult): string {
  const now = Date.now();
  for (const [id, entry] of results) {
    if (entry.expiresAt <= now) results.delete(id);
  }
  while (results.size >= MAX_RESULTS) {
    const oldestId = results.keys().next().value;
    if (!oldestId) break;
    results.delete(oldestId);
  }
  const id = crypto.randomUUID();
  results.set(id, { result, expiresAt: now + RESULT_LIFETIME_MS });
  window.setTimeout(() => results.delete(id), RESULT_LIFETIME_MS);
  return id;
}

export function getAnalysisResult(id: string): EphemeralAnalysisResult | null {
  const entry = results.get(id);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    results.delete(id);
    return null;
  }
  return entry.result;
}

export function clearAnalysisResult(id: string): void {
  results.delete(id);
}
