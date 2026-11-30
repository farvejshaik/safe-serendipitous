import { createServerFn } from "@tanstack/react-start";
import { auth, clerkClient } from "@clerk/tanstack-react-start/server";

export type AuthState = { userId: string | null; onboardingComplete: boolean };
export type MyProfile = {
  firstName: string;
  interests: string[];
  email: string | null;
  memberSince: number;
};

/** Public session check for route navigation, not an authorization substitute. */
export const getAuthState = createServerFn({ method: "GET" }).handler(
  async (): Promise<AuthState> => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) return { userId: null, onboardingComplete: false };
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data, error } = await db
      .from("profiles")
      .select("onboarding_completed_at,account_status")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw new Error("We couldn’t check your profile. Please try again.");
    if (data && data.account_status !== "active") throw new Error("Your account is unavailable.");
    return { userId, onboardingComplete: Boolean(data?.onboarding_completed_at) };
  },
);

/** The member's own dashboard data, never another user's contact information. */
export const getMyProfile = createServerFn({ method: "GET" }).handler(
  async (): Promise<MyProfile> => {
    const { memberAccess, checkDb } = await import("@/lib/community/access.server");
    const { userId, db, profile } = await memberAccess();
    const user = await clerkClient().users.getUser(userId);
    const { data, error } = await db
      .from("user_interests")
      .select("interests(label)")
      .eq("user_id", userId);
    checkDb(error);
    return {
      firstName: profile?.display_name ?? user.firstName ?? "",
      interests: data?.map((i) => i.interests?.label ?? "") ?? [],
      email: user.primaryEmailAddress?.emailAddress ?? null,
      memberSince: user.createdAt,
    };
  },
);
