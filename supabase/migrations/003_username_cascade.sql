-- Trigger to cascade username changes from profiles to analytics
CREATE OR REPLACE FUNCTION public.handle_username_change()
RETURNS trigger AS $$
BEGIN
  IF NEW.username <> OLD.username THEN
    UPDATE public.analytics
    SET username = NEW.username
    WHERE username = OLD.username;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists, then recreate
DROP TRIGGER IF EXISTS on_profile_username_updated ON public.profiles;

CREATE TRIGGER on_profile_username_updated
  AFTER UPDATE OF username ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_username_change();
