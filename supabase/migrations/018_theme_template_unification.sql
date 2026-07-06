-- New signups: use admin template name instead of legacy 'default' key
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  suffix INT;
  is_taken BOOLEAN;
  default_theme text;
BEGIN
  SELECT name INTO default_theme
  FROM public.platform_templates
  WHERE is_enabled = true
  ORDER BY sort_order ASC, created_at ASC
  LIMIT 1;

  IF default_theme IS NULL THEN
    default_theme := 'Minimalist Pearl';
  END IF;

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
    default_theme,
    'rounded'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- One-time: migrate any remaining legacy theme keys on profiles
UPDATE public.profiles SET theme = 'Minimalist Pearl' WHERE theme = 'default';
UPDATE public.profiles SET theme = 'Midnight Velvet' WHERE theme = 'midnight';
UPDATE public.profiles SET theme = 'Amber Sunset' WHERE theme = 'sunset';
UPDATE public.profiles SET theme = 'Emerald Forest' WHERE theme = 'forest';
UPDATE public.profiles SET theme = 'Ocean Sapphire' WHERE theme = 'ocean';
UPDATE public.profiles SET theme = 'Frosted Glass' WHERE theme = 'glassmorphism';
UPDATE public.profiles SET theme = 'Neon Pulse' WHERE theme = 'neon';
