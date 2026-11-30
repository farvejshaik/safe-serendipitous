import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/integrations/supabase/types";

const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
const enabled = Boolean(url && key);
let db: SupabaseClient<Database> | undefined;
let ids: string[] = [];
let a = "",
  b = "";
function client() {
  if (!db) throw new Error("Test database is unavailable");
  return db;
}
function ok(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
async function feed(id = a) {
  const { data, error } = await client().rpc("discovery_candidates", { p_user: id, p_max_km: 250 });
  ok(error);
  return data ?? [];
}
async function choose(from: string, to: string, action: string) {
  const result = await client().rpc("record_swipe", {
    p_swiper: from,
    p_target: to,
    p_action: action,
  });
  ok(result.error);
  return result.data as { matched: boolean; duplicate: boolean };
}

// Isolated short-lived fixtures, far from normal discovery areas. No fixtures survive a test.
describe.skipIf(!enabled)("PostgreSQL discovery and mutual-match invariants", () => {
  beforeEach(async () => {
    if (!url || !key) throw new Error("Missing database test configuration");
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
    const prefix = `raave_spec_${crypto.randomUUID()}`;
    a = `${prefix}_a`;
    b = `${prefix}_b`;
    ids = [a, b];
    ok(
      (
        await client()
          .from("profiles")
          .insert(
            ids.map((user_id) => ({
              user_id,
              display_name: "Isolated test member",
              birth_date: "1995-01-01",
              bio: "Temporary automated test fixture",
              city: "Test region",
              gender: "female",
              onboarding_completed_at: new Date().toISOString(),
            })),
          )
      ).error,
    );
    ok(
      (
        await client()
          .from("user_preferences")
          .insert(
            ids.map((user_id) => ({
              user_id,
              interested_in: ["female"],
              min_age: 18,
              max_age: 99,
            })),
          )
      ).error,
    );
    ok(
      (
        await client()
          .from("user_locations")
          .insert(ids.map((user_id) => ({ user_id, latitude: -70, longitude: 30 })))
      ).error,
    );
    ok(
      (
        await client()
          .from("user_photos")
          .insert(ids.map((user_id) => ({ user_id, storage_path: `${user_id}/fixture.png` })))
      ).error,
    );
    ok(
      (
        await client()
          .from("user_interests")
          .insert(
            ids.flatMap((user_id) =>
              ["music", "travel", "movies"].map((interest_id) => ({ user_id, interest_id })),
            ),
          )
      ).error,
    );
  });
  afterEach(async () => {
    if (db && ids.length) ok((await db.from("profiles").delete().in("user_id", ids)).error);
  });
  it("excludes the current member and counts actual shared interests", async () => {
    const rows = await feed();
    expect(rows.map((r) => r.user_id)).not.toContain(a);
    expect(rows.find((r) => r.user_id === b)?.shared_count).toBe(3);
  });
  it("creates no match on a one-way LIKE", async () => {
    expect((await choose(a, b, "like")).matched).toBe(false);
    expect((await client().from("matches").select("id").eq("user_a", a)).data).toHaveLength(0);
  });
  it("PASS never creates a match even when the other member likes", async () => {
    await choose(b, a, "like");
    expect((await choose(a, b, "pass")).matched).toBe(false);
    const rows = await client().from("matches").select("id").eq("user_a", a);
    expect(rows.data).toHaveLength(0);
  });
  it("creates one match and one conversation with two members on concurrent mutual likes", async () => {
    await Promise.all([choose(a, b, "like"), choose(b, a, "like")]);
    const matches = await client().from("matches").select("id").eq("user_a", a).eq("user_b", b);
    expect(matches.data).toHaveLength(1);
    const id = matches.data?.[0]?.id;
    if (!id) throw new Error("Match missing");
    const conversations = await client().from("conversations").select("id").eq("match_id", id);
    expect(conversations.data).toHaveLength(1);
    const conversationId = conversations.data?.[0]?.id;
    if (!conversationId) throw new Error("Conversation missing");
    const members = await client()
      .from("conversation_members")
      .select("user_id")
      .eq("conversation_id", conversationId);
    expect(members.data?.map((m) => m.user_id).sort()).toEqual([a, b]);
  });
  it("makes duplicate submissions idempotent and excludes previously swiped profiles", async () => {
    await choose(a, b, "pass");
    expect((await choose(a, b, "like")).duplicate).toBe(true);
    const rows = await client()
      .from("user_swipes")
      .select("action")
      .eq("swiper_id", a)
      .eq("target_id", b);
    expect(rows.data).toEqual([{ action: "pass" }]);
    expect((await feed()).map((r) => r.user_id)).not.toContain(b);
  });
  it("prevents self-swiping and self-matching", async () => {
    const result = await client().rpc("record_swipe", {
      p_swiper: a,
      p_target: a,
      p_action: "like",
    });
    expect(result.error).not.toBeNull();
  });
  it("blocks discovery and matched conversations in both directions", async () => {
    await choose(a, b, "like");
    await choose(b, a, "like");
    ok((await client().rpc("block_raave_user", { p_user: a, p_target: b })).error);
    expect(await feed(a)).toHaveLength(0);
    expect(await feed(b)).toHaveLength(0);
    for (const id of ids) {
      const rows = await client().rpc("raave_connections", { p_user: id });
      ok(rows.error);
      expect(rows.data).toHaveLength(0);
    }
  });
  it("excludes suspended, banned and deleted profiles", async () => {
    for (const status of ["suspended", "banned", "deleted"]) {
      ok(
        (await client().from("profiles").update({ account_status: status }).eq("user_id", b)).error,
      );
      expect((await feed()).map((r) => r.user_id)).not.toContain(b);
    }
  });
  it("excludes incomplete profiles and members who disabled discovery", async () => {
    ok(
      (await client().from("profiles").update({ onboarding_completed_at: null }).eq("user_id", b))
        .error,
    );
    expect(await feed()).toHaveLength(0);
    ok(
      (
        await client()
          .from("profiles")
          .update({ onboarding_completed_at: new Date().toISOString(), discoverable: false })
          .eq("user_id", b)
      ).error,
    );
    expect(await feed()).toHaveLength(0);
  });
  it("enforces gender and age preferences", async () => {
    ok(
      (
        await client()
          .from("user_preferences")
          .update({ interested_in: ["male"] })
          .eq("user_id", a)
      ).error,
    );
    expect(await feed()).toHaveLength(0);
    ok(
      (
        await client()
          .from("user_preferences")
          .update({ interested_in: ["female"], max_age: 20 })
          .eq("user_id", a)
      ).error,
    );
    expect(await feed()).toHaveLength(0);
  });
  it("excludes profiles beyond the 250 km maximum", async () => {
    ok((await client().from("user_locations").update({ latitude: -60 }).eq("user_id", b)).error);
    expect(await feed()).toHaveLength(0);
  });
  it("uses the exact radius tiers in the live database and returns at most 20 profiles", async () => {
    const extra = Array.from({ length: 19 }, (_, index) => `${a}_extra_${index}`);
    ids.push(...extra);
    ok(
      (
        await client()
          .from("profiles")
          .insert(
            extra.map((user_id) => ({
              user_id,
              display_name: "Isolated test member",
              birth_date: "1995-01-01",
              bio: "Temporary automated test",
              city: "Test region",
              gender: "female",
              onboarding_completed_at: new Date().toISOString(),
            })),
          )
      ).error,
    );
    ok(
      (
        await client()
          .from("user_locations")
          .insert(extra.map((user_id) => ({ user_id, latitude: -70, longitude: 30 })))
      ).error,
    );
    ok(
      (
        await client()
          .from("user_photos")
          .insert(extra.map((user_id) => ({ user_id, storage_path: `${user_id}/fixture.png` })))
      ).error,
    );
    const targets = [b, ...extra];
    for (const [distance, expectedRadius] of [
      [40, 50],
      [70, 75],
      [90, 100],
      [130, 150],
      [190, 200],
      [230, 250],
    ]) {
      if (distance === undefined || expectedRadius === undefined)
        throw new Error("Missing test radius");
      ok(
        (
          await client()
            .from("user_locations")
            .update({ latitude: -70 + distance / 111.2 })
            .in("user_id", targets)
        ).error,
      );
      const result = await client().rpc("raave_discovery_feed", { p_user: a });
      ok(result.error);
      const value = result.data as { radius: number; profiles: unknown[] };
      expect(value.radius).toBe(expectedRadius);
      expect(value.profiles).toHaveLength(20);
    }
  });
  it("rejects under-18 birthdays in the database", async () => {
    const result = await client()
      .from("profiles")
      .update({ birth_date: "2020-01-01" })
      .eq("user_id", b);
    expect(result.error).not.toBeNull();
  });
});
