import { describe, expect, it } from "vitest";
import { checkUsernameFormat, normalizeUsername } from "./username";

describe("normalizeUsername", () => {
  it("trims and lowercases", () => {
    expect(normalizeUsername("  Demo_Learner ")).toBe("demo_learner");
  });

  it("ignores non-string form values", () => {
    expect(normalizeUsername(null)).toBe("");
    expect(normalizeUsername(undefined)).toBe("");
  });
});

describe("checkUsernameFormat", () => {
  it.each(["abc", "demo_learner", "user2026", "a".repeat(20)])("accepts %s", (name) => {
    expect(checkUsernameFormat(name)).toBeNull();
  });

  it.each(["ab", "a".repeat(21), "123456", "has space", "dash-name", "émile", "___"])(
    "rejects %s as invalid",
    (name) => {
      expect(checkUsernameFormat(name)).toBe("invalid");
    },
  );

  it.each(["admin", "my_bank_help", "policeofficer", "scamshield_team", "cert_lk"])(
    "rejects %s as reserved",
    (name) => {
      expect(checkUsernameFormat(name)).toBe("reserved");
    },
  );
});
