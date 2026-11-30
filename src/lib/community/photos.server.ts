import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { predefinedPortraitUrl } from "./portraits";

/** Shared fictional media is public; legacy personal uploads retain private signed reads. */
export async function profilePhotoUrl(db: SupabaseClient<Database>, path: string | null) {
  if (!path) return null;
  if (path.includes("/predefined/")) return predefinedPortraitUrl(path);
  const { data, error } = await db.storage.from("profile-photos").createSignedUrl(path, 600);
  if (error) throw new Error("We couldn't load your profile photo. Please try again.");
  return data?.signedUrl ?? null;
}
