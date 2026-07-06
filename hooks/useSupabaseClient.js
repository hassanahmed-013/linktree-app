'use client';

import { useMemo } from 'react';
import { createClient } from '../lib/supabase/client';

/** Singleton Supabase browser client per component tree. */
export function useSupabaseClient() {
  return useMemo(() => createClient(), []);
}
