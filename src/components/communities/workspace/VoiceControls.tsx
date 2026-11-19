"use client";

import React, { useState } from "react";
import { Mic, MicOff, Headphones, PhoneOff, Radio, RefreshCw } from "lucide-react";
import { MicPermissionNotice } from "./MicPermissionNotice";

interface VoiceControlsProps {
  isConnected: boolean;
  isConnecting?: boolean;
  channelName: string | null;
  communityName?: string | null;
  isMuted: boolean;
  isDeafened: boolean;
  permissionDenied: boolean;
  error?: string | null;
  onToggleMute: () => void;
  onToggleDeafen: () => void;
  onLeave: () => void;
  onRetryPermission?: () => void;
}

export function VoiceControls({
  isConnected,
  isConnecting = false,
  channelName,
  communityName,
  isMuted,
  isDeafened,
  permissionDenied,
  error,
  onToggleMute,
  onToggleDeafen,
  onLeave,
  onRetryPermission,
}: VoiceControlsProps) {
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);
    if (onRetryPermission) {
      await onRetryPermission();
    }
    setRetrying(false);
  };

  if (!isConnected && !isConnecting && !permissionDenied) {
    return null;
  }

  return (
    <div className="p-3 bg-[#0E121A] border-t border-[#1E2638] space-y-2">
      {/* Mic Permission Block Notice */}
      {permissionDenied && (
        <MicPermissionNotice onRetry={handleRetry} retrying={retrying} />
      )}

      {/* Connected Voice Info Bar */}
      {(isConnected || isConnecting) && (
        <>
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-[#10B981] truncate min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse ring-2 ring-[#10B981]/30 shrink-0" />
              <div className="truncate">
                <span className="font-semibold text-xs text-[#EEF1F5] block truncate leading-tight">
                  {channelName || "Voice Room"}
                </span>
                <span className="text-[10px] text-[#9EABC0] block truncate">
                  {communityName || "Voice Connected"}
                </span>
              </div>
            </div>

            <button
              onClick={onLeave}
              title="Disconnect voice call"
              className="p-1.5 rounded-md text-[#9EABC0] hover:text-[#EF4444] hover:bg-[#EF4444]/15 transition-colors shrink-0"
              aria-label="Disconnect voice call"
            >
              <PhoneOff className="w-4 h-4" />
            </button>
          </div>

          {/* Audio Action Buttons */}
          <div className="flex items-center gap-1.5 pt-1">
            <button
              onClick={onToggleMute}
              className={`flex-1 py-1.5 px-2 rounded-md flex items-center justify-center gap-1.5 text-xs font-semibold transition-all ${
                isMuted
                  ? "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30"
                  : "bg-[#181C26] text-[#EEF1F5] hover:bg-[#202636] border border-[#2B3547]"
              }`}
              title={isMuted ? "Unmute microphone" : "Mute microphone"}
            >
              {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{isMuted ? "Muted" : "Mute"}</span>
            </button>

            <button
              onClick={onToggleDeafen}
              className={`py-1.5 px-3 rounded-md text-xs font-semibold transition-all ${
                isDeafened
                  ? "bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30"
                  : "bg-[#181C26] text-[#EEF1F5] hover:bg-[#202636] border border-[#2B3547]"
              }`}
              title={isDeafened ? "Undeafen audio" : "Deafen audio"}
            >
              <Headphones className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
