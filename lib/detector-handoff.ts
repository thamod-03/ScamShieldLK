/**
 * One-time, in-memory handoff of text from the assistant to the detector. It survives
 * client-side navigation only: never stored, never put in a URL, and cleared when read.
 */
let pending: string | null = null;

export function handOffToDetector(text: string): void {
  pending = text.slice(0, 5000);
}

export function takeDetectorHandoff(): string | null {
  const text = pending;
  pending = null;
  return text;
}
