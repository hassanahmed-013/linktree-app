-- Enable Supabase Realtime for platform analytics (admin live dashboard)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'analytics'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.analytics;
  END IF;
END $$;
