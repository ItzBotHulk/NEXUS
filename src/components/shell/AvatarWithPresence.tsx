"use client";

import React from "react";
import { Check, Moon, Swords, Volume2, Circle } from "lucide-react";
import { PresenceStatus } from "@/lib/shellMockData";
import { UserAvatar } from "@/components/common/UserAvatar";

interface AvatarProps {
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
  status?: PresenceStatus;
  activity?: string;
  isSpeaking?: boolean;
}

export function AvatarWithPresence({
  username,
  displayName,
  avatarUrl,
  size = "md",
  status = "offline",
  activity,
  isSpeaking = false,
}: AvatarProps) {
  const badgeSizeMap = {
    sm: "w-3 h-3 text-[8px]",
    md: "w-3.5 h-3.5 text-[9px]",
    lg: "w-4 h-4 text-[10px]",
  };

  // Distinct shape + icon + color per presence state
  const renderPresenceBadge = () => {
    switch (status) {
      case "online":
        return (
          <span
            title={`Online ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-emerald-500 text-slate-950 border-2 border-slate-900 flex items-center justify-center font-bold`}
          >
            <Check className="w-2 h-2 stroke-[3]" />
          </span>
        );
      case "idle":
        return (
          <span
            title={`Away / Idle ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-amber-500 text-slate-950 border-2 border-slate-900 flex items-center justify-center`}
          >
            <Moon className="w-2 h-2 fill-current" />
          </span>
        );
      case "battle":
        return (
          <span
            title={`In 1v1 Battle ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-cyan-400 text-slate-950 border-2 border-slate-900 flex items-center justify-center`}
          >
            <Swords className="w-2 h-2 fill-current" />
          </span>
        );
      case "voice":
        return (
          <span
            title={`In Voice Room ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-cyan-500 text-slate-950 border-2 border-slate-900 flex items-center justify-center`}
          >
            <Volume2 className="w-2 h-2 fill-current" />
          </span>
        );
      case "offline":
      default:
        return (
          <span
            title={`Offline ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-slate-700 text-slate-400 border-2 border-slate-900 flex items-center justify-center`}
          >
            <Circle className="w-1.5 h-1.5" />
          </span>
        );
    }
  };

  return (
    <div className="relative inline-block select-none">
      <div
        className={`transition-all rounded-lg overflow-hidden ${
          isSpeaking ? "ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-950" : ""
        }`}
      >
        <UserAvatar
          username={username}
          user={{ username, displayName, avatarUrl }}
          size={size}
          shape="rounded"
        />
      </div>
      {renderPresenceBadge()}
    </div>
  );
}

export default AvatarWithPresence;
