'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useSupabaseClient } from './useSupabaseClient';

/**
 * Live analytics state + realtime subscription for the dashboard.
 */
export function useProfileAnalytics(profile, initialAnalytics = []) {
  const supabase = useSupabaseClient();

  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [viewCount, setViewCount] = useState(profile.view_count || 0);
  const [uniqueVisitorCount, setUniqueVisitorCount] = useState(profile.unique_visitor_count || 0);
  const [clickCount, setClickCount] = useState(profile.click_count || 0);
  const [uniqueClickCount, setUniqueClickCount] = useState(profile.unique_click_count || 0);

  useEffect(() => {
    const analyticsChannel = supabase
      .channel(`analytics-realtime-${profile.username}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'analytics', filter: `username=eq.${profile.username}` },
        (payload) => {
          if (!payload.new) return;

          setAnalytics((prev) => [...prev, payload.new]);

          const isClick = payload.new.event_type === 'click';
          if (payload.new.event_type === 'view' || isClick) {
            toast.success(
              isClick ? 'Link click registered!' : 'Profile view registered!',
              { icon: isClick ? '🖱️' : '👁️', id: 'analytics-update' }
            );
          }
        }
      )
      .subscribe();

    const profileChannel = supabase
      .channel(`profile-counts-${profile.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${profile.id}` },
        (payload) => {
          if (!payload.new) return;
          if (typeof payload.new.view_count === 'number') {
            setViewCount(payload.new.view_count);
          }
          if (typeof payload.new.unique_visitor_count === 'number') {
            setUniqueVisitorCount(payload.new.unique_visitor_count);
          }
          if (typeof payload.new.click_count === 'number') {
            setClickCount(payload.new.click_count);
          }
          if (typeof payload.new.unique_click_count === 'number') {
            setUniqueClickCount(payload.new.unique_click_count);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(analyticsChannel);
      supabase.removeChannel(profileChannel);
    };
  }, [profile.username, profile.id, supabase]);

  return {
    analytics,
    setAnalytics,
    viewCount,
    uniqueVisitorCount,
    clickCount,
    uniqueClickCount,
  };
}
