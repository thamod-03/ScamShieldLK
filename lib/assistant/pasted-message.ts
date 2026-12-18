/**
 * Rough, local-only guess at whether assistant input is a message someone received (better
 * checked in the detector) rather than a question about what to do. Nothing is sent anywhere;
 * a wrong guess only shows or hides a suggestion, and the question can still be asked.
 */
const URL_PATTERN = /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|lk|xyz|top|info|link|site|online)\b/i;
const LONG_NUMBER = /(?:\+?\d[\d\s-]{6,}\d)/;
const MESSAGE_OPENING = /^\s*(?:dear\b|congratulations|congrats\b|attention\b|alert\b|notice\b|urgent\b|final (?:notice|reminder)|hi dear|hello dear|your (?:account|parcel|package|card|sim|number|order|payment|delivery|loan|application)\b)/i;
const CALL_TO_ACTION = /\b(?:click|tap) (?:here|the link|below)|\breply (?:yes|now|with)\b|\bcall (?:us|now|this number)\b|\bclaim (?:your|now)\b|\bverify (?:your|now)\b|\bkindly\b/i;
// Words people use when asking about something rather than pasting it.
const QUESTION_CUES = /\?|\b(?:what should|what do i|what can i|is this|is it|how do i|how can i|can i|should i|i (?:got|received|clicked|shared|paid|sent)|someone (?:asked|called|sent|told)|they (?:asked|said|want))\b/i;

export function looksLikePastedMessage(input: string): boolean {
  const text = input.trim();
  if (text.length < 25) return false;
  let score = 0;
  if (URL_PATTERN.test(text)) score += 2;
  if (LONG_NUMBER.test(text)) score += 1;
  if (MESSAGE_OPENING.test(text)) score += 2;
  if (CALL_TO_ACTION.test(text)) score += 1;
  if (QUESTION_CUES.test(text)) score -= 3;
  return score >= 3;
}
