import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { profileSchema, rankAndExpand, type PersonCard, type ProfileData } from "./rules";

export const getProfile = createServerFn({ method: "GET" }).handler(async (): Promise<ProfileData> => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db, profile: p } = await memberAccess();
  const [pref, picks, photo, location] = await Promise.all([
    db.from("user_preferences").select("*").eq("user_id", userId).maybeSingle(),
    db.from("user_interests").select("interest_id").eq("user_id", userId),
    db.from("user_photos").select("storage_path").eq("user_id", userId).order("position").limit(1),
    db.from("user_locations").select("user_id").eq("user_id", userId).maybeSingle(),
  ]);
  [pref.error, picks.error, photo.error, location.error].forEach(checkDb);
  const path = photo.data?.[0]?.storage_path ?? "";
  const image = path ? await db.storage.from("profile-photos").createSignedUrl(path, 600) : null;
  return {
    displayName: p?.display_name ?? "", birthDate: p?.birth_date ?? "", bio: p?.bio ?? "", city: p?.city ?? "",
    gender: p?.gender ?? "", interestedIn: pref.data?.interested_in ?? [], interests: picks.data?.map(i => i.interest_id) ?? [],
    photoPath: path, photoUrl: image?.data?.signedUrl ?? null, minAge: pref.data?.min_age ?? 18, maxAge: pref.data?.max_age ?? 99,
    discoverable: p?.discoverable ?? true, complete: Boolean(p?.onboarding_completed_at), hasLocation: Boolean(location.data),
  };
});

export const saveProfile = createServerFn({ method: "POST" }).validator((input: unknown) => profileSchema.parse(input)).handler(async ({ data }) => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db } = await memberAccess();
  if (!data.photoPath.startsWith(`${userId}/`)) throw new Error("Upload your own profile photo.");
  const { error } = await db.rpc("save_raave_profile", {
    p_user: userId, p_profile: { display_name: data.displayName, birth_date: data.birthDate, bio: data.bio, city: data.city, gender: data.gender, discoverable: data.discoverable },
    p_interests: data.interests, p_preferences: { interested_in: data.interestedIn, min_age: data.minAge, max_age: data.maxAge }, p_photo: data.photoPath,
  });
  checkDb(error);
  return { ok: true };
});

export const preparePhoto = createServerFn({ method: "POST" }).validator((input: unknown) => z.object({ type: z.enum(["image/jpeg", "image/png", "image/webp"]), size: z.number().positive().max(5 * 1024 * 1024) }).parse(input)).handler(async ({ data }) => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db } = await memberAccess();
  const path = `${userId}/${crypto.randomUUID()}.${data.type === "image/jpeg" ? "jpg" : data.type.split("/")[1]}`;
  const { data: upload, error } = await db.storage.from("profile-photos").createSignedUploadUrl(path);
  checkDb(error);
  if (!upload) throw new Error("We couldn't prepare your photo upload.");
  return { path, token: upload.token };
});

export const saveLocation = createServerFn({ method: "POST" }).validator((input: unknown) => z.object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) }).parse(input)).handler(async ({ data }) => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db, profile } = await memberAccess();
  if (!profile?.onboarding_completed_at) throw new Error("Complete your profile first.");
  const { error } = await db.from("user_locations").upsert({ user_id: userId, ...data, updated_at: new Date().toISOString() });
  checkDb(error);
  return { ok: true };
});

