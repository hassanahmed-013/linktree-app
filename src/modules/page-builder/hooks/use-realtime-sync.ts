'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { usePageBuilderStore } from '../store/page-builder-store';
import type { PageDocument } from '../types/document';

/**
 * Subscribes to Supabase Realtime for cross-session document sync.
 * Skips remote updates while local edits are unsaved (isDirty).
 */
export function useRealtimeSync() {
  const supabase = createClient();
  const documentId = usePageBuilderStore((s) => s.documentId);
  const applyRemote = usePageBuilderStore((s) => s.applyRemoteDocument);
  const setLive = usePageBuilderStore((s) => s.setLive);

  useEffect(() => {
    if (!documentId) return;

    const channel = supabase
      .channel(`page-doc-${documentId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profile_documents',
          filter: `id=eq.${documentId}`,
        },
        (payload) => {
          const row = payload.new as {
            document: PageDocument;
            document_version: number;
          };
          if (row?.document) {
            applyRemote(row.document, row.document_version);
          }
        }
      )
      .subscribe((status) => setLive(status === 'SUBSCRIBED'));

    return () => {
      supabase.removeChannel(channel);
    };
  }, [documentId, applyRemote, setLive, supabase]);
}
