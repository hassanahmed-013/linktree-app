-- Theme admin builder: status workflow + structured background
-- Run AFTER 022_clean_schema_rls_functions.sql

ALTER TABLE public.themes ADD COLUMN IF NOT EXISTS status text
  NOT NULL DEFAULT 'published'
  CONSTRAINT themes_status_check
  CHECK (status IN ('draft', 'published', 'archived'));

ALTER TABLE public.themes ADD COLUMN IF NOT EXISTS background_type text
  NOT NULL DEFAULT 'solid'
  CONSTRAINT themes_background_type_check
  CHECK (background_type IN ('solid', 'gradient', 'image', 'glass'));

ALTER TABLE public.themes ADD COLUMN IF NOT EXISTS background_config jsonb
  NOT NULL DEFAULT '{}'::jsonb;

-- Sync is_enabled into status for existing rows
UPDATE public.themes
SET status = CASE WHEN is_enabled = true THEN 'published' ELSE 'draft' END;

CREATE INDEX IF NOT EXISTS idx_themes_status_public
  ON public.themes (sort_order, created_at)
  WHERE status = 'published' AND is_enabled = true;
