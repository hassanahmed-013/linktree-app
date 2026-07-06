-- Page Builder: JSON document storage + templates
-- Phase 1 foundation

CREATE TABLE IF NOT EXISTS public.page_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  username text NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  document jsonb NOT NULL DEFAULT '{}'::jsonb,
  document_version integer NOT NULL DEFAULT 1,
  schema_version integer NOT NULL DEFAULT 1,
  is_published boolean NOT NULL DEFAULT false,
  published_document jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_page_documents_username ON public.page_documents(username);

CREATE TABLE IF NOT EXISTS public.page_builder_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  thumbnail_url text,
  document jsonb NOT NULL,
  category text NOT NULL DEFAULT 'general',
  is_premium boolean NOT NULL DEFAULT false,
  is_enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.page_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_builder_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own page documents" ON public.page_documents;
CREATE POLICY "Users manage own page documents" ON public.page_documents
  FOR ALL USING (
    profile_id IN (SELECT id FROM public.profiles WHERE id = auth.uid())
  )
  WITH CHECK (
    profile_id IN (SELECT id FROM public.profiles WHERE id = auth.uid())
  );

DROP POLICY IF EXISTS "Super admin full access page documents" ON public.page_documents;
CREATE POLICY "Super admin full access page documents" ON public.page_documents
  FOR ALL USING (public.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "Public read published page documents" ON public.page_documents;
CREATE POLICY "Public read published page documents" ON public.page_documents
  FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Public read enabled builder templates" ON public.page_builder_templates;
CREATE POLICY "Public read enabled builder templates" ON public.page_builder_templates
  FOR SELECT USING (is_enabled = true);

DROP POLICY IF EXISTS "Super admin manage builder templates" ON public.page_builder_templates;
CREATE POLICY "Super admin manage builder templates" ON public.page_builder_templates
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- Realtime for cross-session editor sync
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'page_documents'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.page_documents;
  END IF;
END $$;
