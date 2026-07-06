'use client';

import { useState, useEffect } from 'react';
import { useSupabaseClient } from './useSupabaseClient';

/**
 * Live platform-wide metrics for the admin dashboard via Supabase Realtime.
 */
export function usePlatformAnalytics({
  totalViews: initialViews = 0,
  totalClicks: initialClicks = 0,
  totalUsers: initialUsers = 0,
  totalLinks: initialLinks = 0,
  uniqueVisitors: initialUnique = 0,
  visitorHashes = [],
} = {}) {
  const supabase = useSupabaseClient();

  const [totalViews, setTotalViews] = useState(initialViews);
  const [totalClicks, setTotalClicks] = useState(initialClicks);
  const [totalUsers, setTotalUsers] = useState(initialUsers);
  const [totalLinks, setTotalLinks] = useState(initialLinks);
  const [uniqueVisitors, setUniqueVisitors] = useState(initialUnique);
  const [knownHashes, setKnownHashes] = useState(() => new Set(visitorHashes));
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());

  useEffect(() => {
    const channel = supabase
      .channel('admin-platform-metrics')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'analytics' },
        (payload) => {
          if (!payload.new) return;
          setLastUpdated(new Date());

          if (payload.new.event_type === 'view') {
            setTotalViews((prev) => prev + 1);
            if (payload.new.is_unique && payload.new.visitor_hash) {
              setKnownHashes((prev) => {
                if (prev.has(payload.new.visitor_hash)) return prev;
                const next = new Set(prev);
                next.add(payload.new.visitor_hash);
                setUniqueVisitors(next.size);
                return next;
              });
            }
          }

          if (payload.new.event_type === 'click') {
            setTotalClicks((prev) => prev + 1);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'profiles' },
        () => {
          setTotalUsers((prev) => prev + 1);
          setLastUpdated(new Date());
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'links' },
        () => {
          setTotalLinks((prev) => prev + 1);
          setLastUpdated(new Date());
        }
      )
      .subscribe((status) => setIsLive(status === 'SUBSCRIBED'));

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const platformCTR =
    totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(2) : '0.00';

  return {
    totalViews,
    totalClicks,
    totalUsers,
    totalLinks,
    uniqueVisitors,
    platformCTR,
    isLive,
    lastUpdated,
  };
}
