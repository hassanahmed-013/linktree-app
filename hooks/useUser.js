'use client';

import { useState, useEffect } from 'react';
import { useSupabaseClient } from './useSupabaseClient';

/** Client-side session hook — use in Client Components */
export function useUser() {
  const supabase = useSupabaseClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: current } }) => {
      setUser(current ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  return { user, isLoggedIn: !!user, loading };
}
