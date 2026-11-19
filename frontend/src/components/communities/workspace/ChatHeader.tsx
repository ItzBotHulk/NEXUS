"use client";

import React from "react";
import { Hash, Pin, Search, Users, Menu } from "lucide-react";

interface ChatHeaderProps {
  channelName: string;
  topic?: string | null;
  communityName?: string;
  isMembersOpen: boolean;
  onToggleMembers: () => void;
  onOpenPins?: () => void;
  onOpenSearch?: () => void;
  onMobileMenuToggle?: () => void;
}

export function ChatHeader({
  channelName,
  topic,
  communityName,
  isMembersOpen,
  onToggleMembers,
  onOpenPins,
  onOpenSearch,
  onMobileMenuToggle,
}: ChatHeaderProps) {
  // Bug #2 Guard: Strictly enforce non-ID display (e.g. cmwdovune...)
  const isIdLike = /^c[a-z0-9]{20,}$/i.test(channelName || "");
  const safeChannelName = !isIdLike && channelName ? channelName : "general";

  return (
    <header className="h-13 px-4 border-b border-[#1E2638] bg-[#12161F] flex items-center justify-between shrink-0 select-none">
      <div className="flex items-center gap-2.5 min-w-0">
        {onMobileMenuToggle && (
          <button
            type="button"
            onClick={onMobileMenuToggle}
            className="md:hidden p-1.5 -ml-1 text-slate-400 hover:text-white rounded hover:bg-[#181C26] transition-colors"
            title="Open channels"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <Hash className="w-5 h-5 text-[#6366F1] shrink-0" />
        <div className="min-w-0">
          <h2 className="font-bold text-sm text-[#EEF1F5] truncate leading-tight">
            {safeChannelName}
          </h2>
          <p className="text-[11px] text-[#9EABC0] truncate font-sans">
            {topic || "Channel discussion, algorithm optimization, and competitive duels."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {onOpenSearch && (
          <button
            onClick={onOpenSearch}
            title="Search messages in channel"
            className="p-1.5 rounded-md text-[#9EABC0] hover:text-white hover:bg-[#181C26] transition-colors"
            aria-label="Search channel messages"
          >
            <Search className="w-4 h-4" />
          </button>
        )}

        {onOpenPins && (
          <button
            onClick={onOpenPins}
            title="Pinned messages"
            className="p-1.5 rounded-md text-[#9EABC0] hover:text-white hover:bg-[#181C26] transition-colors"
            aria-label="Pinned messages"
          >
            <Pin className="w-4 h-4" />
          </button>
        )}

        {/* Toggle Members Panel */}
        <button
          onClick={onToggleMembers}
          title={isMembersOpen ? "Hide members" : "Show members"}
          className={`p-1.5 rounded-md transition-colors ${
            isMembersOpen
              ? "text-[#6366F1] bg-[#181C26]"
              : "text-[#9EABC0] hover:text-white hover:bg-[#181C26]"
          }`}
          aria-label="Toggle members list"
        >
          <Users className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
