-- Link click analytics: browser + referrer on each event
ALTER TABLE public.analytics ADD COLUMN IF NOT EXISTS browser text;
ALTER TABLE public.analytics ADD COLUMN IF NOT EXISTS referrer text;

-- Denormalized click counters on profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS click_count bigint NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS unique_click_count bigint NOT NULL DEFAULT 0;

-- Index for unique clicker lookups
CREATE INDEX IF NOT EXISTS idx_analytics_click_visitor
  ON public.analytics (username, visitor_hash, created_at DESC)
  WHERE event_type = 'click' AND visitor_hash IS NOT NULL;

-- Increment profile counters for views and clicks
CREATE OR REPLACE FUNCTION public.update_profile_analytics_counts()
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
  ELSIF NEW.event_type = 'click' THEN
    UPDATE public.profiles
    SET click_count = click_count + 1
    WHERE username = NEW.username;

    IF COALESCE(NEW.is_unique, false) = true THEN
      UPDATE public.profiles
      SET unique_click_count = unique_click_count + 1
      WHERE username = NEW.username;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_update_profile_view_counts ON public.analytics;
DROP TRIGGER IF EXISTS tr_update_profile_analytics_counts ON public.analytics;
CREATE TRIGGER tr_update_profile_analytics_counts
  AFTER INSERT ON public.analytics
  FOR EACH ROW EXECUTE FUNCTION public.update_profile_analytics_counts();

-- Backfill click counters from existing analytics
UPDATE public.profiles p
SET
  click_count = COALESCE((
    SELECT COUNT(*)::bigint FROM public.analytics a
    WHERE a.username = p.username AND a.event_type = 'click'
  ), 0),
  unique_click_count = COALESCE((
    SELECT COUNT(DISTINCT a.visitor_hash)::bigint FROM public.analytics a
    WHERE a.username = p.username AND a.event_type = 'click' AND a.visitor_hash IS NOT NULL
  ), 0);
