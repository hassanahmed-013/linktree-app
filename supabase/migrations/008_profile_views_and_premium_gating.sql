-- Profile view counters (denormalized for fast reads)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS view_count bigint NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS unique_visitor_count bigint NOT NULL DEFAULT 0;

-- Template type: free | premium (derived from is_premium for explicit typing)
ALTER TABLE public.platform_templates ADD COLUMN IF NOT EXISTS type text;

UPDATE public.platform_templates
SET type = CASE WHEN is_premium THEN 'premium' ELSE 'free' END
WHERE type IS NULL;

ALTER TABLE public.platform_templates
  ALTER COLUMN type SET DEFAULT 'free';

-- Keep type in sync when is_premium changes
CREATE OR REPLACE FUNCTION public.sync_platform_template_type()
RETURNS trigger AS $$
BEGIN
  NEW.type := CASE WHEN COALESCE(NEW.is_premium, false) THEN 'premium' ELSE 'free' END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_sync_platform_template_type ON public.platform_templates;
CREATE TRIGGER tr_sync_platform_template_type
  BEFORE INSERT OR UPDATE OF is_premium ON public.platform_templates
  FOR EACH ROW EXECUTE FUNCTION public.sync_platform_template_type();

-- Index for 24h visitor deduplication lookups
CREATE INDEX IF NOT EXISTS idx_analytics_view_dedup
  ON public.analytics (username, visitor_hash, created_at DESC)
  WHERE event_type = 'view' AND visitor_hash IS NOT NULL;

-- Increment profile counters when a view event is logged
CREATE OR REPLACE FUNCTION public.update_profile_view_counts()
RETURNS trigger AS $$
BEGIN
  IF NEW.event_type = 'view' THEN
    UPDATE public.profiles
    SET view_count = view_count + 1
    WHERE username = NEW.username;

    IF COALESCE(NEW.is_unique, false) = true THEN
      UPDATE public.profiles
      SET unique_visitor_count = unique_visitor_count + 1
      WHERE username = NEW.username;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_update_profile_view_counts ON public.analytics;
CREATE TRIGGER tr_update_profile_view_counts
  AFTER INSERT ON public.analytics
  FOR EACH ROW EXECUTE FUNCTION public.update_profile_view_counts();

-- Strengthen premium theme gating (includes legacy theme keys)
CREATE OR REPLACE FUNCTION public.protect_profiles_premium_and_theme()
RETURNS trigger AS $$
DECLARE
  template_is_premium BOOLEAN;
BEGIN
  -- Protect is_premium column from unauthorized changes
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

  -- Skip theme checks when theme is unchanged
  IF TG_OP = 'UPDATE' AND (NEW.theme IS NOT DISTINCT FROM OLD.theme) THEN
    RETURN NEW;
  END IF;

  IF NEW.theme IS NULL OR NEW.theme = 'default' THEN
    RETURN NEW;
  END IF;

  IF NEW.theme LIKE '{%' THEN
    RETURN NEW;
  END IF;

  -- Legacy premium keys (fallback when platform_templates is empty)
  IF NEW.theme IN ('glassmorphism', 'neon') AND COALESCE(NEW.is_premium, false) = false THEN
    RAISE EXCEPTION 'Theme "%" is premium. Please upgrade your account to premium to use this theme.', NEW.theme;
  END IF;

  SELECT is_premium INTO template_is_premium
  FROM public.platform_templates
  WHERE name = NEW.theme;

  IF COALESCE(template_is_premium, false) = true AND COALESCE(NEW.is_premium, false) = false THEN
    RAISE EXCEPTION 'Theme "%" is premium. Please upgrade your account to premium to use this theme.', NEW.theme;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Backfill counters from existing analytics rows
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
