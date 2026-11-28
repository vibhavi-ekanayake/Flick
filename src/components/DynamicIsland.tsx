'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileTransfer, PendingSend } from '../types';
import { formatBytes, formatSpeed, formatTimeRemaining } from '../utils/format';
import { ETapLogo } from './ETapLogo';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Check,
  FileText,
  Film,
  Music,
  Image as ImageIcon,
  Archive,
  X,
  Ban,
  Download,
} from 'lucide-react';

interface DynamicIslandProps {
  pendingSend?: PendingSend | null;
  activeTransfer: FileTransfer | null;
  recentCompleted: FileTransfer | null;
  recentCancelled?: FileTransfer | null;
  peerCount: number;
  onCancelTransfer?: (transferId: string) => void;
  onConfirmSendNow?: (transferId: string) => void;
}

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  pendingSend,
  activeTransfer,
  recentCompleted,
  recentCancelled,
  peerCount,
  onCancelTransfer,
  onConfirmSendNow,
}) => {
  const getFileIcon = (fileType: string, fileName: string) => {
    if (fileType.startsWith('image/')) return <ImageIcon className="w-4 h-4 text-pink-400" />;
    if (fileType.startsWith('video/')) return <Film className="w-4 h-4 text-purple-400" />;
    if (fileType.startsWith('audio/')) return <Music className="w-4 h-4 text-amber-400" />;
    if (fileName.endsWith('.zip') || fileName.endsWith('.tar')) return <Archive className="w-4 h-4 text-yellow-400" />;
    return <FileText className="w-4 h-4 text-cyan-400" />;
  };

  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = activeTransfer
    ? circumference - (activeTransfer.progress / 100) * circumference
    : circumference;

  return (
    <div className="fixed top-[calc(4.15rem+env(safe-area-inset-top))] md:top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-auto flex flex-col items-center w-full max-w-[440px] px-3">
      <AnimatePresence mode="wait">
        {/* State 1: Pre-Send Undo Window */}
        {pendingSend ? (
          <motion.div
            key="pending-send"
            layoutId="dynamic-island"
            initial={{ scale: 0.92, opacity: 0, y: -8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="glass-island px-4 py-2.5 sm:px-5 sm:py-3 rounded-[26px] sm:rounded-[32px] w-full flex items-center justify-between gap-2 shadow-island-glow border border-amber-400/30"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-white truncate text-xs">{pendingSend.file.name}</p>
                <p className="text-[11px] text-amber-300/85 truncate">
                  Sending to {pendingSend.targetPeerName} in {pendingSend.countdown}s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onCancelTransfer && (
                <button
                  onClick={() => onCancelTransfer(pendingSend.fileId)}
                  className="px-2.5 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 active:scale-95 text-rose-300 border border-rose-500/35 text-xs font-semibold flex items-center gap-1 transition"
                  title="Cancel upload"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Cancel</span>
                </button>
              )}

              {onConfirmSendNow && (
                <button
                  onClick={() => onConfirmSendNow(pendingSend.fileId)}
                  className="px-3 py-1.5 rounded-full etap-cta active:scale-95 text-slate-950 text-xs font-bold transition"
                  title="Send immediately without waiting"
                >
                  Send
                </button>
              )}
            </div>
          </motion.div>
        ) : activeTransfer ? (
          /* State 2: Active Transfer HUD */
          <motion.div
            key="transferring"
            layoutId="dynamic-island"
            initial={{ scale: 0.92, opacity: 0, y: -8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="glass-island px-4 py-3 sm:px-5 sm:py-3.5 rounded-[26px] sm:rounded-[32px] w-full flex flex-col gap-2 shadow-island-glow"
          >
            {/* Top Row: File Info & Progress / Cancel */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  {getFileIcon(activeTransfer.fileType, activeTransfer.fileName)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-white/95 truncate text-[13px]">{activeTransfer.fileName}</p>
                  <p className="text-[11px] text-white/55">
                    {formatBytes(activeTransfer.bytesTransferred)} of {formatBytes(activeTransfer.fileSize)}
                  </p>
                </div>
              </div>

              {/* Progress Ring & Cancel Button */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="relative w-9 h-9 flex items-center justify-center">
                  <svg className="w-9 h-9 -rotate-90" viewBox="0 0 44 44">
                    <circle
                      cx="22"
                      cy="22"
                      r={radius}
                      className="text-white/10"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="transparent"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r={radius}
                      className="text-cyan-400 transition-all duration-300"
                      strokeWidth="3.5"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                    />
                  </svg>
                  <span className="absolute text-[10px] font-bold text-white tracking-tighter">
                    {activeTransfer.progress}%
                  </span>
                </div>

                {onCancelTransfer && (
                  <button
                    onClick={() => onCancelTransfer(activeTransfer.id)}
                    className="px-2.5 py-1.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 active:scale-95 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1 transition"
                    title="Stop transfer"
                  >
                    <X className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span className="hidden sm:inline">Cancel</span>
                  </button>
                )}
              </div>
            </div>

            {/* Linear Progress Bar */}
            <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${activeTransfer.progress}%` }}
              />
            </div>

            {/* Bottom Row: Speed and ETA */}
            <div className="flex items-center justify-between pt-0.5 text-[11px] gap-2">
              <div className="flex items-center gap-1.5 font-medium text-cyan-300 min-w-0 truncate">
                {activeTransfer.direction === 'sending' ? (
                  <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                ) : (
                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
                <span className="truncate">
                  {activeTransfer.direction === 'sending' ? 'To' : 'From'}{' '}
                  <span className="text-white font-semibold">{activeTransfer.peerName}</span>
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono font-semibold text-white/90 bg-white/10 px-2 py-0.5 rounded-full">
                  {formatSpeed(activeTransfer.speedBytesPerSec)}
                </span>
                <span className="text-white/55">{formatTimeRemaining(activeTransfer.timeRemainingSec)}</span>
              </div>
            </div>
          </motion.div>
        ) : recentCancelled ? (
          /* State 3: Cancelled Feedback Pill */
          <motion.div
            key="cancelled"
            layoutId="dynamic-island"
            initial={{ scale: 0.92, opacity: 0, y: -8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="glass-island px-4 py-2 rounded-full flex items-center gap-2.5 border-rose-500/35 shadow-[0_0_30px_rgba(244,63,94,0.2)] max-w-full"
          >
            <div className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
              <Ban className="w-3 h-3" />
            </div>
            <div className="text-xs truncate">
              <span className="font-semibold text-rose-200">Cancelled</span>
              <span className="text-white/45 ml-1.5">{recentCancelled.fileName}</span>
            </div>
          </motion.div>
        ) : recentCompleted ? (
          /* State 4: Completed Success Pill */
          <motion.div
            key="completed"
            layoutId="dynamic-island"
            initial={{ scale: 0.92, opacity: 0, y: -8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="glass-island px-4 py-2 rounded-full flex items-center gap-2.5 border-cyan-400/40 shadow-[0_0_30px_rgba(0,229,255,0.25)] max-w-full"
          >
            <div className="w-6 h-6 rounded-full bg-cyan-400/20 text-cyan-300 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </div>
            <div className="text-xs truncate min-w-0">
              <span className="font-semibold text-white/95">
                {recentCompleted.direction === 'receiving' ? 'Received ' : 'Sent '}
                {recentCompleted.fileName}
              </span>
              <span className="text-white/45 ml-1.5">({formatBytes(recentCompleted.fileSize)})</span>
            </div>

            {recentCompleted.blobUrl && (
              <a
                href={recentCompleted.blobUrl}
                download={recentCompleted.fileName}
                className="px-3 py-1 rounded-full etap-cta text-slate-950 text-xs font-bold flex items-center gap-1 transition ml-1 shrink-0 pointer-events-auto"
                title="Save file to device"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save</span>
              </a>
            )}
          </motion.div>
        ) : (
          /* State 5: Idle eTap Radar Pill */
          <motion.div
            key="idle"
            layoutId="dynamic-island"
            initial={{ scale: 0.92, opacity: 0, y: -8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="glass-island px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full flex items-center gap-2.5 transition-all shadow-island-glow"
          >
            <ETapLogo variant="mark" size="xs" />

            <div className="flex items-center gap-1.5 text-xs font-medium text-white/85">
              <span className="font-bold tracking-tight">
                <span className="etap-gradient-text">e</span>Tap
              </span>
              <span className="text-white/25">•</span>
              <span className="relative flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#00e5ff]" />
                <span className="absolute w-3.5 h-3.5 rounded-full bg-cyan-400/35 animate-ping pointer-events-none" />
              </span>
              <span className="text-slate-300/80">
                {peerCount === 0
                  ? 'Radar Active'
                  : `${peerCount} Device${peerCount > 1 ? 's' : ''} Nearby`}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
