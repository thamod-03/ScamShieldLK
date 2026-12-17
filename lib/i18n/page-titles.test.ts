import { describe, expect, it } from "vitest";
import { documentTitle, homeTitles } from "./page-titles";
import { academyCopy } from "../../messages/academy";

const routes = [
  "/detector", "/detector/abc123", "/assistant", "/assistant/review", "/academy",
  "/academy/fake-job", "/academy/fake-job/quiz", "/radar", "/radar/report", "/radar/report/demo",
  "/moderation", "/account", "/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/auth/confirm",
];

describe("documentTitle", () => {
  it("uses the home title for the home page", () => {
    expect(documentTitle("/", "en")).toBe(homeTitles.en);
    expect(documentTitle("/", "ta")).toBe(homeTitles.ta);
  });

  it("names English pages with the site suffix", () => {
    expect(documentTitle("/detector", "en")).toBe("Scam Detector · ScamShield LK");
    expect(documentTitle("/radar/", "en")).toBe("Community scam patterns · ScamShield LK");
    expect(documentTitle("/detector/abc123", "en")).toBe("Check result · ScamShield LK");
  });

  it("uses the lesson title for lessons and quizzes", () => {
    const lesson = academyCopy.en.lessons.find((item) => item.id === "fake-job")!.title;
    expect(documentTitle("/academy/fake-job", "en")).toBe(`${lesson} · Scam Academy · ScamShield LK`);
    expect(documentTitle("/academy/fake-job/quiz", "en")).toBe(`Quiz: ${lesson} · ScamShield LK`);
  });

  it("falls back to the not-found title for unknown paths and lessons", () => {
    expect(documentTitle("/nope", "en")).toBe("We could not find that page · ScamShield LK");
    expect(documentTitle("/academy/missing-lesson", "en")).toBe("We could not find that page · ScamShield LK");
    expect(documentTitle("/academy/%E0%A4", "en")).toBe("We could not find that page · ScamShield LK");
  });

  it("gives every route a distinct, translated title in each language", () => {
    for (const locale of ["en", "si", "ta"] as const) {
      const titles = routes.map((route) => documentTitle(route, locale));
      expect(new Set(titles).size).toBe(routes.length);
      for (const title of titles) expect(title).toMatch(/ · ScamShield LK$/);
    }
    for (const route of routes) {
      expect(documentTitle(route, "si")).not.toBe(documentTitle(route, "en"));
      expect(documentTitle(route, "ta")).not.toBe(documentTitle(route, "en"));
    }
  });
});
