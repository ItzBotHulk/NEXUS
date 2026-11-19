"use client";

import React from "react";
import { Hash, Volume2, MicOff, Radio } from "lucide-react";

export interface VoiceParticipantItem {
  id: string;
  username: string;
  avatar?: string;
  isSpeaking: boolean;
  isMuted: boolean;
}

interface ChannelItemProps {
  id: string;
  name: string;
  type: "text" | "voice";
  isActive: boolean;
  unreadCount?: number;
  voiceParticipants?: VoiceParticipantItem[];
  isInThisVoiceRoom?: boolean;
  onSelect: () => void;
  onJoinVoice?: () => void;
}

export function ChannelItem({
  id,
  name,
  type,
  isActive,
  unreadCount,
  voiceParticipants = [],
  isInThisVoiceRoom = false,
  onSelect,
  onJoinVoice,
}: ChannelItemProps) {
  // Bug #2 Guard: Never display a cuid/channel ID string in the UI
  const displayName = name && !name.startsWith("cmw") && !name.startsWith("cl") ? name : "general";

  if (type === "voice") {
    return (
      <div className="space-y-0.5">
        <button
          onClick={() => {
            onSelect();
            if (onJoinVoice) onJoinVoice();
          }}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-sans transition-all group ${
            isInThisVoiceRoom
              ? "bg-[#10B981]/15 text-[#10B981] font-semibold border border-[#10B981]/30"
              : isActive
              ? "bg-[#1E2638] text-[#EEF1F5] font-semibold"
              : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#181C26]"
          }`}
          aria-current={isActive ? "page" : undefined}
        >
          <div className="flex items-center gap-2 truncate">
            <Volume2
              className={`w-4 h-4 shrink-0 transition-colors ${
                isInThisVoiceRoom
                  ? "text-[#10B981]"
                  : "text-[#9EABC0] group-hover:text-white"
              }`}
            />
            <span className="truncate">{displayName}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isInThisVoiceRoom ? (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#10B981] text-[#0A0D12]">
                In room
              </span>
            ) : voiceParticipants.length > 0 ? (
              <span className="text-[11px] font-mono text-[#9EABC0]">
                {voiceParticipants.length}
              </span>
            ) : null}
          </div>
        </button>

        {/* Live connected participants indented list */}
        {voiceParticipants.length > 0 && (
          <div className="pl-6 pr-2 py-1 space-y-1">
            {voiceParticipants.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between text-[11px] text-[#9EABC0] py-0.5"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      p.isSpeaking
                        ? "bg-[#10B981] ring-2 ring-[#10B981]/40"
                        : "bg-[#64748B]"
                    }`}
                  />
                  <span className="truncate" title={p.username}>
                    {p.username}
                  </span>
                </div>
                {p.isMuted && <MicOff className="w-3 h-3 text-[#EF4444] shrink-0" />}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Text Channel
  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-sans transition-all group ${
        isActive
          ? "bg-[#6366F1]/15 text-[#6366F1] font-semibold border-l-2 border-[#6366F1] pl-2"
          : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#181C26]"
      }`}
      aria-current={isActive ? "page" : undefined}
    >
      <div className="flex items-center gap-2 truncate">
        <Hash
          className={`w-4 h-4 shrink-0 transition-colors ${
            isActive ? "text-[#6366F1]" : "text-[#9EABC0] group-hover:text-white"
          }`}
        />
        <span className="truncate">{displayName}</span>
      </div>

      {unreadCount && unreadCount > 0 ? (
        <span className="px-1.5 py-0.2 rounded-full bg-[#EF4444] text-white text-[10px] font-bold shrink-0">
          {unreadCount}
        </span>
      ) : null}
    </button>
  );
}
