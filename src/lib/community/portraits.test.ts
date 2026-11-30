import { describe, expect, it } from "vitest";
import { predefinedPortraitUrl, portraitCatalog } from "./portraits";

describe("Predefined portrait media", () => {
  it("resolves all 10 male and 10 female generated portraits", () => {
    for (const group of ["male", "female"]) {
      for (let i = 1; i <= 10; i++) {
        const id = `${group}-${String(i).padStart(2, "0")}`;
        expect(portraitCatalog[id]).toBeTruthy();
        expect(predefinedPortraitUrl(`member/predefined/${id}`)).toBe(portraitCatalog[id]);
      }
    }
  });
  it("resolves four neutral defaults and does not interpret personal uploads as avatars", () => {
    for (let i = 1; i <= 4; i++) {
      expect(predefinedPortraitUrl(`member/predefined/neutral-0${i}`)).toBeTruthy();
    }
    expect(predefinedPortraitUrl("member/upload.jpg")).toBeNull();
    expect(predefinedPortraitUrl("member/predefined/male-99")).toBeNull();
  });
});
