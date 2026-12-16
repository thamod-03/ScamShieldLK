/**
 * Client-side, pattern-based detection of likely private details in moderator-only text.
 * It is an aid for human review, never a guarantee: addresses, most names and many other
 * details are not detected. Nothing here is persisted or sent anywhere.
 */
export type PiiType = "email" | "url" | "phone" | "number" | "name";
export type TextSegment = { text: string; type: PiiType | null };

const EMAIL = /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/;
const URL = /(?:https?:\/\/|www\.)\S+/;
const PHONE = /(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)/;
const NUMBER = /(?<!\d)\d{8,}(?!\d)/;
const COMBINED = new RegExp(`(${EMAIL.source})|(${URL.source})|(${PHONE.source})|(${NUMBER.source})`, "gi");

/**
 * Names are only caught next to a title (RW-21), because a capitalised word alone is far
 * more often a place, brand or bank. English titles come before the name; Sinhala titles
 * (මහතා, මහත්මිය, මෙනවිය) come after it; Tamil titles (திரு, திருமதி, செல்வி) come before it.
 * Case-sensitive on purpose: "Dr Perera" is flagged, "dr" in running text is not.
 */
const NAME = new RegExp(
  [
    String.raw`\b(?:Mr|Mrs|Ms|Miss|Dr|Rev|Prof|Sir|Madam)\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?`,
    String.raw`[඀-෿‍]+\s+(?:මහත්මිය|මහතා|මෙනවිය)`,
    // A dot or space must follow, so place names such as திருகோணமலை are not matched.
    String.raw`(?:திருமதி|திரு|செல்வி)(?:\.\s*|\s+)[஀-௿]+`,
  ].join("|"),
  "gu",
);

function classify(match: RegExpExecArray): PiiType {
  if (match[1]) return "email";
  if (match[2]) return "url";
  // A run of digits only (no +, spaces or brackets) is more likely an account or card number.
  if (match[3]) return /^\d+$/.test(match[3]) ? "number" : "phone";
  return "number";
}

type Hit = { start: number; end: number; type: PiiType };

export function segmentPrivateText(value: string): TextSegment[] {
  const hits: Hit[] = [];
  for (const match of value.matchAll(COMBINED)) {
    const start = match.index ?? 0;
    hits.push({ start, end: start + match[0].length, type: classify(match as RegExpExecArray) });
  }
  for (const match of value.matchAll(NAME)) {
    const start = match.index ?? 0;
    hits.push({ start, end: start + match[0].length, type: "name" });
  }
  // Earliest first; when two hits overlap, keep the one that starts first.
  hits.sort((a, b) => a.start - b.start || b.end - a.end);

  const segments: TextSegment[] = [];
  let last = 0;
  for (const hit of hits) {
    if (hit.start < last) continue;
    if (hit.start > last) segments.push({ text: value.slice(last, hit.start), type: null });
    segments.push({ text: value.slice(hit.start, hit.end), type: hit.type });
    last = hit.end;
  }
  if (last < value.length) segments.push({ text: value.slice(last), type: null });
  return segments;
}

/** Contact details, long numbers or links. */
export function hasLikelyPrivateData(value: string): boolean {
  return segmentPrivateText(value).some((segment) => segment.type !== null && segment.type !== "name");
}

/** A word next to a personal title, which may be someone's name. */
export function hasLikelyName(value: string): boolean {
  return segmentPrivateText(value).some((segment) => segment.type === "name");
}

/** Replaces every detected detail with a label, for drafting a public summary. */
export function redactPrivateText(value: string, labels: Record<PiiType, string>): string {
  return segmentPrivateText(value).map((segment) => (segment.type ? labels[segment.type] : segment.text)).join("");
}
