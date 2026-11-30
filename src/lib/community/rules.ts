import { z } from "zod";

export const GENDERS = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
  { id: "non_binary", label: "Non-binary" },
  { id: "other", label: "Other" },
  { id: "prefer_not_to_say", label: "Prefer not to say" },
] as const;
export const INTEREST_GROUPS = {
  Entertainment: ["Movies", "Music", "Web Series", "Anime", "Gaming"],
  Lifestyle: ["Travel", "Food", "Fitness", "Photography", "Fashion"],
  Hobbies: ["Reading", "Technology", "Startups", "Sports", "Art", "Dancing", "Cooking", "Nature"],
  Social: ["Making Friends", "Conversations", "Meeting New People", "Learning New Things"],
} as const;
export const interestId = (label: string) => label.toLowerCase().replaceAll(" ", "_");
export const INTERESTS = Object.values(INTEREST_GROUPS)
  .flat()
  .map((label) => ({ id: interestId(label), label }));
export const MIN_INTERESTS = 3;
export const MAX_INTERESTS = 15;
export const RADIUS_TIERS = [50, 75, 100, 150, 200, 250] as const;
export const TARGET_PROFILES = 20;

export function ageOn(birthDate: string, today = new Date()): number {
  const birth = new Date(`${birthDate}T00:00:00Z`);
  let age = today.getUTCFullYear() - birth.getUTCFullYear();
  if (
    today.getUTCMonth() < birth.getUTCMonth() ||
    (today.getUTCMonth() === birth.getUTCMonth() && today.getUTCDate() < birth.getUTCDate())
  )
    age--;
  return age;
}
export const profileSchema = z
  .object({
    displayName: z.string().trim().min(1, "Enter your display name.").max(40),
    birthDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your birthday.")
      .refine((value) => {
        const date = new Date(`${value}T00:00:00Z`);
        return (
          !Number.isNaN(date.getTime()) &&
          date.toISOString().slice(0, 10) === value &&
          ageOn(value) >= 18 &&
          ageOn(value) <= 120
        );
      }, "You must be at least 18 years old. Enter a valid birthday."),
    bio: z.string().trim().min(1, "Add a short bio.").max(300),
    city: z.string().trim().min(1, "Enter your city.").max(60),
    gender: z.enum(["male", "female", "non_binary", "other", "prefer_not_to_say"]),
    interestedIn: z
      .array(z.enum(["male", "female", "non_binary", "other"]))
      .min(1, "Choose who you would like to meet.")
      .max(4),
    interests: z
      .array(z.string())
      .min(3, "Pick at least 3 interests.")
      .max(15, "Choose no more than 15 interests.")
      .refine(
        (ids) =>
          new Set(ids).size === ids.length && ids.every((id) => INTERESTS.some((i) => i.id === id)),
        "Choose valid interests.",
      ),
    // Client photo choices are ignored; the server assigns and preserves the portrait.
    photoPath: z.string().default(""),
    minAge: z.number().int().min(18).max(120),
    maxAge: z.number().int().min(18).max(120),
    discoverable: z.boolean(),
  })
  .refine((v) => v.minAge <= v.maxAge, {
    message: "Minimum age must not exceed maximum age.",
    path: ["minAge"],
  });
export type ProfileInput = z.infer<typeof profileSchema>;
export type ProfileData = {
  displayName: string;
  birthDate: string;
  bio: string;
  city: string;
  gender: string;
  interestedIn: string[];
  interests: string[];
  photoPath: string;
  photoUrl: string | null;
  minAge: number;
  maxAge: number;
  discoverable: boolean;
  complete: boolean;
  hasLocation: boolean;
};
export type PersonCard = {
  id: string;
  name: string;
  age: number;
  city: string;
  bio: string;
  distance: number | null;
  interests: string[];
  sharedInterests: string[];
  photoUrl: string | null;
};
export function rankAndExpand<
  T extends { distance_km: number; shared_count: number; photo_count: number; user_id: string },
>(rows: T[]) {
  const radius =
    RADIUS_TIERS.find(
      (tier) => rows.filter((r) => r.distance_km <= tier).length >= TARGET_PROFILES,
    ) ?? 250;
  const profiles = rows
    .filter((r) => r.distance_km <= radius)
    .sort(
      (a, b) =>
        b.shared_count - a.shared_count ||
        a.distance_km - b.distance_km ||
        b.photo_count - a.photo_count ||
        a.user_id.localeCompare(b.user_id),
    )
    .slice(0, TARGET_PROFILES);
  return { radius, profiles };
}
