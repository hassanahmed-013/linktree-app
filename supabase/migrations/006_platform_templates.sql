-- 1. Create platform_templates table
CREATE TABLE IF NOT EXISTS public.platform_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL,
    background_css text NOT NULL,        -- Stores background gradient/color style strings
    text_color text NOT NULL,            -- Stores text hexadecimal color
    button_class text NOT NULL,          -- Stores CSS border/radius style names (e.g., 'rounded-full', 'rounded-none')
    is_premium boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

-- 2. Enable Row Level Security
ALTER TABLE public.platform_templates ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS Policies
DROP POLICY IF EXISTS "Allow public read access to platform_templates" ON public.platform_templates;
CREATE POLICY "Allow public read access to platform_templates" ON public.platform_templates
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Super admin full access to platform_templates" ON public.platform_templates;
CREATE POLICY "Super admin full access to platform_templates" ON public.platform_templates
  FOR ALL USING (public.is_super_admin(auth.uid()));

-- 4. Seed default template presets
INSERT INTO public.platform_templates (name, background_css, text_color, button_class, is_premium)
VALUES 
  ('Minimalist Pearl', '#ffffff', '#111111', 'rounded-full', false),
  ('Frosted Glassmorphism', 'linear-gradient(135deg, #090d16 0%, #110d29 100%)', '#ffffff', 'rounded-xl', true),
  ('Neon Dark Matrix', '#09090b', '#ffffff', 'rounded-none', true),
  ('Midnight Velvet', '#0f172a', '#f1f5f9', 'rounded-xl', false),
  ('Amber Sunset', '#fff7ed', '#431407', 'rounded-full', false),
  ('Emerald Forest', '#f0fdf4', '#14532d', 'rounded-full', false),
  ('Ocean Sapphire', '#eff6ff', '#1e3a5f', 'rounded-full', false)
ON CONFLICT (name) DO UPDATE 
SET background_css = EXCLUDED.background_css,
    text_color = EXCLUDED.text_color,
    button_class = EXCLUDED.button_class,
    is_premium = EXCLUDED.is_premium;
