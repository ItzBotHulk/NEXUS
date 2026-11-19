"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Plus,
  Compass,
  Settings,
  UserPlus,
  Check,
  Shield,
  ExternalLink,
} from "lucide-react";
import { CommunityIcon } from "../CommunityIcon";
import { CommunityBrowseItem } from "../browse/CommunityCard";

interface CommunitySwitcherProps {
  activeCommunity: CommunityBrowseItem;
  joinedCommunities: CommunityBrowseItem[];
  onOpenCreateModal?: () => void;
  onOpenJoinCodeModal?: () => void;
}

export function CommunitySwitcher({
  activeCommunity,
  joinedCommunities,
  onOpenCreateModal,
  onOpenJoinCodeModal,
}: CommunitySwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectCommunity = (comm: CommunityBrowseItem) => {
    setIsOpen(false);
    const firstTextChannel = comm.channels.find((c) => c.type === "TEXT") || comm.channels[0];
    const channelId = firstTextChannel ? firstTextChannel.id : "general";
    router.push(`/communities/${comm.slug}/${channelId}`);
  };

  return (
    <div ref={dropdownRef} className="relative select-none">
      {/* Header Button (ONE Community Switcher) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 flex items-center justify-between border-b border-[#1E2638] bg-[#12161F] hover:bg-[#181C26] transition-colors group text-left"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Switch community"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <CommunityIcon
            iconKey={activeCommunity.iconKey || activeCommunity.icon}
            name={activeCommunity.name}
            accentColor={activeCommunity.accentColor || "#6366F1"}
            size="sm"
          />
          <div className="min-w-0">
            <span className="font-semibold text-xs text-[#EEF1F5] block truncate group-hover:text-white leading-tight">
              {activeCommunity.name}
            </span>
            <span className="text-[11px] text-[#9EABC0] font-sans block truncate">
              {(activeCommunity.memberCount ?? (activeCommunity as any)._count?.members ?? (activeCommunity as any).members?.length ?? 1).toLocaleString()} members
            </span>
          </div>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-[#9EABC0] shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-white" : ""
          }`}
        />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div
          role="menu"
          className="absolute left-2 right-2 top-14 bg-[#161C27] border border-[#2B3547] rounded-lg shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 space-y-1"
        >
          <div className="px-2 py-1 text-[10px] font-semibold text-[#9EABC0] uppercase tracking-wider">
            Your communities
          </div>

          <div className="max-h-56 overflow-y-auto space-y-0.5">
            {joinedCommunities.map((c) => {
              const isActive = c.id === activeCommunity.id || c.slug === activeCommunity.slug;
              return (
                <button
                  key={c.id}
                  onClick={() => handleSelectCommunity(c)}
                  className={`w-full flex items-center justify-between p-2 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[#6366F1]/15 text-[#6366F1] font-semibold"
                      : "text-[#EEF1F5] hover:bg-[#1F2636]"
                  }`}
                  role="menuitem"
                >
                  <div className="flex items-center gap-2 truncate">
                    <CommunityIcon
                      iconKey={c.iconKey || c.icon}
                      name={c.name}
                      accentColor={c.accentColor || "#6366F1"}
                      size="sm"
                    />
                    <span className="truncate">{c.name}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {c.unreadCount && c.unreadCount > 0 ? (
                      <span className="px-1.5 py-0.2 rounded-full bg-[#EF4444] text-white text-[10px] font-bold">
                        {c.unreadCount}
                      </span>
                    ) : null}
                    {isActive && <Check className="w-3.5 h-3.5 text-[#6366F1]" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action Separator */}
          <div className="h-[1px] bg-[#1E2638] my-1" />

          <button
            onClick={() => {
              setIsOpen(false);
              onOpenJoinCodeModal && onOpenJoinCodeModal();
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-md text-xs text-[#EEF1F5] hover:bg-[#1F2636] flex items-center gap-2"
            role="menuitem"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#9EABC0]" />
            <span>Join with code</span>
          </button>

          <button
            onClick={() => {
              setIsOpen(false);
              onOpenCreateModal && onOpenCreateModal();
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-md text-xs text-[#EEF1F5] hover:bg-[#1F2636] flex items-center gap-2"
            role="menuitem"
          >
            <Plus className="w-3.5 h-3.5 text-[#9EABC0]" />
            <span>Create community</span>
          </button>

          <Link
            href="/communities"
            onClick={() => setIsOpen(false)}
            className="w-full text-left px-2.5 py-1.5 rounded-md text-xs text-[#EEF1F5] hover:bg-[#1F2636] flex items-center gap-2"
            role="menuitem"
          >
            <Compass className="w-3.5 h-3.5 text-[#9EABC0]" />
            <span>Browse all communities</span>
          </Link>
        </div>
      )}
    </div>
  );
}
