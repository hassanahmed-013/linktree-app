-- ============================================================
-- Real profile views only: dedupe historical data, atomic RPC
-- Reuses existing analytics + profiles.view_count (no new tables)
-- ============================================================

-- Ensure timestamp column exists (some older DBs may lack it)
ALTER TABLE public.analytics ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 1. Remove invalid legacy view rows (no visitor fingerprint)
DELETE FROM public.analytics
WHERE event_type = 'view' AND (visitor_hash IS NULL OR length(visitor_hash) < 32);

-- 2. Remove duplicate views from same visitor within 24 hours (keep earliest)
WITH ordered AS (
  SELECT
    id,
    created_at,
    LAG(created_at) OVER (
      PARTITION BY username, visitor_hash
      ORDER BY created_at ASC
    ) AS prev_at
  FROM public.analytics
  WHERE event_type = 'view' AND visitor_hash IS NOT NULL
),
dupes AS (
  SELECT id FROM ordered
  WHERE prev_at IS NOT NULL AND created_at - prev_at < interval '24 hours'
)
DELETE FROM public.analytics a
USING dupes d
WHERE a.id = d.id;

-- 3. Reconcile denormalized counters from genuine analytics rows only
UPDATE public.profiles p
SET
  view_count = COALESCE((
    SELECT COUNT(*)::bigint FROM public.analytics a
    WHERE a.username = p.username AND a.event_type = 'view'
  ), 0),
  unique_visitor_count = COALESCE((
    SELECT COUNT(DISTINCT a.visitor_hash)::bigint FROM public.analytics a
    WHERE a.username = p.username AND a.event_type = 'view' AND a.visitor_hash IS NOT NULL
  ), 0);

-- 4. Atomic view recording with 24h dedup + race-condition guard
CREATE OR REPLACE FUNCTION public.record_profile_view(
  p_username text,
  p_visitor_hash text,
  p_device text DEFAULT 'desktop',
  p_country text DEFAULT 'Unknown'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status text;
  v_recent_id uuid;
  v_is_unique boolean;
  v_new_id uuid;
BEGIN
  IF p_username IS NULL OR p_username !~ '^[a-z0-9_-]{3,30}$' THEN
    RETURN jsonb_build_object('counted', false, 'reason', 'invalid_username');
  END IF;

  IF p_visitor_hash IS NULL OR length(p_visitor_hash) < 32 THEN
    RETURN jsonb_build_object('counted', false, 'reason', 'invalid_visitor');
  END IF;

  SELECT status INTO v_status
  FROM public.profiles
  WHERE username = p_username;

  IF v_status IS NULL THEN
    RETURN jsonb_build_object('counted', false, 'reason', 'not_found');
  END IF;

  IF v_status <> 'active' THEN
    RETURN jsonb_build_object('counted', false, 'reason', 'not_published');
  END IF;

  -- Prevent concurrent duplicate inserts for the same visitor
  PERFORM pg_advisory_xact_lock(hashtext(p_username || ':' || p_visitor_hash));

  SELECT id INTO v_recent_id
  FROM public.analytics
  WHERE username = p_username
    AND visitor_hash = p_visitor_hash
    AND event_type = 'view'
    AND created_at >= (now() - interval '24 hours')
  LIMIT 1;

  IF v_recent_id IS NOT NULL THEN
    RETURN jsonb_build_object('counted', false, 'reason', 'recent_view', 'visitor_hash', p_visitor_hash);
  END IF;

  SELECT NOT EXISTS (
    SELECT 1 FROM public.analytics
    WHERE username = p_username
      AND visitor_hash = p_visitor_hash
      AND event_type = 'view'
  ) INTO v_is_unique;

  INSERT INTO public.analytics (
    username,
    event_type,
    device,
    country,
    visitor_hash,
    is_unique
  ) VALUES (
    p_username,
    'view',
    COALESCE(NULLIF(p_device, ''), 'desktop'),
    COALESCE(NULLIF(p_country, ''), 'Unknown'),
    p_visitor_hash,
    v_is_unique
  )
  RETURNING id INTO v_new_id;

  -- tr_update_profile_analytics_counts increments view_count atomically
  RETURN jsonb_build_object(
    'counted', true,
    'is_unique', v_is_unique,
    'id', v_new_id,
    'visitor_hash', p_visitor_hash
  );
END;
$$;

REVOKE ALL ON FUNCTION public.record_profile_view(text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_profile_view(text, text, text, text) TO service_role;

-- 5. Realtime: profile counter updates for live dashboard display
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'profiles'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
  END IF;
END $$;
