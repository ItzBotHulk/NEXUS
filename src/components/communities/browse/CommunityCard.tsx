"use client";

import React from "react";
import Link from "next/link";
import { Users, ArrowRight, ShieldCheck, Plus, Check } from "lucide-react";
import { CommunityIcon } from "../CommunityIcon";

export interface CommunityBrowseItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  iconKey?: string | null;
  memberCount: number;
  onlineCount?: number;
  unreadCount?: number;
  channels: Array<{ id: string; name: string; type: string }>;
  userRole?: string | null;
  isJoined?: boolean;
  accentColor?: string;
}

interface CommunityCardProps {
  community: CommunityBrowseItem;
  onJoin?: (slug: string) => void;
  joining?: boolean;
}

export function CommunityCard({ community, onJoin, joining = false }: CommunityCardProps) {
  const isJoined = Boolean(community.isJoined || community.userRole);
  const accentColor = community.accentColor || (community.slug === "nexus-official" ? "#00C8E5" : "#6366F1");
  const firstTextChannel = community.channels.find((c) => c.type === "TEXT") || community.channels[0];
  const channelTarget = firstTextChannel ? firstTextChannel.id : "general";

  return (
    <div className="bg-[#12161F] border border-[#1E2638] rounded-lg p-5 flex flex-col justify-between hover:border-[#2B3547] transition-all group">
      <div>
        {/* Top Header: Icon + Title + Unread / Role Tag */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <CommunityIcon
              iconKey={community.iconKey || community.icon}
              name={community.name}
              accentColor={accentColor}
              size="md"
            />
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-[#EEF1F5] truncate group-hover:text-white transition-colors">
                {community.name}
              </h3>
              <div className="flex items-center gap-2 text-[11px] text-[#9EABC0] mt-0.5 font-sans">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] inline-block" />
                  <span className="tabular-nums font-mono">{community.onlineCount ?? Math.max(1, Math.round(community.memberCount * 0.15))}</span> online
                </span>
                <span>•</span>
                <span className="tabular-nums font-mono">{community.memberCount.toLocaleString()}</span> members
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {community.unreadCount && community.unreadCount > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-[#EF4444] text-white text-[10px] font-bold">
                {community.unreadCount} new
              </span>
            ) : null}

            {community.userRole && (
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#1A202C] text-[#9EABC0] border border-[#2B3547]">
                {community.userRole === "OWNER" ? "Admin" : community.userRole === "ADMIN" ? "Mod" : "Joined"}
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-[#9EABC0] line-clamp-2 leading-relaxed mb-4">
          {community.description || "Active community for coding competitions, practice problem walkthroughs, and technical duels."}
        </p>
      </div>

      {/* Footer Action */}
      <div className="pt-3 border-t border-[#1E2638] flex items-center justify-between">
        <span className="text-[11px] text-[#64748B] font-sans">
          {community.channels.filter((c) => c.type === "TEXT").length} text, {community.channels.filter((c) => c.type === "VOICE").length} voice
        </span>

        {isJoined ? (
          <Link
            href={`/communities/${community.slug}/${channelTarget}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#181C26] hover:bg-[#202636] text-[#EEF1F5] border border-[#2B3547] hover:border-[#6366F1] transition-all"
          >
            <span>Open community</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#6366F1]" />
          </Link>
        ) : (
          <button
            onClick={() => onJoin && onJoin(community.slug)}
            disabled={joining}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#6366F1] hover:bg-[#4F46E5] text-white transition-all disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{joining ? "Joining..." : "Join community"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
