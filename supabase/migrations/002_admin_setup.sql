-- supabase/migrations/002_admin_setup.sql

-- 1. Add Columns to Profiles Table (Safe-guards against duplicate creation)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'user' CONSTRAINT role_check CHECK (role IN ('user', 'super_admin'));
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_banned boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_verified boolean DEFAULT false;

-- 2. Define a Security Definer Helper Function to check if a user is a super admin.
-- Using SECURITY DEFINER runs the query as the table owner (postgres),
-- which bypasses RLS policies and completely avoids infinite recursion.
CREATE OR REPLACE FUNCTION public.is_super_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = user_id AND role = 'super_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 3. Super Admin RLS Policies for Profiles
DROP POLICY IF EXISTS "Super Admin Full Access Profiles" ON public.profiles;
CREATE POLICY "Super Admin Full Access Profiles" ON public.profiles 
  FOR ALL USING (
    public.is_super_admin(auth.uid())
  );

-- 4. Super Admin RLS Policies for Links
DROP POLICY IF EXISTS "Super Admin Full Access Links" ON public.links;
CREATE POLICY "Super Admin Full Access Links" ON public.links 
  FOR ALL USING (
    public.is_super_admin(auth.uid())
  );

-- 5. Super Admin RLS Policies for Social Links
DROP POLICY IF EXISTS "Super Admin Full Access Social Links" ON public.social_links;
CREATE POLICY "Super Admin Full Access Social Links" ON public.social_links 
  FOR ALL USING (
    public.is_super_admin(auth.uid())
  );

-- 6. Super Admin RLS Policies for Analytics
DROP POLICY IF EXISTS "Super Admin Full Access Analytics" ON public.analytics;
CREATE POLICY "Super Admin Full Access Analytics" ON public.analytics 
  FOR ALL USING (
    public.is_super_admin(auth.uid())
  );

-- 7. Security Definer RPC Function to retrieve detailed user information (for super admin console only)
CREATE OR REPLACE FUNCTION public.get_users_list()
RETURNS TABLE (
  id uuid,
  username text,
  display_name text,
  avatar_url text,
  role text,
  is_banned boolean,
  is_verified boolean,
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
    p.id, u.email
  ORDER BY 
    p.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Grant execution privileges to authenticated role (so admins can call it via supabase JS client)
GRANT EXECUTE ON FUNCTION public.get_users_list() TO authenticated;
