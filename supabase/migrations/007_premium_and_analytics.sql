-- 1. Add is_premium column to profiles table if it doesn't exist
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_premium boolean DEFAULT false;

-- 2. Add analytics columns for visitor hash and uniqueness
ALTER TABLE public.analytics ADD COLUMN IF NOT EXISTS visitor_hash text;
ALTER TABLE public.analytics ADD COLUMN IF NOT EXISTS is_unique boolean DEFAULT true;

-- 3. Create a trigger function to protect is_premium column and enforce premium theme gating
CREATE OR REPLACE FUNCTION public.protect_profiles_premium_and_theme()
RETURNS trigger AS $$
DECLARE
  template_is_premium BOOLEAN;
BEGIN
  -- 1. Protect is_premium column from unauthorized changes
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

  -- 2. Enforce premium template gating
  -- If theme is not changing, skip checks
  IF TG_OP = 'UPDATE' AND (NEW.theme IS NOT DISTINCT FROM OLD.theme) THEN
    RETURN NEW;
  END IF;

  -- If theme is null or default, allow it
  IF NEW.theme IS NULL OR NEW.theme = 'default' THEN
    RETURN NEW;
  END IF;

  -- Allow custom themes starting with '{' (JSON custom configurations)
  IF NEW.theme LIKE '{%' THEN
    RETURN NEW;
  END IF;

  -- Lookup if the theme is premium in platform_templates
  SELECT is_premium INTO template_is_premium 
  FROM public.platform_templates 
  WHERE name = NEW.theme;

  -- If the template is premium but user is not, raise exception
  IF COALESCE(template_is_premium, false) = true AND COALESCE(NEW.is_premium, false) = false THEN
    RAISE EXCEPTION 'Theme "%" is premium. Please upgrade your account to premium to use this theme.', NEW.theme;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Bind trigger to profiles table
DROP TRIGGER IF EXISTS tr_protect_profiles_premium_and_theme ON public.profiles;
CREATE TRIGGER tr_protect_profiles_premium_and_theme
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profiles_premium_and_theme();
