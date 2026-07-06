-- ============================================================
-- Data migration: legacy tables -> clean schema
-- Run AFTER 020_clean_schema_foundation.sql
-- ============================================================

-- Helper slug function (inline via regexp)
-- ------------------------------------------------------------
-- 1. platform_templates -> themes
-- ------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'platform_templates'
  ) THEN
    INSERT INTO public.themes (
      id, name, slug, description, background_color, text_color,
      button_bg, button_text, border_radius, glass_effect, neon_effect,
      premium, is_enabled, sort_order, created_at, updated_at
    )
    SELECT
      pt.id,
      pt.name,
      lower(regexp_replace(trim(pt.name), '[^a-zA-Z0-9]+', '-', 'g')),
      pt.description,
      pt.background_css,
      pt.text_color,
      pt.button_color,
      pt.button_text_color,
      COALESCE(pt.button_class, 'rounded-full'),
      COALESCE(pt.is_glass, false),
      COALESCE(pt.is_neon, false),
      COALESCE(pt.is_premium, false),
      COALESCE(pt.is_enabled, true),
      COALESCE(pt.sort_order, 0),
      COALESCE(pt.created_at, now()),
      now()
    FROM public.platform_templates pt
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      slug = EXCLUDED.slug,
      description = EXCLUDED.description,
      background_color = EXCLUDED.background_color,
      text_color = EXCLUDED.text_color,
      button_bg = EXCLUDED.button_bg,
      button_text = EXCLUDED.button_text,
      border_radius = EXCLUDED.border_radius,
      glass_effect = EXCLUDED.glass_effect,
      neon_effect = EXCLUDED.neon_effect,
      premium = EXCLUDED.premium,
      is_enabled = EXCLUDED.is_enabled,
      sort_order = EXCLUDED.sort_order,
      updated_at = now();

    DROP TABLE public.platform_templates CASCADE;
  END IF;
END $$;

-- Map profiles.theme (name) -> theme_id
UPDATE public.profiles p
SET theme_id = t.id
FROM public.themes t
WHERE p.theme_id IS NULL
  AND p.theme IS NOT NULL
  AND p.theme NOT LIKE '{%'
  AND t.name = CASE p.theme
    WHEN 'default' THEN 'Minimalist Pearl'
    WHEN 'midnight' THEN 'Midnight Velvet'
    WHEN 'sunset' THEN 'Amber Sunset'
    WHEN 'forest' THEN 'Emerald Forest'
    WHEN 'ocean' THEN 'Ocean Sapphire'
    WHEN 'glassmorphism' THEN 'Frosted Glass'
    WHEN 'neon' THEN 'Neon Pulse'
    ELSE p.theme
  END;

-- Fallback default theme
UPDATE public.profiles p
SET theme_id = (
  SELECT id FROM public.themes
  WHERE is_enabled = true
  ORDER BY sort_order ASC, created_at ASC
  LIMIT 1
)
WHERE p.theme_id IS NULL;

-- ------------------------------------------------------------
-- 2. avatar_url -> media + avatar_media_id
-- ------------------------------------------------------------
INSERT INTO public.media (owner_id, file_name, storage_path, mime, size)
SELECT
  p.id,
  'avatar',
  p.avatar_url,
  'image/remote',
  0
FROM public.profiles p
WHERE p.avatar_url IS NOT NULL
  AND length(trim(p.avatar_url)) > 0
  AND NOT EXISTS (
    SELECT 1 FROM public.media m
    WHERE m.owner_id = p.id AND m.file_name = 'avatar'
  );

UPDATE public.profiles p
SET avatar_media_id = m.id
FROM public.media m
WHERE m.owner_id = p.id
  AND m.file_name = 'avatar'
  AND p.avatar_media_id IS NULL;

-- ------------------------------------------------------------
-- 3. social_links -> social_profiles
-- ------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'social_links'
  ) THEN
    INSERT INTO public.social_profiles (profile_id, platform_id, url, position, created_at, updated_at)
    SELECT
      sl.profile_id,
      sp.id,
      sl.url,
      COALESCE(sl.position, 0),
      now(),
      now()
    FROM public.social_links sl
    JOIN public.social_platforms sp ON sp.slug = sl.platform
    ON CONFLICT (profile_id, platform_id) DO UPDATE SET
      url = EXCLUDED.url,
      position = EXCLUDED.position,
      updated_at = now();
  END IF;
END $$;

-- ------------------------------------------------------------
-- 4. links: type/category text -> FK ids
-- ------------------------------------------------------------
UPDATE public.links l
SET link_type_id = lt.id
FROM public.link_types lt
WHERE l.link_type_id IS NULL
  AND lt.slug = COALESCE(l.type, 'link');

UPDATE public.links l
SET category_id = lc.id
FROM public.link_categories lc
WHERE l.category_id IS NULL
  AND lc.slug = COALESCE(NULLIF(l.category, ''), 'general');

