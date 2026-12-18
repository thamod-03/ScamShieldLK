import { describe, expect, it } from "vitest";
import { looksLikePastedMessage } from "./pasted-message";
import { handOffToDetector, takeDetectorHandoff } from "../detector-handoff";

// Fictional examples only.
describe("looksLikePastedMessage", () => {
  it.each([
    "Dear customer, your account is suspended. Click here https://restore.example to verify now.",
    "Congratulations! You won Rs 500,000 in our draw. Call 0771234567 to claim your prize.",
    "Your parcel is on hold. Pay the redelivery fee at www.parcel-fee.example today.",
    "URGENT: your SIM will be blocked. Reply YES now to keep your number 0711234567.",
  ])("spots a pasted message: %s", (text) => {
    expect(looksLikePastedMessage(text)).toBe(true);
  });

  it.each([
    "Someone asked for my OTP on the phone, what should I do?",
    "I clicked a link in an SMS about my parcel. Is my phone safe now?",
    "How do I report a fake job offer?",
    "Dear?",
    "I got this: Dear customer, click here https://x.example. Is it a scam?",
  ])("leaves a question alone: %s", (text) => {
    expect(looksLikePastedMessage(text)).toBe(false);
  });
});

describe("detector handoff", () => {
  it("hands text over once and then forgets it", () => {
    handOffToDetector("fictional text");
    expect(takeDetectorHandoff()).toBe("fictional text");
    expect(takeDetectorHandoff()).toBeNull();
  });
});
