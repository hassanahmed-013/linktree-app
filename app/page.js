import { createClient } from '../lib/supabase/server';
import SiteNavbar from '../components/marketing/SiteNavbar';
import HomeHero from '../components/marketing/HomeHero';
import ScrollReveal from '../components/marketing/ScrollReveal';
import TemplatesPreviewStrip from '../components/marketing/TemplatesPreviewStrip';
import MarketplaceTeaser from '../components/marketing/MarketplaceTeaser';
import PricingCards from '../components/marketing/PricingCards';
import LandingFooter from '../components/marketing/LandingFooter';
import FeaturesGrid from '../components/marketing/FeaturesGrid';
import ProductFeatures from '../components/marketing/ProductFeatures';
import { loadPublicTemplates } from '../lib/platform-templates';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let isLoggedIn = false;
  let username = null;
  let role = 'user';
  let userIsPremium = false;
  let templates = [];

  try {
    const supabase = createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    isLoggedIn = !!user && !authError;

    if (isLoggedIn) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('username, role, is_premium')
        .eq('id', user.id)
        .single();
      username = profileData?.username || null;
      role = profileData?.role || 'user';
      userIsPremium = profileData?.is_premium === true;
    }

    templates = await loadPublicTemplates(supabase);
  } catch (err) {
    console.error('[home] Supabase unreachable:', err?.cause?.code || err?.message || err);
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 selection:bg-purple-600 selection:text-white">
      
      <SiteNavbar isLoggedIn={isLoggedIn} />

      <HomeHero isLoggedIn={isLoggedIn} role={role} />

      <FeaturesGrid isLoggedIn={isLoggedIn} username={username} />

      <ScrollReveal>
        <ProductFeatures />
      </ScrollReveal>

      <ScrollReveal>
        <TemplatesPreviewStrip
          isLoggedIn={isLoggedIn}
          userIsPremium={userIsPremium}
          initialTemplates={templates}
        />
      </ScrollReveal>

      <ScrollReveal>
        <MarketplaceTeaser />
      </ScrollReveal>

      <ScrollReveal>
        <section id="pricing" className="bg-slate-950 border-t border-slate-800 py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
              <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                Pick your plan. Make it yours.
              </h2>
              <p className="text-slate-400 text-sm md:text-base">
                Simple pricing with powerful features. Cancel anytime.
              </p>
            </div>
            <PricingCards compact />
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <LandingFooter />
      </ScrollReveal>

    </div>
  );
}