UPDATE public.links SET position = COALESCE(position, "order", 0);

-- ------------------------------------------------------------
-- 5. is_premium -> subscriptions
-- ------------------------------------------------------------
INSERT INTO public.subscriptions (profile_id, plan_id, status, starts_at)
SELECT
  p.id,
  pl.id,
  'active',
  COALESCE(p.created_at, now())
FROM public.profiles p
JOIN public.plans pl ON pl.slug = 'pro'
WHERE COALESCE(p.is_premium, false) = true
  AND NOT EXISTS (
    SELECT 1 FROM public.subscriptions s
    WHERE s.profile_id = p.id AND s.status IN ('trialing', 'active')
  );

INSERT INTO public.subscriptions (profile_id, plan_id, status, starts_at)
SELECT
  p.id,
  pl.id,
  'active',
  COALESCE(p.created_at, now())
FROM public.profiles p
JOIN public.plans pl ON pl.slug = 'free'
WHERE COALESCE(p.is_premium, false) = false
  AND NOT EXISTS (
    SELECT 1 FROM public.subscriptions s WHERE s.profile_id = p.id
  );

-- ------------------------------------------------------------
-- 6. page_documents -> profile_documents (rename)
-- ------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'page_documents'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'profile_documents'
  ) THEN
    ALTER TABLE public.page_documents RENAME TO profile_documents;
  END IF;
END $$;

ALTER INDEX IF EXISTS idx_page_documents_username RENAME TO idx_profile_documents_username;

-- ------------------------------------------------------------
-- 7. page_builder_templates.document -> template_documents
-- ------------------------------------------------------------
INSERT INTO public.template_documents (template_id, version, document, schema_version, published, created_at)
SELECT
  t.id,
  1,
  t.document,
  1,
  COALESCE(t.is_enabled, true),
  COALESCE(t.created_at, now())
FROM public.page_builder_templates t
WHERE t.document IS NOT NULL
  AND t.document <> '{}'::jsonb
ON CONFLICT (template_id, version) DO UPDATE SET
  document = EXCLUDED.document,
  published = EXCLUDED.published;

-- Map page_builder_templates.category text -> category_id
UPDATE public.page_builder_templates pbt
SET category_id = tc.id
FROM public.template_categories tc
WHERE pbt.category_id IS NULL
  AND tc.slug = COALESCE(NULLIF(pbt.category, ''), 'general');

-- ------------------------------------------------------------
-- 8. analytics -> analytics_events (rename + profile_id)
-- ------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'analytics'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'analytics_events'
  ) THEN
    ALTER TABLE public.analytics RENAME TO analytics_events;
  END IF;
END $$;

ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS country_code text;

UPDATE public.analytics_events ae
SET profile_id = p.id
FROM public.profiles p
WHERE ae.profile_id IS NULL AND p.username = ae.username;

UPDATE public.analytics_events
SET country_code = country
WHERE country_code IS NULL AND country IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_analytics_events_profile_id ON public.analytics_events(profile_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_profile_created
  ON public.analytics_events(profile_id, created_at DESC);

-- ------------------------------------------------------------
-- 9. Backfill daily_profile_stats (last 90 days)
-- ------------------------------------------------------------
INSERT INTO public.daily_profile_stats (profile_id, day, views, clicks, visitors, ctr)
SELECT
  ae.profile_id,
  (ae.created_at AT TIME ZONE 'UTC')::date AS day,
  COUNT(*) FILTER (WHERE ae.event_type = 'view')::int AS views,
  COUNT(*) FILTER (WHERE ae.event_type = 'click')::int AS clicks,
  COUNT(DISTINCT ae.visitor_hash) FILTER (WHERE ae.visitor_hash IS NOT NULL)::int AS visitors,
  CASE
    WHEN COUNT(*) FILTER (WHERE ae.event_type = 'view') > 0
    THEN ROUND(
      COUNT(*) FILTER (WHERE ae.event_type = 'click')::numeric
      / COUNT(*) FILTER (WHERE ae.event_type = 'view')::numeric,
      4
    )
    ELSE 0
  END AS ctr
FROM public.analytics_events ae
WHERE ae.profile_id IS NOT NULL
  AND ae.created_at >= (now() - interval '90 days')
GROUP BY ae.profile_id, (ae.created_at AT TIME ZONE 'UTC')::date
ON CONFLICT (profile_id, day) DO UPDATE SET
  views = EXCLUDED.views,
  clicks = EXCLUDED.clicks,
  visitors = EXCLUDED.visitors,
  ctr = EXCLUDED.ctr,
  updated_at = now();

-- ------------------------------------------------------------
-- 10. Drop username cascade trigger (profile_id is canonical)
-- ------------------------------------------------------------
DROP TRIGGER IF EXISTS on_profile_username_updated ON public.profiles;
