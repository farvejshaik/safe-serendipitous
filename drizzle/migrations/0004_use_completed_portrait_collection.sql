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
 v_count:=CASE WHEN v_group='neutral' THEN 4 ELSE 10 END;
 v_path:=p_user || '/predefined/' || v_group || '-' || lpad((1+floor(random()*v_count))::int::text,2,'0');
 INSERT INTO user_photos(user_id,storage_path) VALUES(p_user,v_path);
 RETURN v_path;
END $$;
REVOKE ALL ON FUNCTION public.assign_raave_avatar(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.assign_raave_avatar(text,text) TO service_role;