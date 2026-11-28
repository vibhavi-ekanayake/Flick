'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Peer } from '../types';
import {
  Laptop,
  Smartphone,
  Tablet,
  Monitor,
  UploadCloud,
  Pencil,
  Send,
} from 'lucide-react';

interface PeerNodeProps {
  peer: Peer;
  isSelf?: boolean;
  position?: { x: number; y: number };
  onSendFile?: (file: File, peerId: string) => void;
  onOpenRenameModal?: () => void;
}

export const PeerNode: React.FC<PeerNodeProps> = ({
  peer,
  isSelf = false,
  position = { x: 0, y: 0 },
  onSendFile,
  onOpenRenameModal,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getDeviceIcon = () => {
    const iconCls = 'w-6 h-6 sm:w-7 sm:h-7 text-white/95';
    switch (peer.deviceType) {
      case 'mobile':
        return <Smartphone className={iconCls} />;
      case 'tablet':
        return <Tablet className={iconCls} />;
      default:
        if (peer.os === 'windows') return <Monitor className={iconCls} />;
        return <Laptop className={iconCls} />;
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (isSelf) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (isSelf) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (isSelf) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0 && onSendFile) {
      const file = e.dataTransfer.files[0];
      onSendFile(file, peer.id);
    }
  };

  const handleClick = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isSelf) {
      onOpenRenameModal?.();
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0 && onSendFile) {
      const file = e.target.files[0];
      onSendFile(file, peer.id);
      e.target.value = '';
    }
  };

  const accentColor = peer.color || '#00E5FF';

  return (
    <motion.div
      className="relative flex flex-col items-center justify-center select-none pointer-events-auto"
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: isDragOver ? 1.2 : 1,
        opacity: 1,
        x: position.x,
        y: position.y,
      }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 24,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Hidden file input for click/tap-to-share */}
      {!isSelf && (
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileInputChange}
          multiple={false}
        />
      )}

      {/* Target Glow Halo when dragging file over node */}
      {isDragOver && (
        <motion.div
          className="absolute -inset-4 rounded-full border-2 border-dashed border-cyan-400 bg-cyan-400/20 shadow-node-hover pointer-events-none"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1.15, opacity: 1 }}
          transition={{ repeat: Infinity, duration: 1.2, repeatType: 'reverse' }}
        />
      )}

      {/* Subtle Expanding Sonar Ring on Self Node */}
      {isSelf && (
        <span className="absolute w-[84px] h-[84px] sm:w-28 sm:h-28 rounded-full border border-cyan-400/30 animate-ping [animation-duration:3.2s] pointer-events-none" />
      )}

      {/* Glowing Orb Backdrop */}
      <div
        className="absolute -inset-2 rounded-full opacity-55 blur-xl pointer-events-none transition-all duration-500"
        style={{
          background: `radial-gradient(circle, ${isSelf ? '#00E5FF' : accentColor} 0%, transparent 70%)`,
          transform: isHovered || isDragOver ? 'scale(1.38)' : 'scale(1)',
        }}
      />

      {/* The Central Orb Node */}
      <button
        type="button"
        onClick={handleClick}
        className={`relative z-20 w-[72px] h-[72px] sm:w-24 sm:h-24 rounded-full glass-node flex flex-col items-center justify-center cursor-pointer transition-all duration-300 pointer-events-auto active:scale-95 ${
          isDragOver
            ? 'border-cyan-400 shadow-[0_0_40px_rgba(0,229,255,0.6)] scale-110'
            : isHovered
            ? 'border-white/40 shadow-node-hover scale-105'
            : 'border-white/20'
        }`}
        style={{
          borderColor: isDragOver ? '#00E5FF' : isHovered ? accentColor : undefined,
        }}
        title={isSelf ? 'Tap to rename your device' : `Tap to send file to ${peer.name}`}
      >
        {isDragOver ? (
          <UploadCloud className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-300 animate-bounce" />
        ) : (
          <div className="flex flex-col items-center justify-center">
            {getDeviceIcon()}
            {isSelf && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 mt-1">
                You
              </span>
            )}
          </div>
        )}

        {/* Status dot */}
        <span
          className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 w-3 h-3 rounded-full border-2 border-[#060913]"
          style={{ backgroundColor: isSelf ? '#00E5FF' : '#38BDF8' }}
        />
      </button>

      {/* Device Info & Nickname */}
      <div className="relative z-30 mt-2.5 flex flex-col items-center text-center max-w-[136px] sm:max-w-[175px]">
        {isSelf ? (
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenRenameModal?.();
              }}
              className="relative z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 hover:border-cyan-400 text-white transition group cursor-pointer shadow-md pointer-events-auto"
              title="Tap to rename device"
            >
              <span className="text-xs sm:text-sm font-semibold truncate max-w-[100px] sm:max-w-[130px]">
                {peer.name}
              </span>
              <Pencil className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400 group-hover:scale-110 transition shrink-0" />
            </button>
            <span className="text-[10px] text-white/40 mt-1 pointer-events-none hidden sm:inline">
              Click to rename
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleClick}
            className="flex flex-col items-center group active:scale-95 transition"
          >
            <span className="text-xs sm:text-sm font-semibold text-white/95 truncate max-w-[130px] sm:max-w-[165px] tracking-tight group-hover:text-white">
              {peer.name}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-300/60">
                {peer.os !== 'unknown' ? peer.os : peer.deviceType}
              </span>
            </div>

            {/* Mobile: Always show subtle Tap pill; Desktop: Show on hover */}
            <span className="sm:hidden mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-300 bg-cyan-500/15 px-2 py-0.5 rounded-full border border-cyan-400/25">
              <Send className="w-2.5 h-2.5" />
              Tap to send
            </span>
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : -4 }}
              className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-cyan-300 mt-1 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/10 pointer-events-none"
            >
              Drop or click
            </motion.div>
          </button>
        )}
      </div>
    </motion.div>
  );
};
