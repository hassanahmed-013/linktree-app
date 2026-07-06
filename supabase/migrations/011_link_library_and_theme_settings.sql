-- ============================================================
-- Feature 6: Professional Link Library (admin-managed presets)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.link_presets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  icon text NOT NULL DEFAULT 'link',
  default_url text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'general',
  is_enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.link_presets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read enabled link presets" ON public.link_presets;
CREATE POLICY "Public read enabled link presets" ON public.link_presets
  FOR SELECT USING (is_enabled = true);

DROP POLICY IF EXISTS "Super admin full access to link_presets" ON public.link_presets;
CREATE POLICY "Super admin full access to link_presets" ON public.link_presets
  FOR ALL USING (public.is_super_admin(auth.uid()));

INSERT INTO public.link_presets (name, slug, icon, default_url, category, sort_order) VALUES
  ('GitHub', 'github', 'github', 'https://github.com/', 'professional', 1),
  ('LinkedIn', 'linkedin', 'linkedin', 'https://linkedin.com/in/', 'professional', 2),
  ('Instagram', 'instagram', 'instagram', 'https://instagram.com/', 'social', 3),
  ('Portfolio', 'portfolio', 'globe', 'https://', 'professional', 4),
  ('Resume', 'resume', 'file-text', 'https://', 'professional', 5),
  ('WhatsApp', 'whatsapp', 'message-circle', 'https://wa.me/', 'social', 6),
  ('Discord', 'discord', 'message-square', 'https://discord.gg/', 'social', 7),
  ('Twitter', 'twitter', 'twitter', 'https://twitter.com/', 'social', 8),
  ('Facebook', 'facebook', 'facebook', 'https://facebook.com/', 'social', 9),
  ('YouTube', 'youtube', 'youtube', 'https://youtube.com/@', 'media', 10),
  ('Medium', 'medium', 'book-open', 'https://medium.com/@', 'media', 11),
  ('Behance', 'behance', 'palette', 'https://behance.net/', 'professional', 12),
  ('Dribbble', 'dribbble', 'circle', 'https://dribbble.com/', 'professional', 13),
  ('TikTok', 'tiktok', 'music', 'https://tiktok.com/@', 'media', 14),
  ('Telegram', 'telegram', 'send', 'https://t.me/', 'social', 15),
  ('Spotify', 'spotify', 'music-2', 'https://open.spotify.com/', 'media', 16)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  icon = EXCLUDED.icon,
  default_url = EXCLUDED.default_url,
  category = EXCLUDED.category,
  sort_order = EXCLUDED.sort_order;

-- ============================================================
-- Feature 7: Advanced link fields
-- ============================================================
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS icon text;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS category text DEFAULT 'general';
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS open_new_tab boolean NOT NULL DEFAULT true;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS schedule_start timestamptz;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS schedule_end timestamptz;
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS expires_at timestamptz;

-- ============================================================
-- Feature 8: Advanced theme customization (jsonb on profiles)
-- ============================================================
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS theme_settings jsonb NOT NULL DEFAULT '{}'::jsonb;
