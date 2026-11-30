import { describe, expect, it } from "vitest";
import {
  ageOn,
  INTERESTS,
  profileSchema,
  rankAndExpand,
  RADIUS_TIERS,
  type ProfileInput,
} from "./rules";

const profile: ProfileInput = {
  displayName: "Ananya",
  birthDate: "1999-05-18",
  bio: "Photography and weekend hikes.",
  city: "Mumbai",
  gender: "female",
  interestedIn: ["male", "female"],
  interests: ["photography", "nature", "music"],
  photoPath: "user_test/photo.jpg",
  minAge: 18,
  maxAge: 40,
  discoverable: true,
};
describe("RaaVe profile rules", () => {
  it("allows profile completion without a photo upload", () => {
    const { photoPath: _photo, ...withoutPhoto } = profile;
    expect(profileSchema.parse(withoutPhoto).photoPath).toBe("");
    expect(profileSchema.safeParse({ ...profile, photoPath: "" }).success).toBe(true);
  });
  it("requires at least 3 interests", () => {
    expect(profileSchema.safeParse({ ...profile, interests: ["music", "nature"] }).success).toBe(
      false,
    );
    expect(profileSchema.safeParse(profile).success).toBe(true);
  });
  it("allows 15 interests and rejects 16", () => {
    expect(
      profileSchema.safeParse({ ...profile, interests: INTERESTS.slice(0, 15).map((i) => i.id) })
        .success,
    ).toBe(true);
    expect(
      profileSchema.safeParse({ ...profile, interests: INTERESTS.slice(0, 16).map((i) => i.id) })
        .success,
    ).toBe(false);
  });
  it("requires adults aged 18 or older on their actual birthday", () => {
    expect(ageOn("2008-11-24", new Date("2026-11-23T23:59:59Z"))).toBe(17);
    expect(ageOn("2008-11-24", new Date("2026-11-24T00:00:00Z"))).toBe(18);
    expect(profileSchema.safeParse({ ...profile, birthDate: "2020-01-01" }).success).toBe(false);
  });
  it("keeps own gender distinct from multiple discovery preferences", () => {
    const parsed = profileSchema.parse(profile);
    expect(parsed.gender).toBe("female");
    expect(parsed.interestedIn).toEqual(["male", "female"]);
    expect(profileSchema.safeParse({ ...profile, interestedIn: [] }).success).toBe(false);
  });
  it("rejects unknown/duplicate interests and invalid age preferences", () => {
    expect(
      profileSchema.safeParse({ ...profile, interests: ["music", "nature", "fake"] }).success,
    ).toBe(false);
    expect(profileSchema.safeParse({ ...profile, minAge: 17 }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, minAge: 45, maxAge: 35 }).success).toBe(false);
  });
});
describe("Location discovery configuration", () => {
  const row = (id: string, distance: number, shared = 1) => ({
    user_id: id,
    distance_km: distance,
    shared_count: shared,
    photo_count: 1,
  });
  it("keeps the finalized expansion tiers", () =>
    expect(RADIUS_TIERS).toEqual([50, 75, 100, 150, 200, 250]));
  it("starts at 50 km when 20 eligible profiles are available", () => {
    const rows = Array.from({ length: 20 }, (_, i) => row(String(i), 40));
    expect(rankAndExpand([...rows, row("far", 60)]).radius).toBe(50);
    expect(rankAndExpand(rows).profiles).toHaveLength(20);
  });
  it("expands progressively to the first radius with 20 profiles", () => {
    const rows = Array.from({ length: 19 }, (_, i) => row(String(i), 40));
    expect(rankAndExpand([...rows, row("extra", 70)]).radius).toBe(75);
    expect(rankAndExpand([...rows, row("extra", 90)]).radius).toBe(100);
  });
  it("never includes profiles beyond 250 km", () => {
    const ranked = rankAndExpand([row("near", 249), row("far", 251)]);
    expect(ranked.radius).toBe(250);
    expect(ranked.profiles.map((r) => r.user_id)).toEqual(["near"]);
  });
  it("ranks actual shared interests first, then distance, without compatibility scores", () => {
    const result = rankAndExpand([
      row("close", 5, 1),
      row("shared", 20, 3),
      row("same-closer", 10, 3),
    ]);
    expect(result.profiles.map((r) => r.user_id)).toEqual(["same-closer", "shared", "close"]);
  });
});
