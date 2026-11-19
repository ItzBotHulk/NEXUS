"use client";

import React from "react";
import { Mic, MicOff, PhoneOff, Volume2 } from "lucide-react";
import { useVoice } from "@/components/providers/VoiceProvider";

export function FloatingVoiceCapsule() {
  const voice = useVoice();

  if (!voice.isConnected) return null;

  return (
    <div
      role="region"
      aria-label="Active voice call controls"
      className="fixed bottom-4 left-4 z-50 bg-surface-3/95 backdrop-blur-md border border-rule shadow-2xl rounded-full px-4 py-2 flex items-center gap-3 select-none transition-all duration-200"
    >
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-verdict-pass animate-pulse" />
        <Volume2 className="w-4 h-4 text-verdict-pass" />
        <div className="text-xs font-semibold text-text truncate max-w-[130px]">
          {voice.channelName}
        </div>
      </div>

      <div className="h-4 w-px bg-rule" />

      <div className="flex items-center gap-1.5">
        <button
          onClick={voice.toggleMute}
          title={voice.isMuted ? "Unmute microphone" : "Mute microphone"}
          className={`p-1.5 rounded-full transition-colors ${
            voice.isMuted
              ? "bg-verdict-fail-bg text-verdict-fail border border-verdict-fail-border"
              : "bg-surface-2 text-text hover:bg-surface-3"
          }`}
        >
          {voice.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={voice.leaveVoiceChannel}
          title="Disconnect from voice"
          className="p-1.5 rounded-full bg-surface-2 text-text-muted hover:text-verdict-fail hover:bg-verdict-fail-bg transition-colors"
        >
          <PhoneOff className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
