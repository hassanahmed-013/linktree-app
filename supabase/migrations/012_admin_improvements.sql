-- Add is_premium to admin users list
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
  is_premium boolean,
  status text,
  email text,
  created_at timestamptz,
  total_links bigint
) AS $$
BEGIN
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
    COALESCE(p.is_premium, false),
    p.status,
    u.email::text,
    p.created_at,
    COALESCE(COUNT(l.id), 0)::bigint AS total_links
  FROM public.profiles p
  JOIN auth.users u ON p.id = u.id
  LEFT JOIN public.links l ON p.id = l.profile_id
  GROUP BY p.id, u.email, p.status
  ORDER BY p.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.get_users_list() TO authenticated;

-- Super admin may delete users (cascades profile via FK)
CREATE OR REPLACE FUNCTION public.admin_delete_user(target_user_id uuid)
RETURNS void AS $$
BEGIN
  IF NOT public.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Access Denied: Only super admins can delete users.';
  END IF;
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot delete your own account from the admin panel.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = target_user_id AND role = 'super_admin') THEN
    RAISE EXCEPTION 'Cannot delete a super admin account.';
  END IF;
  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.admin_delete_user(uuid) TO authenticated;
