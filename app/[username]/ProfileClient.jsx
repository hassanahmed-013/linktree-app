"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { QRCodeCanvas } from 'qrcode.react';
import { getProfileUrl, isLikelyLocalUrl } from '../../lib/profile-url';
import { downloadQrAsPng } from '../../lib/qr-download';
import { getTheme } from '../../lib/themes';
import { resolveProfileAppearance, getButtonAppearance, ensureLinkPositions, getFreeLayoutMinHeight, parseThemeSettings } from '../../lib/theme-settings';
import { getEmbedSrc } from '../../lib/utils';
import { isEmbedType } from '../../lib/embed-types';
import EmbedFrame from '../../components/EmbedFrame';
import { useProfileViewTracking } from '../../hooks/useProfileViewTracking';
import { generateBrowserFingerprint } from '../../lib/analytics-client';
import LinkIcon from '../../components/LinkIcon';
import ProfileSkeleton from '../../components/ProfileSkeleton';
import {
  Instagram,
  Github,
  Linkedin,
  Twitter,
  Youtube,
  Share2,
  Copy,
  Check,
  QrCode,
  ExternalLink,
  CheckCircle,
  Flag,
  X,
  Mail,
  Download,
} from 'lucide-react';

const listVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

export default function ProfileClient({
  profile,
  profileId,
  links,
  socialLinks,
  activeTemplate,
  trackViews = true,
}) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [profileUrl, setProfileUrl] = useState('');
  
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Spam');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (profile?.username) {
      setProfileUrl(getProfileUrl(profile.username));
    }
  }, [profile?.username]);

  // Count a view only after the page is visible for 2s (not owner, not prefetch, 24h dedup)
  useProfileViewTracking({
    username: profile?.username,
    profileId: profileId || profile?.id,
    enabled: trackViews && mounted && !!profile?.username && !!(profileId || profile?.id),
  });

  const handleSendReport = async (e) => {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      const res = await fetch('/api/report-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reported_username: profile.username,
          reason: reportReason,
          details: reportDetails.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit report');

      toast.success('Report submitted successfully. Thank you for keeping our platform safe!');
      setShowReportModal(false);
      setReportDetails('');
    } catch (err) {
      toast.error(err.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmittingReport(false);
    }
  };

  const resolveCurrentTheme = () => {
    const customColors = profile.theme?.trim().startsWith('{') ? getTheme(profile.theme) : null;
    return resolveProfileAppearance({
      themeStr: profile.theme,
      activeTemplate,
      customColors,
      themeSettings: parseThemeSettings(profile.theme_settings),
      buttonStyle: profile.button_style,
    });
  };

  const currentTheme = resolveCurrentTheme();

  const getAvatarClass = () => currentTheme.avatarRadius || 'rounded-full';

  const getButtonStyleClass = () => {
    if (currentTheme.buttonRadius) return currentTheme.buttonRadius;
    if (activeTemplate?.button_class) return activeTemplate.button_class;
    switch (profile.button_style) {
      case 'square':
        return 'rounded-none';
      case 'soft':
        return 'rounded-xl';
      case 'rounded':
      default:
        return 'rounded-full';
    }
  };

  const linkMotionProps = (index) => {
    if (currentTheme.animation === 'slide') {
      return { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, transition: { delay: index * 0.06 } };
    }
    if (currentTheme.animation === 'fade') {
      return { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.06 } };
    }
    return {};
  };

  const isFreeLayout = currentTheme.layoutMode === 'free';
  const buttonLinks = links.filter((l) => !isEmbedType(l.type));
  const embedLinks = links.filter((l) => isEmbedType(l.type));
  const freeLinkPositions = ensureLinkPositions(buttonLinks.map((l) => l.id), currentTheme.linkPositions);

  const renderEmbedLink = (link) => {
    if (!isEmbedType(link.type)) return null;

    const parent = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    const embedSrc = getEmbedSrc(link.type, link.url, { parent });
    if (!embedSrc) return null;

    return (
      <motion.div key={link.id} variants={itemVariants} className="w-full space-y-1">
        <div className="text-xs opacity-75 font-semibold px-2">{link.title}</div>
        <div className="w-full overflow-hidden rounded-2xl border border-current/10 shadow-md">
          <EmbedFrame type={link.type} src={embedSrc} title={link.title} />
        </div>
      </motion.div>
    );
  };

  const renderLinkButton = (link, index, { free = false } = {}) => {
    const isFeatured = link.is_featured || link.type === 'featured';
    const buttonStyle = getButtonAppearance(currentTheme, isFeatured);
    const pos = freeLinkPositions[link.id];
    const wrapperStyle = free && pos
      ? {
          position: 'absolute',
          left: `${pos.x}%`,
          top: `${pos.y}%`,
          width: `${pos.w}%`,
        }
      : undefined;

    return (
      <motion.div
        key={link.id}
        variants={itemVariants}
        {...linkMotionProps(index)}
        className={free ? 'absolute z-10' : ''}
        style={wrapperStyle}
      >
        <motion.button
          onClick={() => openLink(link)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={`w-full py-4 px-6 flex items-center justify-between text-base font-semibold ${getButtonStyleClass()} ${
            isFeatured ? 'ring-2 ring-indigo-500/30' : ''
          }`}
          style={buttonStyle}
        >
          <div className="flex-1 flex items-center justify-center gap-2 pr-4">
            {link.icon && <LinkIcon name={link.icon} size={18} style={{ color: buttonStyle.color }} />}
            {link.title}
          </div>
          <ExternalLink size={16} className="opacity-70 shrink-0" />
        </motion.button>
      </motion.div>
    );
  };

  const trackLinkClick = (linkId) => {
    const payload = JSON.stringify({
      linkId,
      fingerprint: generateBrowserFingerprint(),
      referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track-click', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/track-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  };

  const openLink = (link) => {
    trackLinkClick(link.id);
    if (link.open_new_tab !== false) {
      window.open(link.url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = link.url;
    }
  };

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success('Link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Something went wrong, please try again.');
    }
  };

  const renderSocialIcon = (platform, url) => {
    const iconProps = { size: 22, className: 'hover:scale-110 transition-transform duration-200 cursor-pointer' };

    switch (platform.toLowerCase()) {
      case 'instagram':
        return <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: currentTheme.text }}><Instagram {...iconProps} /></a>;
      case 'github':
        return <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: currentTheme.text }}><Github {...iconProps} /></a>;
      case 'linkedin':
        return <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: currentTheme.text }}><Linkedin {...iconProps} /></a>;
      case 'twitter':
        return <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: currentTheme.text }}><Twitter {...iconProps} /></a>;
      case 'youtube':
        return <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: currentTheme.text }}><Youtube {...iconProps} /></a>;
      default:
        return null;
    }
  };

  if (!mounted) {
    return <ProfileSkeleton />;
  }

  return (
    <div
      className="min-h-screen transition-colors duration-300 flex flex-col items-center justify-between py-12 px-4"
      style={{ background: currentTheme.bg, color: currentTheme.text, fontFamily: currentTheme.fontFamily }}
    >
      <div className="w-full max-w-md flex justify-end gap-3 mb-6">
        <motion.button
          onClick={handleCopyLink}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
          className="p-2.5 rounded-full backdrop-blur-md bg-white/10 hover:bg-white/20 border border-current/10 btn-polish"
          title="Copy profile link"
        >
          {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
        </motion.button>
        <motion.button
          onClick={() => setShowQR(!showQR)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.2 }}
          className="p-2.5 rounded-full backdrop-blur-md bg-white/10 hover:bg-white/20 border border-current/10 btn-polish"
          title="Show QR Code"
        >
          <QrCode size={18} />
        </motion.button>
      </div>

      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowQR(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-xs w-full text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-white text-lg">Scan QR Code</h3>
            <p className="text-slate-400 text-xs">Scan to view this Linktree profile on your mobile device.</p>
            <div id="profile-qr-code" className="flex justify-center p-3 bg-white rounded-2xl w-fit mx-auto shadow-inner">
              {profileUrl && <QRCodeCanvas value={profileUrl} size={160} />}
            </div>
            <p className="text-xs text-slate-500 break-all px-2">{profileUrl}</p>
            {isLikelyLocalUrl(profileUrl) && (
              <p className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-2 text-left">
                This QR points to localhost, so phones cannot open it. Set `NEXT_PUBLIC_SITE_URL` to your live domain.
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                const ok = downloadQrAsPng('profile-qr-code', `${profile.username}-qrcode.png`);
                if (ok) toast.success('QR code downloaded as PNG.');
                else toast.error('Could not export QR code.');
              }}
              className="w-full py-2 bg-purple-700 hover:bg-purple-600 text-white rounded-xl text-sm font-semibold btn-polish flex items-center justify-center gap-2"
            >
              <Download size={14} /> Download PNG
            </button>
            <button
              onClick={() => setShowQR(false)}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-semibold btn-polish"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}

      <div className="w-full max-w-md flex-1 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`w-24 h-24 ${getAvatarClass()} overflow-hidden border-2 border-current/20 flex items-center justify-center text-3xl font-extrabold uppercase bg-white/10 shadow-lg`}
        >
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.display_name} className="w-full h-full object-cover" />
          ) : (
            profile.display_name ? profile.display_name.slice(0, 2) : profile.username.slice(0, 2)
          )}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="text-xl font-bold mt-4 flex items-center justify-center gap-1.5"
        >
          <span>{profile.display_name || `@${profile.username}`}</span>
          {profile.is_verified && (
            <CheckCircle size={18} className="text-indigo-400 shrink-0" fill="currentColor" />
          )}
        </motion.h1>

        {profile.bio && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="text-sm opacity-80 mt-2 text-center max-w-xs whitespace-pre-wrap"
          >
            {profile.bio}
          </motion.p>
        )}

        {socialLinks.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="flex flex-wrap justify-center gap-5 mt-6 mb-8"
          >
            {socialLinks.map((social) => (
              <div key={social.id}>
                {renderSocialIcon(social.platform, social.url)}
              </div>
            ))}
          </motion.div>
        )}

        {profile.public_email && (
          <motion.a
            href={`mailto:${encodeURIComponent(profile.public_email)}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.18 }}
            className={`w-full max-w-md py-4 px-6 flex items-center justify-center gap-2 text-base font-semibold shadow-md mb-4 ${getButtonStyleClass()}`}
            style={
              currentTheme.glass
                ? {
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    backdropFilter: 'blur(12px)',
                  }
                : currentTheme.neon
                ? {
                    backgroundColor: '#000000',
                    color: '#00ffcc',
                    border: '2px solid #00ffcc',
                    boxShadow: '0 0 12px rgba(0, 255, 204, 0.4)',
                  }
                : {
                    backgroundColor: currentTheme.button,
                    color: currentTheme.buttonText,
                  }
            }
          >
            <Mail size={18} className="shrink-0" />
            Email Me
          </motion.a>
        )}

        <motion.div
          className={`w-full mt-4 ${isFreeLayout ? '' : 'space-y-4'}`}
          variants={listVariants}
          initial="hidden"
          animate="show"
        >
          {links.length === 0 ? (
            <div className="text-center py-10 opacity-60 text-sm">
              No links shared yet.
            </div>
          ) : isFreeLayout ? (
            <>
              <div
                className="relative w-full"
                style={{ minHeight: getFreeLayoutMinHeight(freeLinkPositions) }}
              >
                {buttonLinks.map((link, index) => renderLinkButton(link, index, { free: true }))}
              </div>
              {embedLinks.length > 0 && (
                <div className="w-full space-y-4 mt-6">
                  {embedLinks.map((link) => renderEmbedLink(link))}
                </div>
              )}
            </>
          ) : (
            links.map((link, index) => {
              const embed = renderEmbedLink(link);
              if (embed) return embed;
              return renderLinkButton(link, index);
            })
          )}
        </motion.div>
      </div>

      <footer className="text-center text-xs opacity-60 mt-12 py-2 flex flex-col items-center gap-3 justify-center">
        <div className="flex items-center gap-1">
          <span>Powered by</span>
          <a href="/" className="font-bold hover:underline">Linktree</a>
        </div>
        <button
          onClick={() => setShowReportModal(true)}
          className="text-[10px] text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1 font-semibold bg-slate-900/50 hover:bg-slate-900 border border-slate-800/80 px-2 py-1 rounded-lg"
        >
          <Flag size={10} />
          Report Profile
        </button>
      </footer>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 text-white"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-slate-200">
                <Flag size={14} className="text-red-450" />
                Report Profile @{profile.username}
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSendReport} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Reason for Report</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white input-polish cursor-pointer"
                >
                  <option value="Spam">Spam / Unsolicited Links</option>
                  <option value="Harassment">Harassment / Bullying</option>
                  <option value="Inappropriate Content">Inappropriate / Adult Content</option>
                  <option value="Intellectual Property">Intellectual Property Violation</option>
                  <option value="Other">Other / Illegal Activity</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Additional Details</label>
                <textarea
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  required
                  rows={4}
                  placeholder="Describe the issue in detail..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs input-polish text-white resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-750 text-slate-350 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-650 hover:bg-red-600 text-white transition-colors flex items-center gap-1.5"
                >
                  {submittingReport ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
