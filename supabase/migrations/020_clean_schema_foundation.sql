-- ============================================================
-- Clean schema foundation (MVP production tables)
-- Run AFTER migrations 001–019
-- ============================================================

-- Shared updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------
-- media
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_name text,
  storage_path text NOT NULL,
  mime text,
  width int,
  height int,
  size bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_owner_id ON public.media(owner_id);

-- ------------------------------------------------------------
-- theme_categories + themes
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.theme_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.theme_categories (name, slug) VALUES
  ('General', 'general'),
  ('Dark', 'dark'),
  ('Premium', 'premium'),
  ('Creative', 'creative')
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  category_id uuid REFERENCES public.theme_categories(id) ON DELETE SET NULL,
  preview_media_id uuid REFERENCES public.media(id) ON DELETE SET NULL,
  background_color text NOT NULL,
  text_color text NOT NULL,
  button_bg text,
  button_text text,
  button_border text,
  font text,
  border_radius text NOT NULL DEFAULT 'rounded-full',
  shadow text,
  animation text,
  glass_effect boolean NOT NULL DEFAULT false,
  neon_effect boolean NOT NULL DEFAULT false,
  premium boolean NOT NULL DEFAULT false,
  is_enabled boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_themes_public
  ON public.themes (sort_order, created_at)
  WHERE is_enabled = true;

DROP TRIGGER IF EXISTS tr_themes_updated_at ON public.themes;
CREATE TRIGGER tr_themes_updated_at
  BEFORE UPDATE ON public.themes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- social_platforms + social_profiles
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.social_platforms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  icon text,
  brand_color text,
  is_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.social_platforms (name, slug, icon, brand_color) VALUES
  ('Instagram', 'instagram', 'instagram', '#E4405F'),
  ('GitHub', 'github', 'github', '#181717'),
  ('LinkedIn', 'linkedin', 'linkedin', '#0A66C2'),
  ('Twitter', 'twitter', 'twitter', '#1DA1F2'),
  ('YouTube', 'youtube', 'youtube', '#FF0000'),
  ('Facebook', 'facebook', 'facebook', '#1877F2'),
  ('Discord', 'discord', 'message-square', '#5865F2'),
  ('TikTok', 'tiktok', 'music', '#000000'),
  ('Telegram', 'telegram', 'send', '#26A5E4'),
  ('WhatsApp', 'whatsapp', 'message-circle', '#25D366')
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.social_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform_id uuid NOT NULL REFERENCES public.social_platforms(id) ON DELETE RESTRICT,
  username text,
  url text,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT social_profiles_profile_platform_unique UNIQUE (profile_id, platform_id)
);

CREATE INDEX IF NOT EXISTS idx_social_profiles_profile_id ON public.social_profiles(profile_id);

DROP TRIGGER IF EXISTS tr_social_profiles_updated_at ON public.social_profiles;
CREATE TRIGGER tr_social_profiles_updated_at
  BEFORE UPDATE ON public.social_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- link_types + link_categories
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.link_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  icon text,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.link_types (name, slug, icon) VALUES
  ('Link', 'link', 'link'),
  ('YouTube', 'youtube', 'youtube'),
  ('Spotify', 'spotify', 'music-2'),
  ('Featured', 'featured', 'star'),
  ('TikTok', 'tiktok', 'music'),
  ('SoundCloud', 'soundcloud', 'music'),
  ('Twitch', 'twitch', 'twitch'),
  ('Twitter', 'twitter', 'twitter')
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.link_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.link_categories (name, slug) VALUES
  ('General', 'general'),
  ('Professional', 'professional'),
  ('Social', 'social'),
  ('Media', 'media')
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------
-- plans + subscriptions (one direction: subscriptions -> profiles)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  monthly_price numeric(10,2) NOT NULL DEFAULT 0,
  yearly_price numeric(10,2) NOT NULL DEFAULT 0,
  max_links int,
  analytics boolean NOT NULL DEFAULT false,
  custom_domain boolean NOT NULL DEFAULT false,
  premium_templates boolean NOT NULL DEFAULT false,
  remove_branding boolean NOT NULL DEFAULT false,
  api_access boolean NOT NULL DEFAULT false,
  priority_support boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.plans (name, slug, monthly_price, yearly_price, max_links, analytics, custom_domain, premium_templates, remove_branding)
