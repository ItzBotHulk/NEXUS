"use client";

import React from "react";
import { Volume2, Mic, MicOff, Headphones, PhoneOff, Radio } from "lucide-react";
import { useVoice } from "@/components/providers/VoiceProvider";

export function VoicePill() {
  const {
    isConnected,
    isConnecting,
    channelName,
    guildName,
    isMuted,
    isDeafened,
    isSpeaking,
    toggleMute,
    toggleDeafen,
    leaveVoiceChannel,
  } = useVoice();

  // Visible ONLY when connected or actively connecting to a voice room
  if (!isConnected && !isConnecting) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Active voice channel"
      className="p-2.5 rounded-lg bg-[#12161F] border border-[#1E2638] space-y-2 select-none shadow-md"
    >
      {/* Voice Status & Channel Name */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative">
            <Radio
              className={`w-3.5 h-3.5 ${
                isSpeaking
                  ? "text-emerald-400 animate-pulse"
                  : isConnected
                  ? "text-cyan-400"
                  : "text-amber-400"
              }`}
            />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[#EEF1F5] block truncate leading-tight">
              {channelName || "Voice Room"}
            </span>
            <span className="text-[10px] text-[#9EABC0] font-sans block truncate">
              {isConnected ? "Connected" : "Connecting..."}
            </span>
          </div>
        </div>

        {/* Leave Voice Button */}
        <button
          type="button"
          onClick={leaveVoiceChannel}
          title="Disconnect from voice"
          aria-label="Disconnect from voice"
          className="p-1 rounded text-rose-400 hover:text-white hover:bg-rose-950/40 transition-colors"
        >
          <PhoneOff className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Audio Mute & Deafen Controls */}
      <div className="flex items-center gap-1.5 pt-1 border-t border-[#1E2638]/70">
        <button
          type="button"
          onClick={toggleMute}
          title={isMuted ? "Unmute microphone" : "Mute microphone"}
          aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
          className={`flex-1 flex items-center justify-center gap-1 py-1 rounded text-[11px] font-medium transition-colors ${
            isMuted
              ? "bg-rose-950/50 text-rose-300 border border-rose-800/40"
              : "bg-[#181C26] text-[#EEF1F5] hover:bg-[#202636] border border-[#2B3547]"
          }`}
        >
          {isMuted ? <MicOff className="w-3 h-3 text-rose-400" /> : <Mic className="w-3 h-3" />}
          <span>{isMuted ? "Muted" : "Mute"}</span>
        </button>

        <button
          type="button"
          onClick={toggleDeafen}
          title={isDeafened ? "Undeafen audio" : "Deafen audio"}
          aria-label={isDeafened ? "Undeafen audio" : "Deafen audio"}
          className={`flex-1 flex items-center justify-center gap-1 py-1 rounded text-[11px] font-medium transition-colors ${
            isDeafened
              ? "bg-rose-950/50 text-rose-300 border border-rose-800/40"
              : "bg-[#181C26] text-[#EEF1F5] hover:bg-[#202636] border border-[#2B3547]"
          }`}
        >
          <Headphones className="w-3 h-3" />
          <span>{isDeafened ? "Deafened" : "Deafen"}</span>
        </button>
      </div>
    </div>
  );
}
