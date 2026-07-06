'use client';

import { EMBED_FRAME_CONFIG } from '../lib/embed-types';

export default function EmbedFrame({ type, src, title = 'Embed', className = '' }) {
  if (!src) return null;

  const config = EMBED_FRAME_CONFIG[type] || { height: 200 };
  const allow =
    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';

  if (config.aspectVideo) {
    return (
      <div className={`aspect-video w-full overflow-hidden ${className}`}>
        <iframe
          src={src}
          title={title}
          className="w-full h-full border-0"
          allow={allow}
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <iframe
      src={src}
      title={title}
      width="100%"
      height={config.height}
      frameBorder="0"
      allow={allow}
      allowFullScreen
      loading="lazy"
      className={`border-0 w-full ${className}`}
    />
  );
}
