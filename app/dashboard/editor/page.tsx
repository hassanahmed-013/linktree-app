import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getAuthenticatedProfile } from '@/lib/profile';
import { getOrCreatePageDocument } from '@/src/modules/page-builder/services/page-document.service';
import type { PageDocument } from '@/src/modules/page-builder/types/document';
import EditorPageClient from './EditorPageClient';

export const dynamic = 'force-dynamic';

export default async function PageEditorRoute() {
  const supabase = createClient();
  const { user, profile } = await getAuthenticatedProfile(supabase);

  if (!user) redirect('/login?redirect=/dashboard/editor');
  if (!profile) redirect('/dashboard');

  let row;
  try {
    row = await getOrCreatePageDocument(supabase, profile.id, profile.username);
  } catch {
    redirect('/dashboard?error=page_builder_unavailable');
  }

  return (
    <EditorPageClient
      documentId={row.id}
      profileId={row.profile_id}
      username={row.username}
      document={row.document as PageDocument}
      documentVersion={row.document_version}
    />
  );
}
