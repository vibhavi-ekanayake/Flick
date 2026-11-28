'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Peer } from '../types';
import { PeerNode } from './PeerNode';
import { ETapLogo } from './ETapLogo';
import { Laptop, Smartphone, Tablet, Monitor, Send, Sparkles } from 'lucide-react';

interface RadarScreenProps {
  myProfile: Peer;
  peers: Peer[];
  onSendFile: (file: File, peerId: string) => void;
  onOpenRenameModal?: () => void;
}

export const RadarScreen: React.FC<RadarScreenProps> = ({
  myProfile,
  peers,
  onSendFile,
  onOpenRenameModal,
}) => {
  const [viewport, setViewport] = useState({ width: 1024, height: 768 });
  const quickInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    const updateSize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const isMobile = viewport.width < 640;

  // Compute responsive orbital positions for peers around the central radar
  const peerPositions = useMemo(() => {
    const count = peers.length;
    if (count === 0) return [];

    const maxHorizontal = Math.max(92, (viewport.width - (isMobile ? 108 : 220)) / 2);
    const maxVertical = Math.max(92, (viewport.height - (isMobile ? 310 : 250)) / 2);
    const baseRadius = Math.max(
      96,
      Math.min(maxHorizontal, maxVertical, isMobile ? 160 : 228)
    );

    return peers.map((peer, index) => {
      const angle = (2 * Math.PI * index) / count - Math.PI / 2;
      // Stagger alternating peers slightly if crowded on small screens
      const stagger =
        count > 4 && index % 2 === 1 ? (isMobile ? 0.8 : 1.15) : 1;
      const r = baseRadius * stagger;
      const x = Math.round(Math.cos(angle) * r);
      const y = Math.round(Math.sin(angle) * r);
      return { peer, position: { x, y } };
    });
  }, [peers, viewport.width, viewport.height, isMobile]);

  const getQuickDeviceIcon = (peer: Peer) => {
    const cls = 'w-4 h-4 text-cyan-300 shrink-0';
    if (peer.deviceType === 'mobile') return <Smartphone className={cls} />;
    if (peer.deviceType === 'tablet') return <Tablet className={cls} />;
    if (peer.os === 'windows') return <Monitor className={cls} />;
    return <Laptop className={cls} />;
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden flex items-center justify-center bg-[#060913]">
      {/* 1. Ambient eTap Cyan/Blue Mesh Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 sm:top-1/4 sm:left-1/4 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-blue-600/20 rounded-full blur-[110px] sm:blur-[140px] animate-orb-float" />
        <div className="absolute -bottom-24 -right-24 sm:bottom-1/4 sm:right-1/4 w-[300px] sm:w-[460px] h-[300px] sm:h-[460px] bg-cyan-500/15 rounded-full blur-[110px] sm:blur-[140px] animate-orb-float [animation-delay:4s]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[620px] h-[360px] sm:h-[620px] bg-sky-500/10 rounded-full blur-[130px] sm:blur-[160px] animate-pulse-slow" />
      </div>

      {/* 2. Radar Stage (shifted slightly higher on mobile to leave room for bottom dock) */}
      <div className="relative w-full h-full flex items-center justify-center pb-20 sm:pb-0">
        {/* Concentric Responsive Radar Rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-20 sm:pb-0">
          <div className="w-[155px] h-[155px] sm:w-[210px] sm:h-[210px] rounded-full radar-ring animate-pulse-slow opacity-70" />
          <div className="absolute w-[280px] h-[280px] sm:w-[440px] sm:h-[440px] rounded-full radar-ring opacity-50" />
          <div className="absolute w-[410px] h-[410px] sm:w-[680px] sm:h-[680px] rounded-full radar-ring opacity-30" />
          <div className="absolute w-[560px] h-[560px] sm:w-[920px] sm:h-[920px] rounded-full radar-ring opacity-15" />

          {/* Radar Sweeping Scanner Line */}
          <div className="absolute w-[380px] h-[380px] sm:w-[680px] sm:h-[680px] rounded-full pointer-events-none animate-radar-sweep">
            <div className="w-1/2 h-1/2 origin-bottom-right bg-gradient-to-tl from-cyan-400/20 via-blue-500/5 to-transparent rounded-tl-full" />
          </div>
        </div>

        {/* Center Node: Current User */}
        <div className="relative z-40 pointer-events-auto">
          <PeerNode
            peer={myProfile}
            isSelf={true}
            position={{ x: 0, y: 0 }}
            onOpenRenameModal={onOpenRenameModal}
          />
        </div>

        {/* Orbiting Discovered Peers */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30 pb-20 sm:pb-0">
          {peerPositions.map(({ peer, position }) => (
            <div key={peer.id} className="pointer-events-auto">
              <PeerNode
                peer={peer}
                isSelf={false}
                position={position}
                onSendFile={onSendFile}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Mobile Quick-Tap Nearby Devices Strip (when peers exist) */}
      {peers.length > 0 && (
        <div className="sm:hidden fixed bottom-[calc(4.9rem+env(safe-area-inset-bottom))] inset-x-0 z-30 px-3 pointer-events-auto">
          <div className="glass-card rounded-2xl p-2.5 border border-cyan-400/20">
            <div className="flex items-center justify-between px-1.5 mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300/90 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Quick Tap to Share
              </span>
              <span className="text-[10px] text-white/45">{peers.length} online</span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {peers.map((peer) => (
                <div key={`quick-${peer.id}`} className="shrink-0">
                  <input
                    ref={(el) => {
                      quickInputRefs.current[peer.id] = el;
                    }}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        onSendFile(e.target.files[0], peer.id);
                        e.target.value = '';
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => quickInputRefs.current[peer.id]?.click()}
                    className="glass-pill px-3 py-2 rounded-xl flex items-center gap-2 active:scale-95 transition min-h-[40px]"
                  >
                    {getQuickDeviceIcon(peer)}
                    <span className="text-xs font-semibold text-white max-w-[110px] truncate">
                      {peer.name}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-cyan-400/15 text-cyan-300 flex items-center justify-center">
                      <Send className="w-3 h-3" />
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Attractive Empty-State Radar Card (when 0 peers connected) */}
      {peers.length === 0 && (
        <div className="fixed bottom-[calc(5.1rem+env(safe-area-inset-bottom))] sm:bottom-8 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-24px)] max-w-sm pointer-events-none">
          <div className="glass-card px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl sm:rounded-3xl flex items-center gap-3.5 border border-cyan-400/15 shadow-lg">
            <div className="shrink-0 flex items-center justify-center w-11 h-11 rounded-2xl bg-cyan-500/10 border border-cyan-400/20">
              <ETapLogo variant="mark" size="sm" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0 shadow-[0_0_8px_#00e5ff]" />
                <p className="text-xs font-semibold text-white/95 truncate">
                  Scanning for nearby devices...
                </p>
              </div>
              <p className="text-[11px] text-slate-300/65 mt-0.5 leading-snug">
                Open <span className="text-cyan-300 font-semibold">eTap</span> on another phone or PC on the same Wi-Fi to share.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
