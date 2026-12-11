import { describe, expect, it } from "vitest";
import { parseReviewPhone, parseSignInPhone } from "@/lib/hosted/phone";
import { parseHostedSettingsForm } from "@/lib/hosted/settings-form";

describe("261 the store review number need not be a real number", () => {
  it("keeps a real number as it parses, and any other country with +", () => {
    expect(parseReviewPhone("+90 555 000 00 00", "+90")?.e164).toBe("+905550000000");
    expect(parseReviewPhone("+20 100 000 0000", "+90")?.e164).toBe("+201000000000");
    expect(parseReviewPhone("+1 555 000 0000", "+90")?.e164).toBe("+15550000000");
    expect(parseReviewPhone("+44 7700 900000", "+90")?.e164).toBe("+447700900000");
    expect(parseReviewPhone("0044 7700 900000", "+90")?.e164).toBe("+447700900000");
  });

  it("refuses too short, too long, an unknown country code and a national number that isn't real", () => {
    expect(parseReviewPhone("+1 555", "+90")).toBeNull();
    expect(parseReviewPhone("+1 555 000 0000 0000 0", "+90")).toBeNull();
    expect(parseReviewPhone("+999 1234 5678", "+90")).toBeNull();
    expect(parseReviewPhone("01012345678", "+90")).toBeNull();
  });

  it("signs in a number that isn't real only when it is the review number", () => {
    expect(parseSignInPhone("+1", "555 000 0000", "+15550000000")?.e164).toBe("+15550000000");
    expect(parseSignInPhone("+1", "+1 555 000 0000", "+15550000000")?.e164).toBe("+15550000000");
    expect(parseSignInPhone("+1", "555 000 0001", "+15550000000")).toBeNull();
    expect(parseSignInPhone("+1", "555 000 0000", null)).toBeNull();
    expect(parseSignInPhone("+90", "532 123 45 67", null)?.e164).toBe("+905321234567");
  });

  it("the settings form keeps it, and its error names the country code", () => {
    const base = { signupAllowed: "on", defaultCountryCode: "90", deviceLimit: "3" };
    const ok = parseHostedSettingsForm({ ...base, reviewPhone: "+1 555 000 0000", reviewCode: "246810" });
    expect(ok.ok && ok.value.reviewPhone).toBe("+15550000000");
    const bad = parseHostedSettingsForm({ ...base, reviewPhone: "12", reviewCode: "246810" });
    expect(bad.ok).toBe(false);
    expect(!bad.ok && bad.errors.reviewPhone).toBe("Enter the number with + and its country code, like +20 100 000 0000.");
  });
});
