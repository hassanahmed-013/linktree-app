import type { SupabaseClient } from '@supabase/supabase-js';
import type { PageDocument, PageDocumentRow } from '../types/document';
import { createStarterDocument } from '../registry/defaults';

const TABLE = 'profile_documents';

export async function loadPageDocument(
  supabase: SupabaseClient,
  profileId: string,
  username: string
): Promise<PageDocumentRow | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('profile_id', profileId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as PageDocumentRow | null;
}

export async function getOrCreatePageDocument(
  supabase: SupabaseClient,
  profileId: string,
  username: string
): Promise<PageDocumentRow> {
  const existing = await loadPageDocument(supabase, profileId, username);
  if (existing) return existing;

  const starter = createStarterDocument(username);

  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      profile_id: profileId,
      username,
      document: starter,
      schema_version: 1,
      document_version: 1,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as PageDocumentRow;
}

export async function savePageDocument(
  supabase: SupabaseClient,
  documentId: string,
  document: PageDocument,
  currentVersion: number
): Promise<{ document_version: number; updated_at: string }> {
  const nextVersion = currentVersion + 1;

  const { data, error } = await supabase
    .from(TABLE)
    .update({
      document,
      document_version: nextVersion,
      updated_at: new Date().toISOString(),
    })
    .eq('id', documentId)
    .eq('document_version', currentVersion)
    .select('document_version, updated_at')
    .maybeSingle();

  if (error) throw new Error(error.message);

  // Optimistic concurrency conflict — caller should refetch
  if (!data) {
    throw new Error('CONFLICT');
  }

  return data;
}

export async function publishPageDocument(
  supabase: SupabaseClient,
  documentId: string,
  document: PageDocument
): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .update({
      is_published: true,
      published_document: document,
      updated_at: new Date().toISOString(),
    })
    .eq('id', documentId);

  if (error) throw new Error(error.message);
}
