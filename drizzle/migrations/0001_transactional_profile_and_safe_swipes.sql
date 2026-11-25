CREATE OR REPLACE FUNCTION public.save_raave_profile(p_user text, p_profile jsonb, p_interests text[], p_preferences jsonb, p_photo text) RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_count int;
BEGIN
 IF p_profile->>'gender' NOT IN ('male','female','non_binary','other','prefer_not_to_say') OR p_profile->>'gender' IS NULL THEN RAISE EXCEPTION 'Choose your gender.'; END IF;
 IF length(trim(p_profile->>'display_name')) NOT BETWEEN 1 AND 40 OR length(trim(p_profile->>'bio')) NOT BETWEEN 1 AND 300 OR length(trim(p_profile->>'city')) NOT BETWEEN 1 AND 60 THEN RAISE EXCEPTION 'Complete your name, bio and city.'; END IF;
 IF p_profile->>'birth_date' IS NULL OR (p_profile->>'birth_date')::date > (current_date - interval '18 years')::date THEN RAISE EXCEPTION 'You must be at least 18 years old.'; END IF;
 SELECT count(DISTINCT i.id) INTO v_count FROM interests i WHERE i.id = ANY(p_interests);
 IF v_count < 3 OR v_count > 15 OR v_count <> cardinality(p_interests) THEN RAISE EXCEPTION 'Choose 3 to 15 valid interests.'; END IF;
 IF jsonb_array_length(p_preferences->'interested_in') < 1 THEN RAISE EXCEPTION 'Choose who you would like to meet.'; END IF;
 IF p_photo NOT LIKE p_user || '/%' OR NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id='profile-photos' AND name=p_photo) THEN RAISE EXCEPTION 'Upload your profile photo.'; END IF;
 IF EXISTS (SELECT 1 FROM profiles WHERE user_id=p_user AND account_status <> 'active') THEN RAISE EXCEPTION 'Account unavailable.'; END IF;
 INSERT INTO profiles (user_id,display_name,birth_date,bio,city,gender,discoverable,onboarding_completed_at)
 VALUES (p_user,trim(p_profile->>'display_name'),(p_profile->>'birth_date')::date,trim(p_profile->>'bio'),trim(p_profile->>'city'),p_profile->>'gender',COALESCE((p_profile->>'discoverable')::boolean,true),now())
 ON CONFLICT (user_id) DO UPDATE SET display_name=excluded.display_name,birth_date=excluded.birth_date,bio=excluded.bio,city=excluded.city,gender=excluded.gender,discoverable=excluded.discoverable,onboarding_completed_at=COALESCE(profiles.onboarding_completed_at,now());
 INSERT INTO user_preferences (user_id,interested_in,min_age,max_age) VALUES (p_user,ARRAY(SELECT jsonb_array_elements_text(p_preferences->'interested_in')),COALESCE((p_preferences->>'min_age')::int,18),COALESCE((p_preferences->>'max_age')::int,99)) ON CONFLICT (user_id) DO UPDATE SET interested_in=excluded.interested_in,min_age=excluded.min_age,max_age=excluded.max_age,updated_at=now();
 DELETE FROM user_interests WHERE user_id=p_user;
 INSERT INTO user_interests (user_id,interest_id) SELECT p_user,unnest(p_interests);
 DELETE FROM user_photos WHERE user_id=p_user;
 INSERT INTO user_photos (user_id,storage_path) VALUES (p_user,p_photo);
END $$;
REVOKE ALL ON FUNCTION public.save_raave_profile(text,jsonb,text[],jsonb,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_raave_profile(text,jsonb,text[],jsonb,text) TO service_role;

CREATE OR REPLACE FUNCTION public.record_swipe(p_swiper text,p_target text,p_action text) RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_match uuid; v_conv uuid; v_existing text; v_a text; v_b text;
BEGIN
 IF p_action NOT IN ('like','pass') THEN RAISE EXCEPTION 'invalid_action'; END IF;
 IF p_swiper=p_target THEN RAISE EXCEPTION 'self_swipe'; END IF;
 v_a:=least(p_swiper,p_target); v_b:=greatest(p_swiper,p_target);
 PERFORM pg_advisory_xact_lock(hashtextextended(v_a || ':' || v_b,0));
 IF EXISTS(SELECT 1 FROM user_blocks WHERE (blocker_id=p_swiper AND blocked_id=p_target) OR (blocker_id=p_target AND blocked_id=p_swiper)) THEN RAISE EXCEPTION 'target_not_available'; END IF;
 SELECT action INTO v_existing FROM user_swipes WHERE swiper_id=p_swiper AND target_id=p_target;
 IF v_existing IS NOT NULL THEN RETURN jsonb_build_object('duplicate',true,'matched',false,'action',v_existing); END IF;
 IF NOT EXISTS(SELECT 1 FROM discovery_candidates(p_swiper,250) WHERE user_id=p_target) THEN RAISE EXCEPTION 'target_not_available'; END IF;
 INSERT INTO user_swipes(swiper_id,target_id,action) VALUES(p_swiper,p_target,p_action);
 IF p_action='pass' OR NOT EXISTS(SELECT 1 FROM user_swipes WHERE swiper_id=p_target AND target_id=p_swiper AND action='like') THEN RETURN jsonb_build_object('duplicate',false,'matched',false,'action',p_action); END IF;
 INSERT INTO matches(user_a,user_b) VALUES(v_a,v_b) ON CONFLICT(user_a,user_b) DO NOTHING RETURNING id INTO v_match;
 IF v_match IS NULL THEN SELECT id INTO v_match FROM matches WHERE user_a=v_a AND user_b=v_b; ELSE
 INSERT INTO conversations(match_id) VALUES(v_match) RETURNING id INTO v_conv;
 INSERT INTO conversation_members(conversation_id,user_id) VALUES(v_conv,v_a),(v_conv,v_b);
 END IF;
 RETURN jsonb_build_object('duplicate',false,'matched',true,'action','like','match_id',v_match);
END $$;

CREATE OR REPLACE FUNCTION public.block_raave_user(p_user text,p_target text) RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF p_user=p_target THEN RAISE EXCEPTION 'self_block'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(least(p_user,p_target) || ':' || greatest(p_user,p_target),0));
 INSERT INTO user_blocks(blocker_id,blocked_id) VALUES(p_user,p_target) ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.block_raave_user(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.block_raave_user(text,text) TO service_role;
CREATE POLICY "Private profile photo server access" ON storage.objects FOR ALL TO service_role USING(bucket_id='profile-photos') WITH CHECK(bucket_id='profile-photos');