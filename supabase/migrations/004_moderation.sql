-- 1. Add Status Column to profiles table with constraints
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status text DEFAULT 'active' CONSTRAINT status_check CHECK (status IN ('active', 'suspended', 'shadow_banned'));

-- 2. Migrate existing banned users to suspended status
UPDATE public.profiles SET status = 'suspended' WHERE is_banned = true;

-- 3. Create blacklisted_domains table
CREATE TABLE IF NOT EXISTS public.blacklisted_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain text UNIQUE NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create profile_reports table
CREATE TABLE IF NOT EXISTS public.profile_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reported_username text NOT NULL,
  reason text NOT NULL,
  details text,
  status text DEFAULT 'pending' CONSTRAINT report_status_check CHECK (status IN ('pending', 'resolved')),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Enable Row Level Security (RLS)
ALTER TABLE public.blacklisted_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_reports ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies for blacklisted_domains
DROP POLICY IF EXISTS "Allow public read access to blacklisted_domains" ON public.blacklisted_domains;
CREATE POLICY "Allow public read access to blacklisted_domains" ON public.blacklisted_domains
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Super admin full access to blacklisted_domains" ON public.blacklisted_domains;
CREATE POLICY "Super admin full access to blacklisted_domains" ON public.blacklisted_domains
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- 7. RLS Policies for profile_reports
DROP POLICY IF EXISTS "Allow public insert to profile_reports" ON public.profile_reports;
CREATE POLICY "Allow public insert to profile_reports" ON public.profile_reports
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Super admin full access to profile_reports" ON public.profile_reports;
CREATE POLICY "Super admin full access to profile_reports" ON public.profile_reports
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- 8. Recreate get_users_list() function to return status
DROP FUNCTION IF EXISTS public.get_users_list();
CREATE OR REPLACE FUNCTION public.get_users_list()
RETURNS TABLE (
  id uuid,
  username text,
  display_name text,
  avatar_url text,
  role text,
  is_banned boolean,
  is_verified boolean,
  status text,
  email text,
  created_at timestamptz,
  total_links bigint
) AS $$
BEGIN
  -- Strict security verification check using our helper function
  IF NOT public.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Access Denied: Only super admins can execute this function.';
  END IF;

  RETURN QUERY
  SELECT 
    p.id,
    p.username,
    p.display_name,
    p.avatar_url,
    p.role,
    p.is_banned,
    p.is_verified,
    p.status,
    u.email::text,
    p.created_at,
    COALESCE(COUNT(l.id), 0)::bigint AS total_links
  FROM 
    public.profiles p
  JOIN 
    auth.users u ON p.id = u.id
  LEFT JOIN 
    public.links l ON p.id = l.profile_id
  GROUP BY 
    p.id, u.email, p.status
  ORDER BY 
    p.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Grant execution privileges to authenticated role
GRANT EXECUTE ON FUNCTION public.get_users_list() TO authenticated;
