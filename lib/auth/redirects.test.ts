import { describe, expect, it } from "vitest";
import { safeNextPath } from "./redirects";

const FALLBACK = "/account";

describe("safeNextPath", () => {
  it.each([
    ["/academy", "/academy"],
    ["/radar?district=colombo", "/radar?district=colombo"],
    ["/reset-password#token", "/reset-password"],
    ["/a/../account", "/account"],
  ])("keeps same-site path %s", (value, expected) => {
    expect(safeNextPath(value, FALLBACK)).toBe(expected);
  });

  it.each([
    null,
    undefined,
    "",
    "https://evil.example.test/",
    "//evil.example.test/",
    "/\\evil.example.test/",
    "\\\\evil.example.test",
    "javascript:alert(1)",
    "academy",
    "/" + "a".repeat(200),
  ])("falls back for %s", (value) => {
    expect(safeNextPath(value, FALLBACK)).toBe(FALLBACK);
  });

  it("does not let tab or newline tricks escape the site", () => {
    expect(safeNextPath("/\t/evil.example.test", FALLBACK)).not.toMatch(/^\/\//);
    expect(safeNextPath("/\n/evil.example.test", FALLBACK)).not.toMatch(/^\/\//);
  });
});
