'use client';

import { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { X, Copy, Check, QrCode, ExternalLink, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { getProfileUrl } from '../lib/profile-url';
import { downloadQrAsPng } from '../lib/qr-download';

export default function ShareModal({ username, onClose }) {
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState('share');
  const [profileUrl, setProfileUrl] = useState('');

  useEffect(() => {
    setProfileUrl(getProfileUrl(username));
  }, [username]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      toast.success('Link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy.');
    }
  };

  const handleDownloadQR = () => {
    const ok = downloadQrAsPng('share-modal-qr', `${username}-qrcode.png`);
    if (ok) {
      toast.success('QR code downloaded as PNG.');
    } else {
      toast.error('Could not export QR code.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold text-base">Share your page</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex bg-slate-800 rounded-xl p-1 mb-5 gap-1">
          <button
            onClick={() => setTab('share')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              tab === 'share' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Copy Link
          </button>
          <button
            onClick={() => setTab('qr')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              tab === 'qr' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            QR Code
          </button>
        </div>

        {tab === 'share' && (
          <div className="space-y-4">
            <p className="text-slate-400 text-xs">Your public Linktree URL — share it anywhere.</p>
            <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5">
              <span className="text-slate-300 text-sm truncate flex-1">{profileUrl}</span>
              <button
                onClick={handleCopy}
                className="shrink-0 text-slate-400 hover:text-white transition-colors"
              >
                {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
              </button>
            </div>
            <a
              href={`/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <ExternalLink size={14} /> View Live Page
            </a>
          </div>
        )}

        {tab === 'qr' && (
          <div className="space-y-4 text-center">
            <p className="text-slate-400 text-xs">Scan to open your profile on any device.</p>
            <div id="share-modal-qr" className="flex justify-center bg-white p-4 rounded-xl mx-auto w-fit">
              {profileUrl && (
                <QRCodeCanvas
                  value={profileUrl}
                  size={172}
                  bgColor="#ffffff"
                  fgColor="#0f172a"
                  level="H"
                  includeMargin={false}
                />
              )}
            </div>
            <p className="text-xs text-slate-500 break-all">{profileUrl}</p>
            <button
              onClick={handleDownloadQR}
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-purple-700 hover:bg-purple-600 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              <Download size={14} /> Download PNG
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