export const getFeed = createServerFn({ method: "GET" }).handler(async () => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db, profile } = await memberAccess();
  if (!profile?.onboarding_completed_at) return { profiles: [] as PersonCard[], radius: 50, needsLocation: false, paused: false };
  const { data: location, error: locationError } = await db.from("user_locations").select("user_id").eq("user_id", userId).maybeSingle();
  checkDb(locationError);
  if (!location || !profile.discoverable) return { profiles: [] as PersonCard[], radius: 50, needsLocation: !location, paused: !profile.discoverable };
  const { data: rows, error } = await db.rpc("discovery_candidates", { p_user: userId, p_max_km: 250 });
  checkDb(error);
  const { profiles, radius } = rankAndExpand(rows ?? []);
  const { data: mine, error: mineError } = await db.from("user_interests").select("interest_id").eq("user_id", userId);
  checkDb(mineError);
  const own = new Set(mine?.map(i => i.interest_id));
  const cards = await Promise.all(profiles.map(async row => {
    const [picks, photo] = await Promise.all([
      db.from("user_interests").select("interest_id").eq("user_id", row.user_id),
      db.from("user_photos").select("storage_path").eq("user_id", row.user_id).order("position").limit(1),
    ]);
    checkDb(picks.error); checkDb(photo.error);
    const path = photo.data?.[0]?.storage_path;
    const image = path ? await db.storage.from("profile-photos").createSignedUrl(path, 600) : null;
    const interests = picks.data?.map(i => i.interest_id) ?? [];
    return { id: row.user_id, name: row.display_name, age: row.age, city: row.city, bio: row.bio, distance: Math.max(1, Math.round(row.distance_km)), interests, sharedInterests: interests.filter(i => own.has(i)), photoUrl: image?.data?.signedUrl ?? null } satisfies PersonCard;
  }));
  return { profiles: cards, radius, needsLocation: false, paused: false };
});

export const swipe = createServerFn({ method: "POST" }).validator((input: unknown) => z.object({ target: z.string().min(1).max(100), action: z.enum(["like", "pass"]) }).parse(input)).handler(async ({ data }) => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db } = await memberAccess();
  const { data: result, error } = await db.rpc("record_swipe", { p_swiper: userId, p_target: data.target, p_action: data.action });
  checkDb(error);
  return z.object({ matched: z.boolean(), duplicate: z.boolean(), match_id: z.string().optional() }).parse(result);
});

export const blockUser = createServerFn({ method: "POST" }).validator((input: unknown) => z.object({ target: z.string().min(1).max(100) }).parse(input)).handler(async ({ data }) => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db } = await memberAccess();
  const { error } = await db.rpc("block_raave_user", { p_user: userId, p_target: data.target });
  checkDb(error);
  return { ok: true };
});

export const getMatches = createServerFn({ method: "GET" }).handler(async () => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db } = await memberAccess();
  const { data: matches, error } = await db.from("matches").select("id,user_a,user_b,created_at").or(`user_a.eq.${userId},user_b.eq.${userId}`).order("created_at", { ascending: false });
  checkDb(error);
  const [out, incoming] = await Promise.all([
    db.from("user_blocks").select("blocked_id").eq("blocker_id", userId),
    db.from("user_blocks").select("blocker_id").eq("blocked_id", userId),
  ]);
  checkDb(out.error); checkDb(incoming.error);
  const blocked = new Set([...(out.data?.map(b => b.blocked_id) ?? []), ...(incoming.data?.map(b => b.blocker_id) ?? [])]);
  const results = await Promise.all((matches ?? []).map(async m => {
    const other = m.user_a === userId ? m.user_b : m.user_a;
    if (blocked.has(other)) return null;
    const [person, photo, conversation] = await Promise.all([
      db.from("profiles").select("display_name,city,account_status").eq("user_id", other).maybeSingle(),
      db.from("user_photos").select("storage_path").eq("user_id", other).order("position").limit(1),
      db.from("conversations").select("id").eq("match_id", m.id).maybeSingle(),
    ]);
    [person.error, photo.error, conversation.error].forEach(checkDb);
    if (!person.data || person.data.account_status !== "active") return null;
    const path = photo.data?.[0]?.storage_path;
    const image = path ? await db.storage.from("profile-photos").createSignedUrl(path, 600) : null;
    return { id: m.id, userId: other, name: person.data.display_name ?? "Member", city: person.data.city ?? "", photoUrl: image?.data?.signedUrl ?? null, conversationId: conversation.data?.id ?? null, matchedAt: m.created_at };
  }));
  return results.filter((r): r is NonNullable<typeof r> => r !== null);
});