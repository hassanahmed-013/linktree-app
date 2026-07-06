'use client';

import { useEffect, useRef } from 'react';
import { createClient } from '../lib/supabase/client';
import {
  generateBrowserFingerprint,
  getOrCreateVisitorId,
  hasRecentLocalView,
  markRecentLocalView,
  MIN_VISIBLE_MS,
} from '../lib/analytics-client';

/**
 * Records a profile view only when:
 * - Profile is publicly active (enabled by caller)
 * - Visitor is not the profile owner
 * - Page stays visible for MIN_VISIBLE_MS (Page Visibility API)
 * - No local 24h dedup entry exists
 */
export function useProfileViewTracking({
  username,
  profileId,
  enabled = true,
}) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (!enabled || !username || !profileId) return;

    const supabase = createClient();

    let cancelled = false;
    let visibleTimer = null;
    let ownerCheckDone = false;
    let isOwner = false;

    const clearTimer = () => {
      if (visibleTimer) {
        clearTimeout(visibleTimer);
        visibleTimer = null;
      }
    };

    const sendView = async () => {
      if (cancelled || sentRef.current) return;
      if (document.visibilityState !== 'visible') return;
      if (hasRecentLocalView(username)) return;

      if (!ownerCheckDone) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        ownerCheckDone = true;
        isOwner = user?.id === profileId;
      }

      if (isOwner) return;

      sentRef.current = true;

      const payload = JSON.stringify({
        username,
        fingerprint: generateBrowserFingerprint(),
        visitorId: getOrCreateVisitorId(),
      });

      try {
        const res = await fetch('/api/track-view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          credentials: 'include',
          keepalive: true,
        });

        if (!res.ok) return;

        const data = await res.json();
        if (data.counted) {
          markRecentLocalView(username);
        }
      } catch {
        sentRef.current = false;
      }
    };

    const scheduleViewIfVisible = () => {
      clearTimer();
      if (document.visibilityState !== 'visible') return;
      if (hasRecentLocalView(username)) return;

      visibleTimer = setTimeout(() => {
        if (!cancelled && document.visibilityState === 'visible') {
          sendView();
        }
      }, MIN_VISIBLE_MS);
    };

    scheduleViewIfVisible();
    document.addEventListener('visibilitychange', scheduleViewIfVisible);

    return () => {
      cancelled = true;
      clearTimer();
      document.removeEventListener('visibilitychange', scheduleViewIfVisible);
    };
  }, [username, profileId, enabled]);
}
