CREATE OR REPLACE FUNCTION public.raave_discovery_feed(p_user text) RETURNS jsonb LANGUAGE sql STABLE SET search_path=public AS $$
 WITH candidates AS MATERIALIZED (SELECT * FROM discovery_candidates(p_user,250)),
 radius AS (SELECT COALESCE((SELECT tier FROM unnest(ARRAY[50,75,100,150,200,250]) tier WHERE (SELECT count(*) FROM candidates WHERE distance_km<=tier)>=20 ORDER BY tier LIMIT 1),250) AS km),
 ranked AS (SELECT c.* FROM candidates c,radius r WHERE c.distance_km<=r.km ORDER BY c.shared_count DESC,c.distance_km,c.photo_count DESC,c.user_id LIMIT 20)
 SELECT jsonb_build_object('radius',(SELECT km FROM radius),'profiles',COALESCE(jsonb_agg(jsonb_build_object(
 'id',r.user_id,'name',r.display_name,'age',r.age,'city',r.city,'bio',r.bio,'distance',greatest(1,round(r.distance_km)::int),
 'photoPath',(SELECT storage_path FROM user_photos WHERE user_id=r.user_id ORDER BY position LIMIT 1),
 'interests',COALESCE((SELECT jsonb_agg(interest_id ORDER BY interest_id) FROM user_interests WHERE user_id=r.user_id),'[]'::jsonb),
 'sharedInterests',COALESCE((SELECT jsonb_agg(ci.interest_id ORDER BY ci.interest_id) FROM user_interests ci JOIN user_interests mi ON mi.user_id=p_user AND mi.interest_id=ci.interest_id WHERE ci.user_id=r.user_id),'[]'::jsonb)
 ) ORDER BY r.shared_count DESC,r.distance_km,r.photo_count DESC,r.user_id),'[]'::jsonb)) FROM ranked r;
$$;
REVOKE ALL ON FUNCTION public.raave_discovery_feed(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.raave_discovery_feed(text) TO service_role;

CREATE OR REPLACE FUNCTION public.raave_connections(p_user text) RETURNS TABLE(id uuid,user_id text,display_name text,city text,photo_path text,conversation_id uuid,matched_at timestamptz) LANGUAGE sql STABLE SET search_path=public AS $$
 SELECT m.id,p.user_id,p.display_name,p.city,(SELECT storage_path FROM user_photos WHERE user_id=p.user_id ORDER BY position LIMIT 1),c.id,m.created_at
 FROM matches m JOIN profiles p ON p.user_id=CASE WHEN m.user_a=p_user THEN m.user_b ELSE m.user_a END
 JOIN conversations c ON c.match_id=m.id
 JOIN conversation_members cm ON cm.conversation_id=c.id AND cm.user_id=p_user
 WHERE (m.user_a=p_user OR m.user_b=p_user) AND p.account_status='active'
 AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_id=p_user AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=p_user))
 ORDER BY m.created_at DESC LIMIT 100;
$$;
REVOKE ALL ON FUNCTION public.raave_connections(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.raave_connections(text) TO service_role;