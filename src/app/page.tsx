'use client';

import React, { useState } from 'react';
import { useWebRTC } from '../hooks/useWebRTC';
import { TopHeader } from '../components/TopHeader';
import { DynamicIsland } from '../components/DynamicIsland';
import { RadarScreen } from '../components/RadarScreen';
import { DropZoneOverlay } from '../components/DropZoneOverlay';
import { IncomingTransferModal } from '../components/IncomingTransferModal';
import { TransferHistoryDrawer } from '../components/TransferHistoryDrawer';
import { RenameModal } from '../components/RenameModal';

export default function Home() {
  const [isRenameOpen, setIsRenameOpen] = useState(false);

  const {
    myProfile,
    peers,
    transfers,
    pendingSend,
    activeTransfer,
    recentCompletedTransfer,
    recentCancelledTransfer,
    incomingRequest,
    initiateTransfer,
    cancelTransfer,
    confirmSendNow,
    acceptIncomingTransfer,
    declineIncomingTransfer,
    updateDeviceName,
  } = useWebRTC();

  // Handle dropping a file onto a specific peer or auto-routing
  const handleDropFiles = (file: File, targetPeerId?: string) => {
    if (targetPeerId) {
      initiateTransfer(file, targetPeerId);
    } else if (peers.length === 1) {
      initiateTransfer(file, peers[0].id);
    } else {
      alert('Please drop the file directly onto one of the glowing device nodes on the radar.');
    }
  };

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#060913]">
      {/* 1. eTap Brand Header & Invite Action */}
      <TopHeader peerCount={peers.length} />

      {/* 2. Morphing Dynamic Island with Undo / Progress / Status */}
      <DynamicIsland
        pendingSend={pendingSend}
        activeTransfer={activeTransfer}
        recentCompleted={recentCompletedTransfer}
        recentCancelled={recentCancelledTransfer}
        peerCount={peers.length}
        onCancelTransfer={cancelTransfer}
        onConfirmSendNow={confirmSendNow}
      />

      {/* 3. Central Responsive Sonar Radar & Floating Peer Nodes */}
      <RadarScreen
        myProfile={myProfile}
        peers={peers}
        onSendFile={(file, peerId) => initiateTransfer(file, peerId)}
        onOpenRenameModal={() => setIsRenameOpen(true)}
      />

      {/* 4. Full Window Drag & Drop Overlay */}
      <DropZoneOverlay
        peers={peers}
        onDropFiles={handleDropFiles}
      />

      {/* 5. Incoming File Transfer Approval Sheet */}
      <IncomingTransferModal
        request={incomingRequest}
        onAccept={acceptIncomingTransfer}
        onDecline={declineIncomingTransfer}
      />

      {/* 6. Transfer History Drawer & Mobile Bottom Dock */}
      <TransferHistoryDrawer
        transfers={transfers}
        myProfile={myProfile}
        onCancelTransfer={cancelTransfer}
        onOpenRenameModal={() => setIsRenameOpen(true)}
      />

      {/* 7. Rename Device Modal */}
      <RenameModal
        isOpen={isRenameOpen}
        currentName={myProfile.name}
        onClose={() => setIsRenameOpen(false)}
        onSave={updateDeviceName}
      />
    </main>
  );
}
