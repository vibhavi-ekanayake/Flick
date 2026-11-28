'use client';

import React, { useState } from 'react';
import { ETapLogo } from './ETapLogo';
import { Share2, Check, Wifi } from 'lucide-react';

interface TopHeaderProps {
  peerCount: number;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ peerCount }) => {
  const [copied, setCopied] = useState(false);

  const handleShareUrl = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    if (!url) return;

    // Use native mobile share sheet when available, fallback to clipboard
    if (typeof navigator !== 'undefined' && navigator.share && /mobile|android|iphone|ipad/i.test(navigator.userAgent)) {
      try {
        await navigator.share({
          title: 'eTap — Tap • Enjoy',
          text: 'Join my eTap local Wi-Fi room to share files instantly:',
          url,
        });
        return;
      } catch {
        // Fallback to copy if share cancelled or unsupported
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback prompt if clipboard unavailable on non-HTTPS LAN IP
      window.prompt('Open this link on another device on the same Wi-Fi:', url);
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] flex items-center justify-between pointer-events-none">
      {/* Brand Lockup Pill */}
      <div className="glass-pill px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl flex items-center gap-2.5 pointer-events-auto shadow-lg">
        <ETapLogo variant="lockup" size="sm" showTagline={true} />
      </div>

      {/* Right Quick Actions */}
      <div className="flex items-center gap-2 pointer-events-auto">
        <div className="hidden lg:flex items-center gap-1.5 glass-pill px-3 py-2 rounded-full text-[11px] font-medium text-slate-300/80">
          <Wifi className="w-3.5 h-3.5 text-cyan-400" />
          <span>{peerCount > 0 ? `${peerCount} Connected` : 'Local Wi-Fi Ready'}</span>
        </div>

        <button
          type="button"
          onClick={handleShareUrl}
          className="glass-pill px-3 py-2 sm:px-3.5 sm:py-2 rounded-full flex items-center gap-1.5 text-xs font-semibold text-white/90 active:scale-95 transition min-h-[38px]"
          title="Share or copy room link"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-cyan-400 stroke-[2.5]" />
              <span className="text-cyan-300">Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Invite</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
