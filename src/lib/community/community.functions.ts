import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { profileSchema, type PersonCard, type ProfileData } from "./rules";

export const getProfile = createServerFn({ method: "GET" }).handler(
  async (): Promise<ProfileData> => {
    const { memberAccess, checkDb } = await import("./access.server");
    const { userId, db, profile: p } = await memberAccess();
    const [pref, picks, photo, location] = await Promise.all([
      db.from("user_preferences").select("*").eq("user_id", userId).maybeSingle(),
      db.from("user_interests").select("interest_id").eq("user_id", userId),
      db
        .from("user_photos")
        .select("storage_path")
        .eq("user_id", userId)
        .order("position")
        .limit(1),
      db.from("user_locations").select("user_id").eq("user_id", userId).maybeSingle(),
    ]);
    [pref.error, picks.error, photo.error, location.error].forEach(checkDb);
    const path = photo.data?.[0]?.storage_path ?? "";
    const image = path ? await db.storage.from("profile-photos").createSignedUrl(path, 600) : null;
    return {
      displayName: p?.display_name ?? "",
      birthDate: p?.birth_date ?? "",
      bio: p?.bio ?? "",
      city: p?.city ?? "",
      gender: p?.gender ?? "",
      interestedIn: pref.data?.interested_in ?? [],
      interests: picks.data?.map((i) => i.interest_id) ?? [],
      photoPath: path,
      photoUrl: image?.data?.signedUrl ?? null,
      minAge: pref.data?.min_age ?? 18,
      maxAge: pref.data?.max_age ?? 99,
      discoverable: p?.discoverable ?? true,
      complete: Boolean(p?.onboarding_completed_at),
      hasLocation: Boolean(location.data),
    };
  },
);

export const saveProfile = createServerFn({ method: "POST" })
  .validator((input: unknown) => profileSchema.parse(input))
  .handler(async ({ data }) => {
    const { memberAccess, checkDb } = await import("./access.server");
    const { userId, db } = await memberAccess();
    if (!data.photoPath.startsWith(`${userId}/`)) throw new Error("Upload your own profile photo.");
    const { error } = await db.rpc("save_raave_profile", {
      p_user: userId,
      p_profile: {
        display_name: data.displayName,
        birth_date: data.birthDate,
        bio: data.bio,
        city: data.city,
        gender: data.gender,
        discoverable: data.discoverable,
      },
      p_interests: data.interests,
      p_preferences: {
        interested_in: data.interestedIn,
        min_age: data.minAge,
        max_age: data.maxAge,
      },
      p_photo: data.photoPath,
    });
    checkDb(error);
    return { ok: true };
  });

export const preparePhoto = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({
        type: z.enum(["image/jpeg", "image/png", "image/webp"]),
        size: z
          .number()
          .positive()
          .max(5 * 1024 * 1024),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { memberAccess, checkDb } = await import("./access.server");
    const { userId, db } = await memberAccess();
    const path = `${userId}/${crypto.randomUUID()}.${data.type === "image/jpeg" ? "jpg" : data.type.split("/")[1]}`;
    const { data: upload, error } = await db.storage
      .from("profile-photos")
      .createSignedUploadUrl(path);
    checkDb(error);
    if (!upload) throw new Error("We couldn't prepare your photo upload.");
    return { path, token: upload.token };
  });

export const saveLocation = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { memberAccess, checkDb } = await import("./access.server");
    const { userId, db, profile } = await memberAccess();
    if (!profile?.onboarding_completed_at) throw new Error("Complete your profile first.");
    const { error } = await db
      .from("user_locations")
      .upsert({ user_id: userId, ...data, updated_at: new Date().toISOString() });
    checkDb(error);
    return { ok: true };
  });

export const getFeed = createServerFn({ method: "GET" }).handler(async () => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db, profile } = await memberAccess();
  if (!profile?.onboarding_completed_at)
    return { profiles: [] as PersonCard[], radius: 50, needsLocation: false, paused: false };
  const { data: location, error: locationError } = await db
    .from("user_locations")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  checkDb(locationError);
  if (!location || !profile.discoverable)
    return {
      profiles: [] as PersonCard[],
      radius: 50,
      needsLocation: !location,
      paused: !profile.discoverable,
    };
  const { data: result, error } = await db.rpc("raave_discovery_feed", { p_user: userId });
  checkDb(error);
  const payload = z
    .object({
      radius: z.number(),
      profiles: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          age: z.number(),
          city: z.string(),
          bio: z.string(),
          distance: z.number(),
          interests: z.array(z.string()),
          sharedInterests: z.array(z.string()),
          photoPath: z.string().nullable(),
        }),
      ),
    })
    .parse(result);
  const radius = payload.radius;
  const cards = await Promise.all(
    payload.profiles.map(async (row) => {
      const image = row.photoPath
        ? await db.storage.from("profile-photos").createSignedUrl(row.photoPath, 600)
        : null;
      const { photoPath: _path, ...card } = row;
      return { ...card, photoUrl: image?.data?.signedUrl ?? null } satisfies PersonCard;
    }),
  );
  return { profiles: cards, radius, needsLocation: false, paused: false };
});

export const swipe = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ target: z.string().min(1).max(100), action: z.enum(["like", "pass"]) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { memberAccess, checkDb } = await import("./access.server");
    const { userId, db } = await memberAccess();
    const { data: result, error } = await db.rpc("record_swipe", {
      p_swiper: userId,
      p_target: data.target,
      p_action: data.action,
    });
    checkDb(error);
    return z
      .object({ matched: z.boolean(), duplicate: z.boolean(), match_id: z.string().optional() })
      .parse(result);
  });

export const blockUser = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ target: z.string().min(1).max(100) }).parse(input))
  .handler(async ({ data }) => {
    const { memberAccess, checkDb } = await import("./access.server");
    const { userId, db } = await memberAccess();
    const { error } = await db.rpc("block_raave_user", { p_user: userId, p_target: data.target });
    checkDb(error);
    return { ok: true };
  });

export const getMatches = createServerFn({ method: "GET" }).handler(async () => {
  const { memberAccess, checkDb } = await import("./access.server");
  const { userId, db } = await memberAccess();
  const { data: matches, error } = await db.rpc("raave_connections", { p_user: userId });
  checkDb(error);
  return Promise.all(
    (matches ?? []).map(async (m) => {
      const image = m.photo_path
        ? await db.storage.from("profile-photos").createSignedUrl(m.photo_path, 600)
        : null;
      return {
        id: m.id,
        userId: m.user_id,
        name: m.display_name,
        city: m.city,
        photoUrl: image?.data?.signedUrl ?? null,
        conversationId: m.conversation_id,
        matchedAt: m.matched_at,
      };
    }),
  );
});
