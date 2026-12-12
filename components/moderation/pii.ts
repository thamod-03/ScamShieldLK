/**
 * Client-side, pattern-based detection of likely private details in moderator-only text.
 * It is an aid for human review, never a guarantee: names, addresses and many other
 * details are not detected. Nothing here is persisted or sent anywhere.
 */
export type PiiType = "email" | "url" | "phone" | "number";
export type TextSegment = { text: string; type: PiiType | null };

const EMAIL = /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/;
const URL = /(?:https?:\/\/|www\.)\S+/;
const PHONE = /(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)/;
const NUMBER = /(?<!\d)\d{8,}(?!\d)/;
const COMBINED = new RegExp(`(${EMAIL.source})|(${URL.source})|(${PHONE.source})|(${NUMBER.source})`, "gi");

function classify(match: RegExpExecArray): PiiType {
  if (match[1]) return "email";
  if (match[2]) return "url";
  // A run of digits only (no +, spaces or brackets) is more likely an account or card number.
  if (match[3]) return /^\d+$/.test(match[3]) ? "number" : "phone";
  return "number";
}

export function segmentPrivateText(value: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let last = 0;
  for (const match of value.matchAll(COMBINED)) {
    const index = match.index ?? 0;
    if (index > last) segments.push({ text: value.slice(last, index), type: null });
    segments.push({ text: match[0], type: classify(match as RegExpExecArray) });
    last = index + match[0].length;
  }
  if (last < value.length) segments.push({ text: value.slice(last), type: null });
  return segments;
}

export function hasLikelyPrivateData(value: string): boolean {
  return segmentPrivateText(value).some((segment) => segment.type !== null);
}

/** Replaces every detected detail with a label, for drafting a public summary. */
export function redactPrivateText(value: string, labels: Record<PiiType, string>): string {
  return segmentPrivateText(value).map((segment) => (segment.type ? labels[segment.type] : segment.text)).join("");
}
