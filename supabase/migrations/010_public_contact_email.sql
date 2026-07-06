-- Optional public contact email (separate from auth.users email)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS public_email text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS public_email_enabled boolean NOT NULL DEFAULT false;

-- Only expose public_email when the user has explicitly enabled it
COMMENT ON COLUMN public.profiles.public_email IS 'Optional contact email shown on public profile when public_email_enabled is true';
COMMENT ON COLUMN public.profiles.public_email_enabled IS 'User must opt in before public_email is visible on /username';
