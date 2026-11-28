'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileTransfer, Peer } from '../types';
import { formatBytes } from '../utils/format';
import {
  FolderDown,
  ArrowUpRight,
  ArrowDownLeft,
  Check,
  X,
  Download,
  History,
  Pencil,
  Laptop,
  Smartphone,
  Tablet,
  Monitor,
} from 'lucide-react';

interface TransferHistoryDrawerProps {
  transfers: Record<string, FileTransfer>;
  myProfile?: Peer;
  onCancelTransfer?: (transferId: string) => void;
  onOpenRenameModal?: () => void;
}

export const TransferHistoryDrawer: React.FC<TransferHistoryDrawerProps> = ({
  transfers,
  myProfile,
  onCancelTransfer,
  onOpenRenameModal,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const transferList = Object.values(transfers).reverse();
  const activeCount = transferList.filter(
    (t) => t.status === 'transferring' || t.status === 'pending'
  ).length;

  const getMyIcon = () => {
    const cls = 'w-4 h-4 text-cyan-300 shrink-0';
    if (!myProfile) return <Laptop className={cls} />;
    if (myProfile.deviceType === 'mobile') return <Smartphone className={cls} />;
    if (myProfile.deviceType === 'tablet') return <Tablet className={cls} />;
    if (myProfile.os === 'windows') return <Monitor className={cls} />;
    return <Laptop className={cls} />;
  };

  const renderTransferItems = () => {
    if (transferList.length === 0) {
      return (
        <div className="py-10 flex flex-col items-center justify-center text-center text-xs text-white/45">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center mb-3">
            <FolderDown className="w-6 h-6 text-cyan-300/70" />
          </div>
          <p className="font-semibold text-white/80">No transfers yet</p>
          <p className="text-[11px] text-white/40 mt-1 max-w-[220px]">
            Tap a device on the radar or drop a file to start sharing.
          </p>
        </div>
      );
    }

    return (
      <div className="overflow-y-auto space-y-2 pr-1">
        {transferList.map((t) => (
          <div
            key={t.id}
            className="glass-pill p-3 rounded-2xl flex flex-col gap-2 text-xs"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  {t.direction === 'sending' ? (
                    <ArrowUpRight className="w-4 h-4 text-cyan-400" />
                  ) : (
                    <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate text-[12px]">{t.fileName}</p>
                  <p className="text-[10px] text-white/45 truncate">
                    {formatBytes(t.fileSize)} • {t.peerName}
                  </p>
                </div>
              </div>

              {/* Actions & Status */}
              <div className="flex items-center gap-2 shrink-0">
                {t.status === 'completed' && t.blobUrl && (
                  <a
                    href={t.blobUrl}
                    download={t.fileName}
                    className="px-2.5 py-1.5 rounded-xl bg-cyan-400/15 text-cyan-300 hover:bg-cyan-400/25 active:scale-95 transition flex items-center gap-1 text-[11px] font-semibold"
                    title="Download file"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </a>
                )}
                {t.status === 'completed' && !t.blobUrl && (
                  <span className="text-emerald-400 text-[11px] font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Sent
                  </span>
                )}
                {(t.status === 'transferring' || t.status === 'pending') && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-cyan-300 text-[11px] font-semibold font-mono">
                      {t.progress}%
                    </span>
                    {onCancelTransfer && (
                      <button
                        onClick={() => onCancelTransfer(t.id)}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/20 active:scale-95 transition"
                        title="Cancel transfer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
                {t.status === 'cancelled' && (
                  <span className="text-rose-400 text-[11px] font-medium">Cancelled</span>
                )}
              </div>
            </div>

            {(t.status === 'transferring' || t.status === 'pending') && (
              <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all duration-300"
                  style={{ width: `${t.progress}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* 1. Desktop Floating Corner Button */}
      <div className="hidden sm:block fixed bottom-6 right-6 z-40 pointer-events-auto">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="glass-pill px-4 py-2.5 rounded-full flex items-center gap-2 text-xs font-semibold text-white/95 shadow-lg hover:border-cyan-400/40 active:scale-95"
        >
          <History className="w-4 h-4 text-cyan-400" />
          <span>Transfers</span>
          {transferList.length > 0 && (
            <span
              className={`min-w-[20px] h-5 px-1.5 rounded-full text-[10px] flex items-center justify-center font-mono ${
                activeCount > 0
                  ? 'bg-cyan-400 text-slate-950 font-bold animate-pulse'
                  : 'bg-cyan-400/20 text-cyan-300'
              }`}
            >
              {transferList.length}
            </span>
          )}
        </button>

        {/* Desktop Popover Drawer */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="absolute bottom-14 right-0 w-96 glass-card p-4 rounded-3xl shadow-2xl border border-white/15 max-h-[440px] flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-2.5">
                <span className="text-xs font-bold text-white tracking-wide">Transfers</span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-full text-white/45 hover:text-white hover:bg-white/10 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderTransferItems()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Mobile Bottom Glass Dock */}
      <div className="sm:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-40 pointer-events-auto">
        <div className="glass-island px-2.5 py-2 rounded-2xl flex items-center justify-between gap-2 shadow-2xl">
          {myProfile && onOpenRenameModal && (
            <button
              type="button"
              onClick={onOpenRenameModal}
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 active:scale-[0.98] border border-white/10 flex items-center justify-between gap-2 transition min-h-[42px]"
            >
              <div className="flex items-center gap-2 min-w-0">
                {getMyIcon()}
                <span className="text-xs font-semibold text-white truncate">
                  {myProfile.name}
                </span>
              </div>
              <Pencil className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`px-4 py-2 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold active:scale-[0.98] transition min-h-[42px] shrink-0 ${
              isOpen
                ? 'etap-cta text-slate-950 font-bold'
                : 'bg-cyan-500/15 border border-cyan-400/30 text-white'
            }`}
          >
            <History className={`w-4 h-4 ${isOpen ? 'text-slate-950' : 'text-cyan-300'}`} />
            <span>Transfers</span>
            {transferList.length > 0 && (
              <span
                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[10px] flex items-center justify-center font-mono ${
                  isOpen
                    ? 'bg-slate-950/20 text-slate-950 font-bold'
                    : activeCount > 0
                    ? 'bg-cyan-400 text-slate-950 font-bold animate-pulse'
                    : 'bg-cyan-400/20 text-cyan-200'
                }`}
              >
                {transferList.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3. Mobile Native Bottom Sheet Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="sm:hidden fixed inset-0 z-50 flex flex-col justify-end pointer-events-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="relative glass-card rounded-t-[28px] border-t border-white/20 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-h-[75dvh] flex flex-col shadow-2xl"
            >
              {/* Drag Handle */}
              <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mb-3 shrink-0" />

              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 shrink-0">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-bold text-white">Transfers</span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full text-white/50 hover:text-white bg-white/5 active:scale-95 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {renderTransferItems()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
