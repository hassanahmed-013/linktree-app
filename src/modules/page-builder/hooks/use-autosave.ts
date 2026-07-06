'use client';

import { useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { usePageBuilderStore } from '../store/page-builder-store';
import { savePageDocument } from '../services/page-document.service';

const AUTOSAVE_MS = 2000;

/**
 * Debounced autosave — persists JSON document every 2 seconds when dirty.
 */
export function useAutosave() {
  const supabase = createClient();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const documentId = usePageBuilderStore((s) => s.documentId);
  const document = usePageBuilderStore((s) => s.document);
  const remoteVersion = usePageBuilderStore((s) => s.remoteVersion);
  const isDirty = usePageBuilderStore((s) => s.isDirty);
  const markClean = usePageBuilderStore((s) => s.markClean);
  const setSaving = usePageBuilderStore((s) => s.setSaving);
  const setSaveError = usePageBuilderStore((s) => s.setSaveError);

  useEffect(() => {
    if (!documentId || !isDirty) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      setSaving(true);
      try {
        const result = await savePageDocument(supabase, documentId, document, remoteVersion);
        usePageBuilderStore.setState({ remoteVersion: result.document_version });
        markClean(result.updated_at);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Save failed';
        if (message === 'CONFLICT') {
          setSaveError('Remote changes detected — refresh to sync.');
        } else {
          setSaveError(message);
        }
      }
    }, AUTOSAVE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [document, documentId, isDirty, remoteVersion, markClean, setSaving, setSaveError, supabase]);
}
