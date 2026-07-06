import Link from 'next/link';
import MarketplaceGrid from './MarketplaceGrid';

export default function MarketplaceTeaser() {
  return (
    <section id="marketplace" className="bg-gradient-to-b from-purple-950/60 to-slate-950 py-24 md:py-32 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
            Connect more of you
          </h2>
          <p className="text-slate-400 text-sm md:text-base">
            Bring the best experiences across the internet to one place — your LinkHub.
          </p>
        </div>
        <MarketplaceGrid compact />
        <div className="text-center mt-10">
          <Link
            href="/marketplace"
            className="inline-block text-sm font-semibold text-purple-400 hover:text-purple-300 border border-purple-500/40 px-6 py-2.5 rounded-full transition-all"
          >
            Explore marketplace →
          </Link>
        </div>
      </div>
    </section>
  );
}
