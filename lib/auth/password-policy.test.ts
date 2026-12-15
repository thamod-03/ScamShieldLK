import { describe, expect, it } from "vitest";
import { checkNewPassword, normalizeEmail } from "./password-policy";

describe("checkNewPassword", () => {
  it("accepts letters and digits of valid length", () => {
    expect(checkNewPassword("LocalOnly2026", "LocalOnly2026")).toBeNull();
  });

  it.each([
    ["short1", "too_short"],
    ["onlyletters", "needs_letter_and_number"],
    ["12345678", "needs_letter_and_number"],
    ["a1" + "x".repeat(71), "too_long"],
  ])("rejects %s as %s", (password, issue) => {
    expect(checkNewPassword(password, password)).toBe(issue);
  });

  it("counts bytes, not characters, against the bcrypt limit", () => {
    const sinhala = "අ".repeat(24) + "1"; // 25 characters, 73 bytes
    expect(checkNewPassword(sinhala, sinhala)).toBe("too_long");
  });

  it("accepts Sinhala and Tamil letters", () => {
    expect(checkNewPassword("தமிழ்தமிழ்1", "தமிழ்தமிழ்1")).toBeNull();
  });

  it("requires a matching confirmation", () => {
    expect(checkNewPassword("LocalOnly2026", "LocalOnly2027")).toBe("mismatch");
  });
});

describe("normalizeEmail", () => {
  it("trims a valid address", () => {
    expect(normalizeEmail("  person@example.test ")).toBe("person@example.test");
  });

  it.each([null, "", "no-at-sign", "a@b", "two@@example.test", `${"a".repeat(250)}@x.test`])(
    "rejects %s",
    (value) => {
      expect(normalizeEmail(value)).toBeNull();
    },
  );
});
