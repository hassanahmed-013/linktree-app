'use client';

import { useEffect } from 'react';
import { PageBuilderShell } from '@/src/modules/page-builder/components/editor/PageBuilderShell';
import { usePageBuilderStore } from '@/src/modules/page-builder/store/page-builder-store';
import type { PageDocument } from '@/src/modules/page-builder/types/document';

export interface EditorPageClientProps {
  documentId: string;
  profileId: string;
  username: string;
  document: PageDocument;
  documentVersion: number;
}

export default function EditorPageClient(props: EditorPageClientProps) {
  const init = usePageBuilderStore((s) => s.init);

  useEffect(() => {
    init({
      documentId: props.documentId,
      profileId: props.profileId,
      username: props.username,
      document: props.document,
      remoteVersion: props.documentVersion,
    });
  }, [init, props]);

  return (
    <PageBuilderShell
      documentId={props.documentId}
      profileId={props.profileId}
      username={props.username}
    />
  );
}
