-- supabase/migrations/001_schema.sql

-- Enable uuid-ossp extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------------------------------
-- TABLES
-- -------------------------------------------------------------

-- Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  display_name text,
  bio text,
  avatar_url text,
  theme text DEFAULT 'default',
  button_style text DEFAULT 'rounded',
  created_at timestamptz DEFAULT now()
);

-- Links Table
CREATE TABLE IF NOT EXISTS public.links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  title text NOT NULL,
  url text NOT NULL,
  type text DEFAULT 'link' CONSTRAINT link_type_check CHECK (type IN ('link', 'youtube', 'spotify', 'featured')),
  is_active boolean DEFAULT true,
  "order" integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Social Links Table
CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles ON DELETE CASCADE,
  platform text NOT NULL CONSTRAINT platform_type_check CHECK (platform IN ('instagram', 'github', 'linkedin', 'twitter', 'youtube')),
  url text,
  position integer DEFAULT 0,
  CONSTRAINT unique_profile_platform UNIQUE (profile_id, platform)
);

-- Analytics Table
CREATE TABLE IF NOT EXISTS public.analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id uuid REFERENCES public.links ON DELETE CASCADE,
  username text NOT NULL,
  event_type text NOT NULL CONSTRAINT event_type_check CHECK (event_type IN ('view', 'click')),
  device text DEFAULT 'desktop',
  country text DEFAULT 'Unknown',
  created_at timestamptz DEFAULT now()
);

-- -------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- -------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Allow public read access to profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Allow update access to own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Links Policies
CREATE POLICY "Allow read access to active links or own links" ON public.links
  FOR SELECT USING (is_active = true OR auth.uid() = profile_id);

CREATE POLICY "Allow all access to own links" ON public.links
  FOR ALL USING (auth.uid() = profile_id);

-- Social Links Policies
CREATE POLICY "Allow public read access to social links" ON public.social_links
  FOR SELECT USING (true);

CREATE POLICY "Allow all access to own social links" ON public.social_links
  FOR ALL USING (auth.uid() = profile_id);

-- Analytics Policies
CREATE POLICY "Allow public insert access to analytics" ON public.analytics
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow read access to own analytics" ON public.analytics
  FOR SELECT USING (
    auth.uid() IN (
      SELECT id FROM public.profiles WHERE username = analytics.username
    )
  );

-- -------------------------------------------------------------
-- FUNCTIONS & TRIGGERS
-- -------------------------------------------------------------

-- Trigger Function for creating profile on auth sign up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  suffix INT;
  is_taken BOOLEAN;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-create full trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  suffix INT;
  is_taken BOOLEAN;
BEGIN
  -- Strip domain from email and clean it
  base_username := split_part(new.email, '@', 1);
  base_username := regexp_replace(base_username, '[^a-zA-Z0-9-]', '', 'g');
  
  -- Ensure username is at least 3 characters long
  IF length(base_username) < 3 THEN
    base_username := base_username || 'usr';
  END IF;

  -- Ensure it's not longer than 30 characters
  base_username := substring(base_username from 1 for 30);
  
  final_username := base_username;
  is_taken := true;
  suffix := 0;
  
  WHILE is_taken LOOP
    IF suffix > 0 THEN
      -- Truncate base_username to fit suffix
      final_username := substring(base_username from 1 for (30 - length(suffix::text) - 1)) || '-' || suffix;
    END IF;
    
    SELECT EXISTS(SELECT 1 FROM public.profiles WHERE username = final_username) INTO is_taken;
    suffix := suffix + floor(random() * 9000 + 1000)::int;
  END LOOP;

  INSERT INTO public.profiles (id, username, display_name, avatar_url, theme, button_style)
  VALUES (
    new.id,
    final_username,
    COALESCE(new.raw_user_meta_data->>'display_name', base_username),
    new.raw_user_meta_data->>'avatar_url',
    'default',
    'rounded'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
