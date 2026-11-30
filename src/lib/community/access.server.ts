import { auth } from "@clerk/tanstack-react-start/server";

/** Clerk owns identity. Tables deny browser access; every server request scopes by verified Clerk id. */
export async function memberAccess() {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) throw new Error("Please sign in again.");
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: profile, error } = await db
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  checkDb(error);
  if (profile && profile.account_status !== "active")
    throw new Error("Your account is unavailable.");
  return { userId, db, profile };
}
export function checkDb(error: { message: string } | null) {
  if (error) {
    console.error("RaaVe data operation failed:", error.message);
    throw new Error("We couldn't complete that request. Please try again.");
  }
}