VALUES
  ('Free', 'free', 0, 0, 10, true, false, false, false),
  ('Pro', 'pro', 9.99, 99.99, NULL, true, true, true, true)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'active'
    CONSTRAINT subscriptions_status_check
    CHECK (status IN ('trialing', 'active', 'past_due', 'canceled', 'expired')),
  stripe_customer text,
  stripe_subscription text,
  starts_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  cancel_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_profile_id ON public.subscriptions(profile_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_active
  ON public.subscriptions(profile_id, starts_at DESC)
  WHERE status IN ('trialing', 'active');

DROP TRIGGER IF EXISTS tr_subscriptions_updated_at ON public.subscriptions;
CREATE TRIGGER tr_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- custom_domains
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.custom_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  domain text NOT NULL UNIQUE,
  verified boolean NOT NULL DEFAULT false,
  ssl_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_custom_domains_profile_id ON public.custom_domains(profile_id);

DROP TRIGGER IF EXISTS tr_custom_domains_updated_at ON public.custom_domains;
CREATE TRIGGER tr_custom_domains_updated_at
  BEFORE UPDATE ON public.custom_domains
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- template_categories + template_documents
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.template_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.template_categories (name, slug) VALUES
  ('General', 'general'),
  ('Business', 'business'),
  ('Creator', 'creator'),
  ('Portfolio', 'portfolio')
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.template_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid NOT NULL REFERENCES public.page_builder_templates(id) ON DELETE CASCADE,
  version int NOT NULL DEFAULT 1,
  document jsonb NOT NULL DEFAULT '{}'::jsonb,
  schema_version int NOT NULL DEFAULT 1,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT template_documents_template_version_unique UNIQUE (template_id, version)
);

CREATE INDEX IF NOT EXISTS idx_template_documents_template_id ON public.template_documents(template_id);

-- ------------------------------------------------------------
-- daily_profile_stats
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.daily_profile_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  day date NOT NULL,
  views int NOT NULL DEFAULT 0,
  clicks int NOT NULL DEFAULT 0,
  visitors int NOT NULL DEFAULT 0,
  ctr numeric(6,4) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT daily_profile_stats_profile_day_unique UNIQUE (profile_id, day)
);

CREATE INDEX IF NOT EXISTS idx_daily_profile_stats_profile_day
  ON public.daily_profile_stats(profile_id, day DESC);

DROP TRIGGER IF EXISTS tr_daily_profile_stats_updated_at ON public.daily_profile_stats;
CREATE TRIGGER tr_daily_profile_stats_updated_at
  BEFORE UPDATE ON public.daily_profile_stats
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- Extend existing profiles / links
-- ------------------------------------------------------------
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_media_id uuid REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS theme_id uuid REFERENCES public.themes(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.links ADD COLUMN IF NOT EXISTS link_type_id uuid REFERENCES public.link_types(id) ON DELETE SET NULL;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.link_categories(id) ON DELETE SET NULL;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS thumbnail_media_id uuid REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS position int;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

UPDATE public.links SET position = "order" WHERE position IS NULL;

ALTER TABLE public.page_builder_templates ADD COLUMN IF NOT EXISTS thumbnail_media_id uuid REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE public.page_builder_templates ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.template_categories(id) ON DELETE SET NULL;
ALTER TABLE public.page_builder_templates ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DROP TRIGGER IF EXISTS tr_profiles_updated_at ON public.profiles;
CREATE TRIGGER tr_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_links_updated_at ON public.links;
CREATE TRIGGER tr_links_updated_at
  BEFORE UPDATE ON public.links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS tr_page_builder_templates_updated_at ON public.page_builder_templates;
CREATE TRIGGER tr_page_builder_templates_updated_at
  BEFORE UPDATE ON public.page_builder_templates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
