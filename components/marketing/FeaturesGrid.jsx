'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { Link2, Share2, BarChart2, Palette, QrCode, X, ArrowRight, Shield, Activity } from 'lucide-react';
import { getProfileUrl, isLikelyLocalUrl } from '../../lib/profile-url';

const FEATURES = [
  {
    id: 'links',
    icon: Link2,
    title: 'Dynamic Links',
    description: 'Configure, edit, and redirect your link destinations on the fly with live dashboard updates.',
    href: '/dashboard#links',
    cta: 'Manage links',
  },
  {
    id: 'security',
    icon: Shield,
    title: 'Advanced Security Moderation',
    description: 'Secure, real-time verification status controls, domain blacklisting, and community abuse guards.',
    href: '/settings',
    cta: 'Learn more',
  },
  {
    id: 'performance',
    icon: Activity,
    title: 'Real-Time Performance Stats',
    description: 'Live profile view trackers and link click computations featuring optimized Platform CTR aggregates.',
    href: '/dashboard#analytics',
    cta: 'View analytics',
  },
  {
    id: 'themes',
    icon: Palette,
    title: 'Custom Themes',
    description: 'Dress your profile in preset presets like Midnight, sunset, Neon, and Glassmorphism.',
    href: '/dashboard#design',
    cta: 'Pick a theme',
  },
  {
    id: 'qr',
    icon: QrCode,
    title: 'QR Code Sharing',
    description: 'Generate and download custom SVG QR codes to bridge the gap between physical and digital.',
    href: null,
    cta: 'Get QR code',
  },
];

export default function FeaturesGrid({ isLoggedIn, username }) {
  const router = useRouter();
  const [qrOpen, setQrOpen] = useState(false);
  const [profileUrl, setProfileUrl] = useState('');

  useEffect(() => {
    if (username) {
      setProfileUrl(getProfileUrl(username));
    }
  }, [username]);

  const handleCardClick = (feature) => {
    if (feature.id === 'qr') {
      if (!isLoggedIn) { router.push('/register'); return; }
      setQrOpen(true);
      return;
    }
    if (!isLoggedIn) { router.push('/register'); return; }
    router.push(feature.href);
  };

  const handleDownloadQR = () => {
    const container = document.getElementById('features-qr-svg');
    const svg = container?.querySelector('svg');
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([serialized], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${username || 'linktree'}-qrcode.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <section id="features" className="bg-[#0d0d1a] py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">

          <div className="text-center mb-14 space-y-3">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Everything you need, in one link
            </h2>
            <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto">
              All the tools to share your content, grow your audience, and track what&apos;s working.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <button
                  key={feature.id}
                  onClick={() => handleCardClick(feature)}
                  className="text-left bg-[#13132b] border border-white/5 rounded-2xl p-7 hover:border-purple-700/40 hover:bg-[#16163a] transition-all duration-300 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  <div className="w-11 h-11 bg-purple-900/40 rounded-xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                    <Icon size={20} className="text-purple-400" />
                  </div>
                  <h3 className="text-white font-bold text-base mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4">{feature.description}</p>
                  <span className="inline-flex items-center gap-1.5 text-purple-400 text-xs font-semibold group-hover:gap-2.5 transition-all">
                    {isLoggedIn ? feature.cta : 'Get started'} <ArrowRight size={13} />
                  </span>
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* QR Code Modal */}
      {qrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={() => setQrOpen(false)}
        >
          <div
            className="bg-[#13132b] border border-white/10 rounded-2xl p-8 max-w-sm w-full text-center space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-white font-bold text-lg">Your QR Code</h3>
              <button
                onClick={() => setQrOpen(false)}
                className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-slate-400 text-sm">Scan to open your profile on any device.</p>
            <div id="features-qr-svg" className="flex justify-center bg-white p-4 rounded-xl">
              <QRCodeSVG
                value={profileUrl || window.location.origin}
                size={180}
                bgColor="#ffffff"
                fgColor="#0d0d1a"
                level="H"
                includeMargin={false}
              />
            </div>
            <p className="text-xs text-slate-500 break-all">{profileUrl}</p>
            {isLikelyLocalUrl(profileUrl) && (
              <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-2 text-left">
                This QR points to localhost. Set `NEXT_PUBLIC_SITE_URL` to your public domain so mobile scan works.
              </p>
            )}
            <button
              onClick={handleDownloadQR}
              className="inline-flex items-center gap-2 bg-purple-700 hover:bg-purple-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors w-full justify-center"
            >
              <QrCode size={14} /> Download QR Code
            </button>
          </div>
        </div>
      )}
    </>
  );
}

