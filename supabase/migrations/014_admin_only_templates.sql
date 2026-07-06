-- Admin-only templates: richer schema, legacy migration, Linktree-style presets

ALTER TABLE public.platform_templates ADD COLUMN IF NOT EXISTS button_color text;
ALTER TABLE public.platform_templates ADD COLUMN IF NOT EXISTS button_text_color text;
ALTER TABLE public.platform_templates ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.platform_templates ADD COLUMN IF NOT EXISTS is_enabled boolean NOT NULL DEFAULT true;
ALTER TABLE public.platform_templates ADD COLUMN IF NOT EXISTS sort_order int NOT NULL DEFAULT 0;
ALTER TABLE public.platform_templates ADD COLUMN IF NOT EXISTS is_glass boolean NOT NULL DEFAULT false;
ALTER TABLE public.platform_templates ADD COLUMN IF NOT EXISTS is_neon boolean NOT NULL DEFAULT false;

-- Migrate profiles using legacy built-in theme keys → platform template names
UPDATE public.profiles SET theme = 'Minimalist Pearl' WHERE theme = 'default';
UPDATE public.profiles SET theme = 'Midnight Velvet' WHERE theme = 'midnight';
UPDATE public.profiles SET theme = 'Amber Sunset' WHERE theme = 'sunset';
UPDATE public.profiles SET theme = 'Emerald Forest' WHERE theme = 'forest';
UPDATE public.profiles SET theme = 'Ocean Sapphire' WHERE theme = 'ocean';
UPDATE public.profiles SET theme = 'Frosted Glass' WHERE theme = 'glassmorphism';
UPDATE public.profiles SET theme = 'Neon Pulse' WHERE theme = 'neon';

-- Rename legacy seeded templates where names differ
UPDATE public.platform_templates SET name = 'Frosted Glass' WHERE name = 'Frosted Glassmorphism';
UPDATE public.platform_templates SET name = 'Neon Pulse' WHERE name = 'Neon Dark Matrix';

-- Upsert admin-curated templates (only source of preset themes)
INSERT INTO public.platform_templates (
  name, background_css, text_color, button_color, button_text_color,
  button_class, description, is_premium, is_enabled, sort_order, is_glass, is_neon
) VALUES
  (
    'Minimalist Pearl',
    '#ffffff',
    '#111111',
    '#000000',
    '#ffffff',
    'rounded-full',
    'Clean white canvas with bold black buttons — perfect for any brand.',
    false, true, 1, false, false
  ),
  (
    'Midnight Velvet',
    'linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%)',
    '#f1f5f9',
    '#6366f1',
    '#ffffff',
    'rounded-xl',
    'Deep indigo dark mode with soft glowing accents.',
    false, true, 2, false, false
  ),
  (
    'Amber Sunset',
    'linear-gradient(135deg, #fff7ed 0%, #ffedd5 50%, #fed7aa 100%)',
    '#431407',
    '#ea580c',
    '#ffffff',
    'rounded-full',
    'Warm sunset tones for lifestyle and creative creators.',
    false, true, 3, false, false
  ),
  (
    'Emerald Forest',
    'linear-gradient(160deg, #ecfdf5 0%, #d1fae5 100%)',
    '#14532d',
    '#16a34a',
    '#ffffff',
    'rounded-full',
    'Fresh greens for wellness, nature, and health brands.',
    false, true, 4, false, false
  ),
  (
    'Ocean Sapphire',
    'linear-gradient(160deg, #eff6ff 0%, #dbeafe 100%)',
    '#1e3a5f',
    '#2563eb',
    '#ffffff',
    'rounded-full',
    'Professional cool blues for portfolios and businesses.',
    false, true, 5, false, false
  ),
  (
    'Blush Creator',
    'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #fbcfe8 100%)',
    '#831843',
    '#db2777',
    '#ffffff',
    'rounded-full',
    'Soft pink gradient popular with influencers and artists.',
    false, true, 6, false, false
  ),
  (
    'Linktree Dark',
    '#0d0d1a',
    '#ffffff',
    '#ffffff',
    '#0d0d1a',
    'rounded-full',
    'Signature dark profile look inspired by modern link-in-bio pages.',
    false, true, 7, false, false
  ),
  (
    'Frosted Glass',
    'linear-gradient(135deg, #090d16 0%, #1a1033 50%, #110d29 100%)',
    '#ffffff',
    'rgba(255,255,255,0.12)',
    '#ffffff',
    'rounded-xl',
    'Premium glassmorphism with blurred panels and depth.',
    true, true, 8, true, false
  ),
  (
    'Neon Pulse',
    '#09090b',
    '#ffffff',
    '#000000',
    '#00ffcc',
    'rounded-none',
    'Electric neon borders with cyberpunk energy.',
    true, true, 9, false, true
  ),
  (
    'Royal Violet',
    'linear-gradient(135deg, #2e1065 0%, #6d28d9 50%, #a855f7 100%)',
    '#faf5ff',
    '#ffffff',
    '#4c1d95',
    'rounded-full',
    'Luxury purple gradient for premium personal brands.',
    true, true, 10, false, false
  )
ON CONFLICT (name) DO UPDATE SET
  background_css = EXCLUDED.background_css,
  text_color = EXCLUDED.text_color,
  button_color = EXCLUDED.button_color,
  button_text_color = EXCLUDED.button_text_color,
  button_class = EXCLUDED.button_class,
  description = EXCLUDED.description,
  is_premium = EXCLUDED.is_premium,
  is_enabled = EXCLUDED.is_enabled,
  sort_order = EXCLUDED.sort_order,
  is_glass = EXCLUDED.is_glass,
  is_neon = EXCLUDED.is_neon;

-- Disable any templates not in the curated admin set (optional cleanup)
UPDATE public.platform_templates
SET is_enabled = false
WHERE name NOT IN (
  'Minimalist Pearl', 'Midnight Velvet', 'Amber Sunset', 'Emerald Forest',
  'Ocean Sapphire', 'Blush Creator', 'Linktree Dark', 'Frosted Glass',
  'Neon Pulse', 'Royal Violet'
);

CREATE INDEX IF NOT EXISTS idx_platform_templates_public
  ON public.platform_templates (sort_order, created_at)
  WHERE is_enabled = true;

-- New signups use first admin template instead of legacy "default" key
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  suffix INT;
  is_taken BOOLEAN;
BEGIN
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

  INSERT INTO public.profiles (id, username, display_name, avatar_url, theme, button_style)
  VALUES (
    new.id,
    final_username,
    COALESCE(new.raw_user_meta_data->>'display_name', base_username),
    new.raw_user_meta_data->>'avatar_url',
    'Minimalist Pearl',
    'rounded'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
