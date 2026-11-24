
-- Identity comes from Clerk; user ids are Clerk user ids (text). All access goes through
-- server functions that verify the Clerk session, so tables are server-only (service_role).

CREATE TABLE public.profiles (
  user_id text PRIMARY KEY,
  display_name text,
  birth_date date,
  bio text,
  city text,
  gender text CHECK (gender IN ('male','female','non_binary','other','prefer_not_to_say')),
  discoverable boolean NOT NULL DEFAULT true,
  account_status text NOT NULL DEFAULT 'active' CHECK (account_status IN ('active','suspended','banned','deleted')),
  onboarding_completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (char_length(display_name) <= 40),
  CHECK (char_length(bio) <= 300),
  CHECK (char_length(city) <= 60)
);
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.profiles_validate()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.birth_date IS NOT NULL AND NEW.birth_date > (current_date - interval '18 years')::date THEN
    RAISE EXCEPTION 'You must be at least 18 years old to use RaaVe.';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER profiles_validate BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.profiles_validate();

CREATE TABLE public.interests (
  id text PRIMARY KEY,
  label text NOT NULL,
  category text NOT NULL,
  sort_order int NOT NULL
);
GRANT ALL ON public.interests TO service_role;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;

INSERT INTO public.interests (id, label, category, sort_order) VALUES
('movies','Movies','Entertainment',1),('music','Music','Entertainment',2),('web_series','Web Series','Entertainment',3),
('anime','Anime','Entertainment',4),('gaming','Gaming','Entertainment',5),
('travel','Travel','Lifestyle',6),('food','Food','Lifestyle',7),('fitness','Fitness','Lifestyle',8),
('photography','Photography','Lifestyle',9),('fashion','Fashion','Lifestyle',10),
('reading','Reading','Hobbies',11),('technology','Technology','Hobbies',12),('startups','Startups','Hobbies',13),
('sports','Sports','Hobbies',14),('art','Art','Hobbies',15),('dancing','Dancing','Hobbies',16),
('cooking','Cooking','Hobbies',17),('nature','Nature','Hobbies',18),
('making_friends','Making Friends','Social',19),('conversations','Conversations','Social',20),
('meeting_new_people','Meeting New People','Social',21),('learning_new_things','Learning New Things','Social',22);

CREATE TABLE public.user_interests (
  user_id text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  interest_id text NOT NULL REFERENCES public.interests(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, interest_id)
);
GRANT ALL ON public.user_interests TO service_role;
ALTER TABLE public.user_interests ENABLE ROW LEVEL SECURITY;
CREATE INDEX user_interests_interest_idx ON public.user_interests (interest_id);

CREATE TABLE public.user_preferences (
  user_id text PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  interested_in text[] NOT NULL DEFAULT '{}',
  min_age int NOT NULL DEFAULT 18 CHECK (min_age >= 18),
  max_age int NOT NULL DEFAULT 99 CHECK (max_age <= 120),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (min_age <= max_age),
  CHECK (interested_in <@ ARRAY['male','female','non_binary','other']::text[])
);
GRANT ALL ON public.user_preferences TO service_role;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_locations (
  user_id text PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  latitude double precision NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude double precision NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.user_locations TO service_role;
ALTER TABLE public.user_locations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.user_photos TO service_role;
ALTER TABLE public.user_photos ENABLE ROW LEVEL SECURITY;
CREATE INDEX user_photos_user_idx ON public.user_photos (user_id, position);

CREATE TABLE public.user_swipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  swiper_id text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  target_id text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('like','pass')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (swiper_id, target_id),
  CHECK (swiper_id <> target_id)
);
GRANT ALL ON public.user_swipes TO service_role;
ALTER TABLE public.user_swipes ENABLE ROW LEVEL SECURITY;
CREATE INDEX user_swipes_target_idx ON public.user_swipes (target_id, action);

CREATE TABLE public.user_blocks (
  blocker_id text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  blocked_id text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);
GRANT ALL ON public.user_blocks TO service_role;
ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;
CREATE INDEX user_blocks_blocked_idx ON public.user_blocks (blocked_id);

CREATE TABLE public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  user_b text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_a, user_b),
  CHECK (user_a < user_b)
);
GRANT ALL ON public.matches TO service_role;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
CREATE INDEX matches_user_b_idx ON public.matches (user_b);

CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL UNIQUE REFERENCES public.matches(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.conversations TO service_role;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.conversation_members (
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);
GRANT ALL ON public.conversation_members TO service_role;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
CREATE INDEX conversation_members_user_idx ON public.conversation_members (user_id);

-- Eligible discovery candidates within 250 km, with real shared-interest counts.
-- Never returns coordinates; distance is rounded server-side before display.
CREATE OR REPLACE FUNCTION public.discovery_candidates(p_user text, p_max_km int DEFAULT 250)
RETURNS TABLE (user_id text, display_name text, age int, city text, bio text, distance_km double precision, shared_count int, photo_count int)
LANGUAGE sql STABLE SET search_path = public AS $$
  WITH me AS (
    SELECT p.user_id, l.latitude, l.longitude,
           COALESCE(pr.interested_in, '{}') AS interested_in,
           COALESCE(pr.min_age, 18) AS min_age, COALESCE(pr.max_age, 99) AS max_age
    FROM profiles p
    JOIN user_locations l ON l.user_id = p.user_id
    LEFT JOIN user_preferences pr ON pr.user_id = p.user_id
    WHERE p.user_id = p_user AND p.onboarding_completed_at IS NOT NULL AND p.account_status = 'active'
  ),
  base AS (
    SELECT c.user_id, c.display_name, date_part('year', age(c.birth_date))::int AS age, c.city, c.bio,
      6371 * 2 * asin(sqrt(
        power(sin(radians(cl.latitude - me.latitude) / 2), 2) +
        cos(radians(me.latitude)) * cos(radians(cl.latitude)) *
        power(sin(radians(cl.longitude - me.longitude) / 2), 2)
      )) AS distance_km
    FROM me
    JOIN profiles c ON c.user_id <> me.user_id
    JOIN user_locations cl ON cl.user_id = c.user_id
    WHERE c.onboarding_completed_at IS NOT NULL
      AND c.account_status = 'active'
      AND c.discoverable
      AND c.birth_date IS NOT NULL
      AND date_part('year', age(c.birth_date)) BETWEEN me.min_age AND me.max_age
      AND (
        c.gender = ANY(me.interested_in)
        OR (c.gender = 'prefer_not_to_say' AND me.interested_in @> ARRAY['male','female','non_binary','other']::text[])
      )
      AND NOT EXISTS (SELECT 1 FROM user_swipes s WHERE s.swiper_id = me.user_id AND s.target_id = c.user_id)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE (b.blocker_id = me.user_id AND b.blocked_id = c.user_id)
                                                  OR (b.blocker_id = c.user_id AND b.blocked_id = me.user_id))
      AND EXISTS (SELECT 1 FROM user_photos ph WHERE ph.user_id = c.user_id)
  )
  SELECT b.user_id, b.display_name, b.age, b.city, b.bio, b.distance_km,
    (SELECT count(*)::int FROM user_interests ci JOIN user_interests mi ON mi.interest_id = ci.interest_id AND mi.user_id = p_user WHERE ci.user_id = b.user_id) AS shared_count,
    (SELECT count(*)::int FROM user_photos ph WHERE ph.user_id = b.user_id) AS photo_count
  FROM base b
  WHERE b.distance_km <= p_max_km;
$$;

-- Records a like/pass and, on a mutual like, creates the match + conversation in the same transaction.
CREATE OR REPLACE FUNCTION public.record_swipe(p_swiper text, p_target text, p_action text)
RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_inserted int;
  v_existing text;
  v_a text; v_b text;
  v_match uuid;
  v_conv uuid;
BEGIN
  IF p_action NOT IN ('like','pass') THEN RAISE EXCEPTION 'invalid_action'; END IF;
  IF p_swiper = p_target THEN RAISE EXCEPTION 'self_swipe'; END IF;
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE user_id = p_swiper AND onboarding_completed_at IS NOT NULL AND account_status = 'active') THEN
    RAISE EXCEPTION 'swiper_not_eligible';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE user_id = p_target AND onboarding_completed_at IS NOT NULL AND account_status = 'active') THEN
    RAISE EXCEPTION 'target_not_available';
  END IF;
  IF EXISTS (SELECT 1 FROM user_blocks WHERE (blocker_id = p_swiper AND blocked_id = p_target) OR (blocker_id = p_target AND blocked_id = p_swiper)) THEN
    RAISE EXCEPTION 'target_not_available';
  END IF;

  INSERT INTO user_swipes (swiper_id, target_id, action) VALUES (p_swiper, p_target, p_action)
  ON CONFLICT (swiper_id, target_id) DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;
  IF v_inserted = 0 THEN
    SELECT action INTO v_existing FROM user_swipes WHERE swiper_id = p_swiper AND target_id = p_target;
    RETURN jsonb_build_object('duplicate', true, 'action', v_existing, 'matched', false);
  END IF;

  IF p_action = 'pass' THEN
    RETURN jsonb_build_object('duplicate', false, 'action', 'pass', 'matched', false);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM user_swipes WHERE swiper_id = p_target AND target_id = p_swiper AND action = 'like') THEN
    RETURN jsonb_build_object('duplicate', false, 'action', 'like', 'matched', false);
  END IF;

  v_a := least(p_swiper, p_target); v_b := greatest(p_swiper, p_target);
  INSERT INTO matches (user_a, user_b) VALUES (v_a, v_b) ON CONFLICT (user_a, user_b) DO NOTHING RETURNING id INTO v_match;
  IF v_match IS NULL THEN
    SELECT id INTO v_match FROM matches WHERE user_a = v_a AND user_b = v_b;
  ELSE
    INSERT INTO conversations (match_id) VALUES (v_match) RETURNING id INTO v_conv;
    INSERT INTO conversation_members (conversation_id, user_id) VALUES (v_conv, v_a), (v_conv, v_b);
  END IF;
  RETURN jsonb_build_object('duplicate', false, 'action', 'like', 'matched', true, 'match_id', v_match);
END $$;

REVOKE ALL ON FUNCTION public.discovery_candidates(text, int) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_swipe(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.discovery_candidates(text, int) TO service_role;
GRANT EXECUTE ON FUNCTION public.record_swipe(text, text, text) TO service_role;
