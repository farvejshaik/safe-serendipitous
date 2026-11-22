/** Shared onboarding rules — used by the form and re-checked on the server. */
export const INTEREST_OPTIONS = [
  "Indie music", "Travel", "Gaming", "Cooking", "Books", "Fitness", "Photography",
  "Movies", "Startups", "Art", "Football", "Cricket", "Languages", "Podcasts", "Hiking", "Dance",
] as const;

export const MIN_INTERESTS = 3;
export const MAX_INTERESTS = 10;
export const NAME_MAX = 40;

export type OnboardingInput = { firstName: string; interests: string[] };

export function validateOnboarding(input: unknown): OnboardingInput {
  const obj = (input ?? {}) as Record<string, unknown>;
  const firstName = typeof obj['firstName'] === "string" ? obj['firstName'].trim() : "";
  if (firstName.length < 1 || firstName.length > NAME_MAX) {
    throw new Error(`Name must be 1–${NAME_MAX} characters.`);
  }
  if (!/^[\p{L}\p{M} .'-]+$/u.test(firstName)) {
    throw new Error("Name can only contain letters, spaces, apostrophes and hyphens.");
  }
  const raw = Array.isArray(obj['interests']) ? obj['interests'] : [];
  const allowed = new Set<string>(INTEREST_OPTIONS);
  const interests = [...new Set(raw.filter((i): i is string => typeof i === "string" && allowed.has(i)))];
  if (interests.length < MIN_INTERESTS || interests.length > MAX_INTERESTS) {
    throw new Error(`Pick between ${MIN_INTERESTS} and ${MAX_INTERESTS} interests.`);
  }
  return { firstName, interests };
}
