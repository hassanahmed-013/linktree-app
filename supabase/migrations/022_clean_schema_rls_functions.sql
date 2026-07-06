-- ============================================================
-- RLS, functions, triggers for clean schema
-- Run AFTER 021_clean_schema_migrate_data.sql
-- ============================================================

-- ------------------------------------------------------------
-- RLS: new tables
-- ------------------------------------------------------------
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.theme_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.link_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.link_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.template_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.template_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_profile_stats ENABLE ROW LEVEL SECURITY;

-- media
DROP POLICY IF EXISTS "Owner manage own media" ON public.media;
CREATE POLICY "Owner manage own media" ON public.media
  FOR ALL USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "Super admin full access media" ON public.media;
CREATE POLICY "Super admin full access media" ON public.media
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- themes
DROP POLICY IF EXISTS "Public read enabled themes" ON public.themes;
CREATE POLICY "Public read enabled themes" ON public.themes
  FOR SELECT USING (is_enabled = true);

DROP POLICY IF EXISTS "Super admin manage themes" ON public.themes;
CREATE POLICY "Super admin manage themes" ON public.themes
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- theme_categories
DROP POLICY IF EXISTS "Public read theme categories" ON public.theme_categories;
CREATE POLICY "Public read theme categories" ON public.theme_categories
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Super admin manage theme categories" ON public.theme_categories;
CREATE POLICY "Super admin manage theme categories" ON public.theme_categories
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- social_platforms
DROP POLICY IF EXISTS "Public read social platforms" ON public.social_platforms;
CREATE POLICY "Public read social platforms" ON public.social_platforms
  FOR SELECT USING (is_enabled = true);

DROP POLICY IF EXISTS "Super admin manage social platforms" ON public.social_platforms;
CREATE POLICY "Super admin manage social platforms" ON public.social_platforms
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- social_profiles
DROP POLICY IF EXISTS "Public read social profiles" ON public.social_profiles;
CREATE POLICY "Public read social profiles" ON public.social_profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owner manage social profiles" ON public.social_profiles;
CREATE POLICY "Owner manage social profiles" ON public.social_profiles
  FOR ALL USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "Super admin full access social profiles" ON public.social_profiles;
CREATE POLICY "Super admin full access social profiles" ON public.social_profiles
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- link_types / link_categories
DROP POLICY IF EXISTS "Public read link types" ON public.link_types;
CREATE POLICY "Public read link types" ON public.link_types
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read link categories" ON public.link_categories;
CREATE POLICY "Public read link categories" ON public.link_categories
  FOR SELECT USING (true);

-- plans
DROP POLICY IF EXISTS "Public read plans" ON public.plans;
CREATE POLICY "Public read plans" ON public.plans
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Super admin manage plans" ON public.plans;
CREATE POLICY "Super admin manage plans" ON public.plans
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- subscriptions
DROP POLICY IF EXISTS "Owner read own subscriptions" ON public.subscriptions;
CREATE POLICY "Owner read own subscriptions" ON public.subscriptions
  FOR SELECT USING (profile_id = auth.uid());

DROP POLICY IF EXISTS "Super admin manage subscriptions" ON public.subscriptions;
CREATE POLICY "Super admin manage subscriptions" ON public.subscriptions
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- custom_domains
DROP POLICY IF EXISTS "Owner manage own domains" ON public.custom_domains;
CREATE POLICY "Owner manage own domains" ON public.custom_domains
  FOR ALL USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "Super admin manage custom domains" ON public.custom_domains;
CREATE POLICY "Super admin manage custom domains" ON public.custom_domains
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- template_categories / template_documents
DROP POLICY IF EXISTS "Public read template categories" ON public.template_categories;
CREATE POLICY "Public read template categories" ON public.template_categories
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published template documents" ON public.template_documents;
CREATE POLICY "Public read published template documents" ON public.template_documents
  FOR SELECT USING (published = true);

