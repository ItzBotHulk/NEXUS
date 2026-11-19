"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, Plus, Hash, Volume2 } from "lucide-react";
import { ChannelItem, VoiceParticipantItem } from "./ChannelItem";

export interface ChannelItemData {
  id: string;
  name: string;
  type: string;
  topic?: string | null;
  unreadCount?: number;
}

interface ChannelListProps {
  channels: ChannelItemData[];
  activeChannelId: string;
  voiceParticipants?: VoiceParticipantItem[];
  activeVoiceRoomName?: string | null;
  isVoiceConnected?: boolean;
  isAdmin?: boolean;
  onSelectChannel: (channel: ChannelItemData) => void;
  onJoinVoice: (channelName: string) => void;
  onAddChannel?: () => void;
}

export function ChannelList({
  channels,
  activeChannelId,
  voiceParticipants = [],
  activeVoiceRoomName = null,
  isVoiceConnected = false,
  isAdmin = false,
  onSelectChannel,
  onJoinVoice,
  onAddChannel,
}: ChannelListProps) {
  const [textCollapsed, setTextCollapsed] = useState(false);
  const [voiceCollapsed, setVoiceCollapsed] = useState(false);

  const textChannels = channels.filter((c) => c.type === "TEXT" || c.type === "text");
  const voiceChannels = channels.filter((c) => c.type === "VOICE" || c.type === "voice");

  return (
    <div className="flex-1 overflow-y-auto p-2 space-y-4">
      {/* 1. Text Channels Section */}
      <div>
        <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#9EABC0] group">
          <button
            onClick={() => setTextCollapsed(!textCollapsed)}
            className="flex items-center gap-1.5 hover:text-white transition-colors"
          >
            {textCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            <span className="font-sans">Text channels</span>
            <span className="text-[10px] font-mono text-[#64748B]">
              ({textChannels.length})
            </span>
          </button>

          {isAdmin && onAddChannel && (
            <button
              onClick={onAddChannel}
              title="Create text channel"
              className="p-1 rounded text-[#9EABC0] hover:text-white hover:bg-[#1E2638] transition-colors"
              aria-label="Add text channel"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {!textCollapsed && (
          <div className="space-y-0.5 mt-0.5">
            {textChannels.map((ch) => (
              <ChannelItem
                key={ch.id}
                id={ch.id}
                name={ch.name}
                type="text"
                isActive={ch.id === activeChannelId}
                unreadCount={ch.unreadCount}
                onSelect={() => onSelectChannel(ch)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 2. Voice Rooms Section */}
      <div>
        <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#9EABC0] group">
          <button
            onClick={() => setVoiceCollapsed(!voiceCollapsed)}
            className="flex items-center gap-1.5 hover:text-white transition-colors"
          >
            {voiceCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            <span className="font-sans">Voice rooms</span>
            <span className="text-[10px] font-mono text-[#64748B]">
              ({voiceChannels.length})
            </span>
          </button>

          {isAdmin && onAddChannel && (
            <button
              onClick={onAddChannel}
              title="Create voice room"
              className="p-1 rounded text-[#9EABC0] hover:text-white hover:bg-[#1E2638] transition-colors"
              aria-label="Add voice room"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {!voiceCollapsed && (
          <div className="space-y-0.5 mt-0.5">
            {voiceChannels.map((ch) => {
              const isHere = isVoiceConnected && activeVoiceRoomName === ch.name;
              return (
                <ChannelItem
                  key={ch.id}
                  id={ch.id}
                  name={ch.name}
                  type="voice"
                  isActive={ch.id === activeChannelId}
                  isInThisVoiceRoom={isHere}
                  voiceParticipants={isHere ? voiceParticipants : []}
                  onSelect={() => onSelectChannel(ch)}
                  onJoinVoice={() => onJoinVoice(ch.name)}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
