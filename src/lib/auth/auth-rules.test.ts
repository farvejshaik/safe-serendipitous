import { describe, expect, it } from "vitest";
import { validateOnboarding } from "./onboarding";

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
