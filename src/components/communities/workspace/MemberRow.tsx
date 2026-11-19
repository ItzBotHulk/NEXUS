"use client";

import React from "react";
import {
  Volume2,
  Swords,
  Clock,
  Circle,
  Shield,
  ShieldAlert,
} from "lucide-react";

export type MemberStatusType = "in-voice" | "in-battle" | "online" | "away" | "offline";

export interface CommunityMemberItem {
  id: string;
  userId: string;
  role: "OWNER" | "ADMIN" | "MEMBER" | string;
  status: MemberStatusType;
  activity?: string;
  user: {
    id: string;
    username: string;
    image?: string | null;
    profile?: {
      currentRank?: string;
      rating?: number;
    };
  };
}

interface MemberRowProps {
  member: CommunityMemberItem;
  onClick?: (member: CommunityMemberItem) => void;
}

export function MemberRow({ member, onClick }: MemberRowProps) {
  const username = member.user?.username || "developer";
  const rating = member.user?.profile?.rating;
  const isOwner = member.role === "OWNER";
  const isAdmin = member.role === "ADMIN";

  const renderStatusIcon = () => {
    switch (member.status) {
      case "in-voice":
        return (
          <span title="In Voice">
            <Volume2 className="h-3 w-3 text-cyan-400 animate-pulse" />
          </span>
        );
      case "in-battle":
        return (
          <span title="In Battle">
            <Swords className="h-3 w-3 text-fuchsia-400" />
          </span>
        );
      case "online":
        return <div className="h-2 w-2 rounded-full bg-emerald-500" title="Online" />;
      case "away":
        return (
          <span title="Away">
            <Clock className="h-3 w-3 text-amber-400" />
          </span>
        );
      case "offline":
      default:
        return <div className="h-2 w-2 rounded-full bg-slate-600" title="Offline" />;
    }
  };

  return (
    <div
      onClick={() => onClick?.(member)}
      className="group flex items-center gap-2.5 px-2.5 py-1.5 rounded-md hover:bg-[#141A26] transition-colors cursor-pointer select-none"
    >
      {/* Avatar with status badge */}
      <div className="relative flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-[#1C2433] border border-[#26334D] flex items-center justify-center font-bold text-xs text-slate-300 overflow-hidden">
          {member.user?.image ? (
            <img
              src={member.user.image}
              alt={username}
              className="w-full h-full object-cover"
            />
          ) : (
            username.slice(0, 2).toUpperCase()
          )}
        </div>
        <div className="absolute -bottom-0.5 -right-0.5 bg-[#0E131F] rounded-full p-0.5 flex items-center justify-center">
          {renderStatusIcon()}
        </div>
      </div>

      {/* Identity & Subtitle (Full username with title tooltip - Bug #5 fix) */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span
            className="text-xs font-medium text-slate-200 group-hover:text-white truncate"
            title={username}
          >
            {username}
          </span>

          {isOwner && (
            <span title="Community Owner">
              <ShieldAlert className="h-3 w-3 text-amber-400 flex-shrink-0" />
            </span>
          )}
          {isAdmin && (
            <span title="Administrator">
              <Shield className="h-3 w-3 text-cyan-400 flex-shrink-0" />
            </span>
          )}
        </div>

        {/* Activity subtitle or Rating */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          {member.activity ? (
            <span className="truncate text-[10px] text-slate-400">
              {member.activity}
            </span>
          ) : (
            rating != null && (
              <span className="font-mono text-[10px] text-cyan-400/90 font-medium">
                {rating} Elo
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}