DROP POLICY IF EXISTS "Super admin manage template documents" ON public.template_documents;
CREATE POLICY "Super admin manage template documents" ON public.template_documents
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- daily_profile_stats
DROP POLICY IF EXISTS "Owner read own daily stats" ON public.daily_profile_stats;
CREATE POLICY "Owner read own daily stats" ON public.daily_profile_stats
  FOR SELECT USING (profile_id = auth.uid());

DROP POLICY IF EXISTS "Super admin read daily stats" ON public.daily_profile_stats;
CREATE POLICY "Super admin read daily stats" ON public.daily_profile_stats
  FOR SELECT USING (public.is_super_admin(auth.uid()));

-- profile_documents (renamed from page_documents — refresh policies)
ALTER TABLE public.profile_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own page documents" ON public.profile_documents;
DROP POLICY IF EXISTS "Users manage own profile documents" ON public.profile_documents;
CREATE POLICY "Users manage own profile documents" ON public.profile_documents
  FOR ALL USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "Super admin full access page documents" ON public.profile_documents;
DROP POLICY IF EXISTS "Super admin full access profile documents" ON public.profile_documents;
CREATE POLICY "Super admin full access profile documents" ON public.profile_documents
  FOR ALL USING (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "Public read published page documents" ON public.profile_documents;
DROP POLICY IF EXISTS "Public read published profile documents" ON public.profile_documents;
CREATE POLICY "Public read published profile documents" ON public.profile_documents
  FOR SELECT USING (is_published = true);

-- analytics_events (renamed from analytics)
DROP POLICY IF EXISTS "Allow read access to own analytics" ON public.analytics_events;
CREATE POLICY "Allow read access to own analytics events" ON public.analytics_events
  FOR SELECT USING (profile_id = auth.uid());

DROP POLICY IF EXISTS "Super Admin Full Access Analytics" ON public.analytics_events;
CREATE POLICY "Super admin full access analytics events" ON public.analytics_events
  FOR ALL USING (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "Deny client update on analytics" ON public.analytics_events;
CREATE POLICY "Deny client update on analytics events" ON public.analytics_events
  FOR UPDATE USING (false);

DROP POLICY IF EXISTS "Deny client delete on analytics" ON public.analytics_events;
CREATE POLICY "Deny client delete on analytics events" ON public.analytics_events
  FOR DELETE USING (false);

-- ------------------------------------------------------------
-- Premium + theme gating (uses themes table)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.profile_has_premium(p_profile_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.subscriptions s
    JOIN public.plans pl ON pl.id = s.plan_id
    WHERE s.profile_id = p_profile_id
      AND s.status IN ('trialing', 'active')
      AND pl.slug = 'pro'
  ) OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = p_profile_id AND COALESCE(p.is_premium, false) = true
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.protect_profiles_premium_and_theme()
RETURNS trigger AS $$
DECLARE
  template_is_premium BOOLEAN;
  resolved_theme_id uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT COALESCE(public.is_super_admin(auth.uid()), false) THEN
      NEW.is_premium := false;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.is_premium IS DISTINCT FROM OLD.is_premium THEN
      IF NOT COALESCE(public.is_super_admin(auth.uid()), false) THEN
        NEW.is_premium := OLD.is_premium;
      END IF;
    END IF;
  END IF;

  -- Sync theme_id from theme name when theme text changes
  IF NEW.theme IS NOT NULL AND NEW.theme NOT LIKE '{%' THEN
    SELECT id INTO resolved_theme_id
    FROM public.themes
    WHERE name = CASE NEW.theme
      WHEN 'default' THEN 'Minimalist Pearl'
      WHEN 'midnight' THEN 'Midnight Velvet'
      WHEN 'sunset' THEN 'Amber Sunset'
      WHEN 'forest' THEN 'Emerald Forest'
      WHEN 'ocean' THEN 'Ocean Sapphire'
      WHEN 'glassmorphism' THEN 'Frosted Glass'
      WHEN 'neon' THEN 'Neon Pulse'
      ELSE NEW.theme
    END
    LIMIT 1;

    IF resolved_theme_id IS NOT NULL THEN
      NEW.theme_id := resolved_theme_id;
    END IF;
  END IF;

  IF TG_OP = 'UPDATE'
    AND (NEW.theme IS NOT DISTINCT FROM OLD.theme)
    AND (NEW.theme_id IS NOT DISTINCT FROM OLD.theme_id) THEN
    RETURN NEW;
  END IF;

  IF NEW.theme IS NULL OR NEW.theme = 'default' OR NEW.theme LIKE '{%' THEN
    RETURN NEW;
  END IF;

  SELECT premium INTO template_is_premium
  FROM public.themes
  WHERE id = NEW.theme_id
     OR name = NEW.theme
  LIMIT 1;

  IF COALESCE(template_is_premium, false) = true
     AND NOT public.profile_has_premium(NEW.id) THEN
    RAISE EXCEPTION 'Theme "%" is premium. Please upgrade your account to use this theme.', NEW.theme;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS tr_protect_profiles_premium_and_theme ON public.profiles;
CREATE TRIGGER tr_protect_profiles_premium_and_theme
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profiles_premium_and_theme();

-- ------------------------------------------------------------
-- Signup: default theme from themes table
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  suffix INT;
  is_taken BOOLEAN;
  default_theme_id uuid;
  default_theme_name text;
BEGIN
  SELECT id, name INTO default_theme_id, default_theme_name
  FROM public.themes
  WHERE is_enabled = true
  ORDER BY sort_order ASC, created_at ASC
  LIMIT 1;

  IF default_theme_name IS NULL THEN
    default_theme_name := 'Minimalist Pearl';
  END IF;

  base_username := split_part(new.email, '@', 1);
  base_username := regexp_replace(base_username, '[^a-zA-Z0-9-]', '', 'g');

  IF length(base_username) < 3 THEN
    base_username := base_username || 'usr';
  END IF;

  base_username := substring(base_username from 1 for 30);
  final_username := base_username;
  is_taken := true;
  suffix := 0;

  WHILE is_taken LOOP
    IF suffix > 0 THEN
      final_username := substring(base_username from 1 for (30 - length(suffix::text) - 1)) || '-' || suffix;
    END IF;
    SELECT EXISTS(SELECT 1 FROM public.profiles WHERE username = final_username) INTO is_taken;
    suffix := suffix + floor(random() * 9000 + 1000)::int;
  END LOOP;

  INSERT INTO public.profiles (id, username, display_name, avatar_url, theme, theme_id, button_style)
  VALUES (
    new.id,
    final_username,
    COALESCE(new.raw_user_meta_data->>'display_name', base_username),
    new.raw_user_meta_data->>'avatar_url',
    default_theme_name,
    default_theme_id,
    'rounded'
  );

  IF NOT EXISTS (SELECT 1 FROM public.subscriptions WHERE profile_id = new.id) THEN
    INSERT INTO public.subscriptions (profile_id, plan_id, status)
    SELECT new.id, pl.id, 'active'
    FROM public.plans pl
    WHERE pl.slug = 'free';
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ------------------------------------------------------------
-- Analytics RPC: write to analytics_events with profile_id
-- ------------------------------------------------------------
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
  v_profile_id uuid;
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

  SELECT id, status INTO v_profile_id, v_status
  FROM public.profiles
  WHERE username = p_username;

  IF v_profile_id IS NULL THEN
    RETURN jsonb_build_object('counted', false, 'reason', 'not_found');
  END IF;

  IF v_status <> 'active' THEN
    RETURN jsonb_build_object('counted', false, 'reason', 'not_published');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext(p_username || ':' || p_visitor_hash));

  SELECT id INTO v_recent_id
  FROM public.analytics_events
  WHERE profile_id = v_profile_id
    AND visitor_hash = p_visitor_hash
    AND event_type = 'view'
    AND created_at >= (now() - interval '24 hours')
  LIMIT 1;

  IF v_recent_id IS NOT NULL THEN
    RETURN jsonb_build_object('counted', false, 'reason', 'recent_view', 'visitor_hash', p_visitor_hash);
  END IF;

  SELECT NOT EXISTS (
    SELECT 1 FROM public.analytics_events
    WHERE profile_id = v_profile_id
      AND visitor_hash = p_visitor_hash
      AND event_type = 'view'
  ) INTO v_is_unique;

  INSERT INTO public.analytics_events (
    profile_id,
    username,
    event_type,
    device,
    country,
    country_code,
    visitor_hash,
    is_unique
  ) VALUES (
    v_profile_id,
    p_username,
    'view',
    COALESCE(NULLIF(p_device, ''), 'desktop'),
    COALESCE(NULLIF(p_country, ''), 'Unknown'),
    COALESCE(NULLIF(p_country, ''), 'Unknown'),
    p_visitor_hash,
    v_is_unique
  )
  RETURNING id INTO v_new_id;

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

-- ------------------------------------------------------------
-- Analytics counter trigger (analytics_events)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_profile_analytics_counts()
RETURNS trigger AS $$
BEGIN
  IF NEW.profile_id IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.event_type = 'view' THEN
    UPDATE public.profiles
    SET view_count = view_count + 1
    WHERE id = NEW.profile_id;

    IF COALESCE(NEW.is_unique, false) = true THEN
      UPDATE public.profiles
      SET unique_visitor_count = unique_visitor_count + 1
      WHERE id = NEW.profile_id;
    END IF;
  ELSIF NEW.event_type = 'click' THEN
    UPDATE public.profiles
    SET click_count = click_count + 1
    WHERE id = NEW.profile_id;

    IF COALESCE(NEW.is_unique, false) = true THEN
      UPDATE public.profiles
      SET unique_click_count = unique_click_count + 1
      WHERE id = NEW.profile_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS tr_update_profile_analytics_counts ON public.analytics_events;
CREATE TRIGGER tr_update_profile_analytics_counts
  AFTER INSERT ON public.analytics_events
  FOR EACH ROW EXECUTE FUNCTION public.update_profile_analytics_counts();

-- ------------------------------------------------------------
-- Realtime publications
-- ------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'profile_documents'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.profile_documents;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'analytics_events'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.analytics_events;
  END IF;
EXCEPTION
  WHEN undefined_table THEN NULL;
END $$;

-- Backward-compat read view (optional — old code querying "analytics")
CREATE OR REPLACE VIEW public.analytics AS
SELECT
  ae.id,
  ae.link_id,
  ae.username,
  ae.profile_id,
  ae.event_type,
  ae.device,
  COALESCE(ae.country_code, ae.country) AS country,
  ae.browser,
  ae.referrer,
  ae.visitor_hash,
  ae.is_unique,
  ae.created_at
FROM public.analytics_events ae;

GRANT SELECT ON public.analytics TO authenticated, anon;

-- Marketplace RPC: use analytics_events.profile_id
CREATE OR REPLACE FUNCTION public.get_marketplace_profiles()
RETURNS TABLE (
  id uuid,
  username text,
  display_name text,
  bio text,
  avatar_url text,
  created_at timestamptz,
  views bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.username,
    p.display_name,
    p.bio,
    p.avatar_url,
    p.created_at,
    COALESCE(COUNT(a.id), 0)::bigint AS views
  FROM public.profiles p
  LEFT JOIN public.analytics_events a
    ON p.id = a.profile_id AND a.event_type = 'view'
  WHERE p.status = 'active'
  GROUP BY p.id
  ORDER BY views DESC, p.created_at DESC
  LIMIT 12;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.get_marketplace_profiles() TO anon, authenticated;

-- Unique constraints
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_unique ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_links_profile_position ON public.links(profile_id, position);
