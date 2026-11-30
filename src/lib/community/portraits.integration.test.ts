import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, afterEach, describe, it, expect } from "vitest";
import type { Database } from "@/integrations/supabase/types";

const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
let db: SupabaseClient<Database> | undefined;
let ids: string[] = [];
function client() {
  if (!db) throw new Error("Missing test database");
  return db;
}
async function assign(user: string, gender: string) {
  const result = await client().rpc("assign_raave_avatar", { p_user: user, p_gender: gender });
  if (result.error) throw result.error;
  return result.data;
}
describe.skipIf(!url || !key)("Stable database portrait assignments", () => {
  beforeEach(() => {
    if (!url || !key) throw new Error("Missing test credentials");
    db = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
            headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    ids = Array.from({ length: 5 }, () => `portrait_spec_${crypto.randomUUID()}`);
  });
  afterEach(async () => {
    const result = await client().from("profiles").delete().in("user_id", ids);
    if (result.error) throw result.error;
  });
  function id(i: number) {
    const value = ids[i];
    if (!value) throw new Error("Missing test member");
    return value;
  }
  it("assigns gender-matching collections and neutral defaults for all other selections", async () => {
    for (const [i, gender] of [
      "male",
      "female",
      "non_binary",
      "other",
      "prefer_not_to_say",
    ].entries()) {
      const group = i < 2 ? gender : "neutral";
      expect(await assign(id(i), gender)).toMatch(new RegExp(`/predefined/${group}-\\d{2}$`));
    }
  });
  it("assigns once under concurrent requests and retains the photo after a gender change", async () => {
    const paths = await Promise.all(Array.from({ length: 8 }, () => assign(id(0), "male")));
    expect(new Set(paths).size).toBe(1);
    expect(await assign(id(0), "female")).toBe(paths[0]);
    const rows = await client().from("user_photos").select("id").eq("user_id", id(0));
    expect(rows.error).toBeNull();
    expect(rows.data).toHaveLength(1);
  });
  it("preserves an existing personal photo", async () => {
    const user = id(0);
    const p = await client().from("profiles").insert({ user_id: user, gender: "male" });
    if (p.error) throw p.error;
    const photo = `${user}/existing.jpg`;
    const insert = await client()
      .from("user_photos")
      .insert({ user_id: user, storage_path: photo });
    if (insert.error) throw insert.error;
    expect(await assign(user, "female")).toBe(photo);
  });
  it("completes onboarding without an upload and cannot use another member's photo", async () => {
    const result = await client().rpc("save_raave_profile", {
      p_user: id(0),
      p_profile: {
        display_name: "Test",
        birth_date: "1995-01-01",
        bio: "Temporary test",
        city: "Test city",
        gender: "female",
        discoverable: true,
      },
      p_interests: ["movies", "music", "gaming"],
      p_preferences: { interested_in: ["male"], min_age: 18, max_age: 99 },
      p_photo: `${id(1)}/other.jpg`,
    });
    expect(result.error).toBeNull();
    const profile = await client()
      .from("profiles")
      .select("onboarding_completed_at")
      .eq("user_id", id(0))
      .single();
    expect(profile.data?.onboarding_completed_at).toBeTruthy();
    expect(await assign(id(0), "male")).toMatch(/\/predefined\/female-\d{2}$/);
  });
});
