import { createServerFn } from "@tanstack/react-start";
import { auth, clerkClient } from "@clerk/tanstack-react-start/server";
import { validateOnboarding } from "./onboarding";

export type AuthState = {
  userId: string | null;
  onboardingComplete: boolean;
};

/**
 * Verified on the server from the Clerk session cookie/token — never trusts a user ID from the browser.
 * Onboarding status lives in Clerk publicMetadata, which only the server (secret key) can write.
 */
export const getAuthState = createServerFn({ method: "GET" }).handler(async (): Promise<AuthState> => {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) return { userId: null, onboardingComplete: false };
  const user = await clerkClient().users.getUser(userId);
  return { userId, onboardingComplete: user.publicMetadata?.["onboardingComplete"] === true };
});

export const completeOnboarding = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => validateOnboarding(input))
  .handler(async ({ data }) => {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Please sign in again.");
    const client = clerkClient();
    await client.users.updateUser(userId, { firstName: data.firstName });
    await client.users.updateUserMetadata(userId, {
      publicMetadata: { onboardingComplete: true, interests: data.interests },
    });
    return { ok: true as const };
  });
