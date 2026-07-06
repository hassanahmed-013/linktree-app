-- supabase/migrations/005_marketplace_rpc.sql

-- Create public.get_marketplace_profiles() security definer function
-- This allows fetching popular active profiles along with their aggregated
-- view count, bypassing select RLS policies of the caller.
CREATE OR REPLACE FUNCTION public.get_marketplace_profiles()
RETURNS TABLE (
  id uuid,
  username text,
  display_name text,
  bio text,
  avatar_url text,
  created_at timestamptz,
  views bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.username,
    p.display_name,
    p.bio,
    p.avatar_url,
    p.created_at,
    COALESCE(COUNT(a.id), 0)::bigint AS views
  FROM 
    public.profiles p
  LEFT JOIN 
    public.analytics a ON p.username = a.username AND a.event_type = 'view'
  WHERE
    p.status = 'active'
  GROUP BY 
    p.id
  ORDER BY 
    views DESC, p.created_at DESC
  LIMIT 12;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Grant execution privileges to anonymous and authenticated users
GRANT EXECUTE ON FUNCTION public.get_marketplace_profiles() TO anon, authenticated;
