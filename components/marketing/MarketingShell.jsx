import SiteNavbar from './SiteNavbar';
import LandingFooter from './LandingFooter';

export default function MarketingShell({ children, isLoggedIn }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-purple-600 selection:text-white">
      <SiteNavbar isLoggedIn={isLoggedIn} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-20">{children}</main>
      <LandingFooter />
    </div>
  );
}
