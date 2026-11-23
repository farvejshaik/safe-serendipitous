import { describe, expect, it } from "vitest";
import { toE164India, phoneValidationMessage } from "./phone";
import { validateOnboarding } from "./onboarding";

describe("Indian mobile numbers", () => {
  it("accepts a 10-digit number starting 6-9 and adds +91", () => {
    expect(toE164India("98765 43210")).toBe("+919876543210");
    expect(toE164India("+91 98765-43210")).toBe("+919876543210");
  });
  it("rejects numbers that are not Indian mobiles", () => {
    expect(toE164India("5876543210")).toBeNull();
    expect(toE164India("987654321")).toBeNull();
    expect(phoneValidationMessage("12345")).toBe("Mobile numbers have 10 digits.");
  });
});

describe("Profile setup (name + interests)", () => {
  const three = ["Travel", "Books", "Gaming"];
  it("requires a name", () => {
    expect(() => validateOnboarding({ firstName: "  ", interests: three })).toThrow();
  });
  it("requires at least 3 known interests", () => {
    expect(() => validateOnboarding({ firstName: "Ananya", interests: ["Travel", "Books"] })).toThrow();
    expect(() => validateOnboarding({ firstName: "Ananya", interests: ["Travel", "Books", "Hacking"] })).toThrow();
  });
  it("saves a trimmed name and the picked interests", () => {
    expect(validateOnboarding({ firstName: " Ananya ", interests: three })).toEqual({ firstName: "Ananya", interests: three });
  });
});
