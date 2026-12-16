import { describe, expect, it } from "vitest";
import { hasLikelyName, hasLikelyPrivateData, redactPrivateText, segmentPrivateText } from "./pii";

const labels = { email: "[email]", url: "[link]", phone: "[phone]", number: "[number]", name: "[name]" };

describe("name detection", () => {
  it.each([
    "The caller said he was Mr Perera from the bank",
    "Dr. Silva asked for a fee",
    "සුනිල් මහතා කතා කළා",
    "කමලා මහත්මිය පණිවිඩය එව්වා",
    "திரு. ராஜன் அழைத்தார்",
    "திருமதி லதா செய்தி அனுப்பினார்",
  ])("flags a titled name in %s", (text) => {
    expect(hasLikelyName(text)).toBe(true);
  });

  it.each([
    "A delivery company asked for a fee",
    "The bank said my account was blocked",
    "திருகோணமலை பகுதியில் நடந்தது",
    "dr in lowercase running text",
    "Mr",
  ])("does not flag %s", (text) => {
    expect(hasLikelyName(text)).toBe(false);
  });

  it("keeps names separate from contact-detail warnings", () => {
    expect(hasLikelyPrivateData("Mr Perera called")).toBe(false);
    expect(hasLikelyPrivateData("Call 0771234567")).toBe(true);
  });

  it("redacts names and contact details together", () => {
    expect(redactPrivateText("Mr Perera called from 077 123 4567", labels)).toBe("[name] called from [phone]");
  });

  it("does not split or double-count overlapping matches", () => {
    const segments = segmentPrivateText("Email mr@example.test now");
    expect(segments.filter((segment) => segment.type !== null)).toEqual([{ text: "mr@example.test", type: "email" }]);
  });
});
