-- ============================================================
-- Feature 12: Security hardening — RLS, constraints, triggers
-- ============================================================

-- 1. Remove wide-open analytics INSERT (writes go through service-role API)
DROP POLICY IF EXISTS "Allow public insert access to analytics" ON public.analytics;

-- 2. Deny client-side UPDATE/DELETE on analytics (admins use super_admin policy)
DROP POLICY IF EXISTS "Deny client update on analytics" ON public.analytics;
CREATE POLICY "Deny client update on analytics" ON public.analytics
  FOR UPDATE USING (false);

DROP POLICY IF EXISTS "Deny client delete on analytics" ON public.analytics;
CREATE POLICY "Deny client delete on analytics" ON public.analytics
  FOR DELETE USING (false);

-- 3. Data integrity constraints (anti-garbage / injection hardening)
ALTER TABLE public.analytics DROP CONSTRAINT IF EXISTS analytics_username_format_chk;
ALTER TABLE public.analytics ADD CONSTRAINT analytics_username_format_chk
  CHECK (username ~ '^[a-z0-9_-]{3,30}$');

ALTER TABLE public.profile_reports DROP CONSTRAINT IF EXISTS profile_reports_reason_len_chk;
ALTER TABLE public.profile_reports ADD CONSTRAINT profile_reports_reason_len_chk
  CHECK (char_length(reason) <= 100);

ALTER TABLE public.profile_reports DROP CONSTRAINT IF EXISTS profile_reports_details_len_chk;
ALTER TABLE public.profile_reports ADD CONSTRAINT profile_reports_details_len_chk
  CHECK (details IS NULL OR char_length(details) <= 2000);

ALTER TABLE public.profile_reports DROP CONSTRAINT IF EXISTS profile_reports_username_format_chk;
ALTER TABLE public.profile_reports ADD CONSTRAINT profile_reports_username_format_chk
  CHECK (reported_username ~ '^[a-z0-9_-]{3,30}$');

-- 4. Protect sensitive profile fields from non-admin tampering
CREATE OR REPLACE FUNCTION public.protect_profiles_sensitive_fields()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NOT COALESCE(public.is_super_admin(auth.uid()), false) THEN
    NEW.role := OLD.role;
    NEW.status := OLD.status;
    NEW.is_banned := OLD.is_banned;
    NEW.is_verified := OLD.is_verified;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS tr_protect_profiles_sensitive_fields ON public.profiles;
CREATE TRIGGER tr_protect_profiles_sensitive_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profiles_sensitive_fields();

-- 5. Prevent users from inserting profiles directly (signup uses auth trigger only)
DROP POLICY IF EXISTS "Deny client insert on profiles" ON public.profiles;
CREATE POLICY "Deny client insert on profiles" ON public.profiles
  FOR INSERT WITH CHECK (false);

-- 6. Rate-limit table for optional DB-backed throttling (service role only)
CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  id bigserial PRIMARY KEY,
  bucket_key text NOT NULL,
  hit_count int NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bucket_key)
);

ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;

-- No policies: only service role can access
