-- Extend link types for additional social media embeds
ALTER TABLE public.links DROP CONSTRAINT IF EXISTS link_type_check;

ALTER TABLE public.links
  ADD CONSTRAINT link_type_check
  CHECK (type IN (
    'link',
    'youtube',
    'spotify',
    'featured',
    'tiktok',
    'soundcloud',
    'twitch',
    'twitter'
  ));
