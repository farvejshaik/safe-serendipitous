CREATE OR REPLACE FUNCTION public.assign_raave_avatar(p_user text, p_gender text) RETURNS text LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_path text; v_group text; v_count int;
BEGIN
 IF p_user IS NULL OR length(p_user)=0 THEN RAISE EXCEPTION 'Missing member'; END IF;
 IF p_gender IS NULL OR p_gender NOT IN ('male','female','non_binary','other','prefer_not_to_say') THEN RAISE EXCEPTION 'Choose your gender'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('avatar:' || p_user,0));
 IF EXISTS (SELECT 1 FROM profiles WHERE user_id=p_user AND account_status <> 'active') THEN RAISE EXCEPTION 'Account unavailable'; END IF;
 INSERT INTO profiles(user_id,gender) VALUES(p_user,p_gender) ON CONFLICT(user_id) DO NOTHING;
 SELECT storage_path INTO v_path FROM user_photos WHERE user_id=p_user ORDER BY position,id LIMIT 1;
 IF v_path IS NOT NULL THEN RETURN v_path; END IF;
 v_group:=CASE WHEN p_gender IN ('male','female') THEN p_gender ELSE 'neutral' END;
 v_count:=CASE WHEN v_group='neutral' THEN 4 ELSE 15 END;
 v_path:=p_user || '/predefined/' || v_group || '-' || lpad((1+floor(random()*v_count))::int::text,2,'0');
 INSERT INTO user_photos(user_id,storage_path) VALUES(p_user,v_path);
 RETURN v_path;
END $$;
REVOKE ALL ON FUNCTION public.assign_raave_avatar(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.assign_raave_avatar(text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.save_raave_profile(p_user text, p_profile jsonb, p_interests text[], p_preferences jsonb, p_photo text) RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_count int; v_path text;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('avatar:' || p_user,0));
 IF p_profile->>'gender' NOT IN ('male','female','non_binary','other','prefer_not_to_say') OR p_profile->>'gender' IS NULL THEN RAISE EXCEPTION 'Choose your gender.'; END IF;
 IF length(trim(p_profile->>'display_name')) NOT BETWEEN 1 AND 40 OR length(trim(p_profile->>'bio')) NOT BETWEEN 1 AND 300 OR length(trim(p_profile->>'city')) NOT BETWEEN 1 AND 60 THEN RAISE EXCEPTION 'Complete your name, bio and city.'; END IF;
 IF p_profile->>'birth_date' IS NULL OR (p_profile->>'birth_date')::date > (current_date - interval '18 years')::date THEN RAISE EXCEPTION 'You must be at least 18 years old.'; END IF;
 SELECT count(DISTINCT i.id) INTO v_count FROM interests i WHERE i.id = ANY(p_interests);
 IF v_count < 3 OR v_count > 15 OR v_count <> cardinality(p_interests) THEN RAISE EXCEPTION 'Choose 3 to 15 valid interests.'; END IF;
 IF jsonb_array_length(p_preferences->'interested_in') < 1 THEN RAISE EXCEPTION 'Choose who you would like to meet.'; END IF;
 IF EXISTS (SELECT 1 FROM profiles WHERE user_id=p_user AND account_status <> 'active') THEN RAISE EXCEPTION 'Account unavailable.'; END IF;
 -- Retain legacy owner-uploaded photos for old clients; never accept a different client-selected image.
 SELECT storage_path INTO v_path FROM user_photos WHERE user_id=p_user ORDER BY position,id LIMIT 1;
 IF v_path IS NULL AND p_photo LIKE p_user || '/%' AND EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='profile-photos' AND name=p_photo) THEN
   INSERT INTO profiles(user_id,gender) VALUES(p_user,p_profile->>'gender') ON CONFLICT(user_id) DO NOTHING;
   INSERT INTO user_photos(user_id,storage_path) VALUES(p_user,p_photo);
 END IF;
 PERFORM assign_raave_avatar(p_user,p_profile->>'gender');
 INSERT INTO profiles (user_id,display_name,birth_date,bio,city,gender,discoverable,onboarding_completed_at)
 VALUES (p_user,trim(p_profile->>'display_name'),(p_profile->>'birth_date')::date,trim(p_profile->>'bio'),trim(p_profile->>'city'),p_profile->>'gender',COALESCE((p_profile->>'discoverable')::boolean,true),now())
 ON CONFLICT (user_id) DO UPDATE SET display_name=excluded.display_name,birth_date=excluded.birth_date,bio=excluded.bio,city=excluded.city,gender=excluded.gender,discoverable=excluded.discoverable,onboarding_completed_at=COALESCE(profiles.onboarding_completed_at,now());
 INSERT INTO user_preferences (user_id,interested_in,min_age,max_age) VALUES (p_user,ARRAY(SELECT jsonb_array_elements_text(p_preferences->'interested_in')),COALESCE((p_preferences->>'min_age')::int,18),COALESCE((p_preferences->>'max_age')::int,99)) ON CONFLICT (user_id) DO UPDATE SET interested_in=excluded.interested_in,min_age=excluded.min_age,max_age=excluded.max_age,updated_at=now();
 DELETE FROM user_interests WHERE user_id=p_user;
 INSERT INTO user_interests (user_id,interest_id) SELECT p_user,unnest(p_interests);
END $$;
REVOKE ALL ON FUNCTION public.save_raave_profile(text,jsonb,text[],jsonb,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_raave_profile(text,jsonb,text[],jsonb,text) TO service_role;

DO $$ DECLARE r record; BEGIN
 FOR r IN SELECT user_id,coalesce(gender,'prefer_not_to_say') AS gender FROM profiles WHERE account_status='active' AND NOT EXISTS(SELECT 1 FROM user_photos WHERE user_photos.user_id=profiles.user_id)
 LOOP PERFORM assign_raave_avatar(r.user_id,r.gender); END LOOP;
END $$;