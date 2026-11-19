"use client";

import React from "react";
import { Check, Moon, Swords, Volume2, Circle } from "lucide-react";
import { PresenceStatus } from "@/lib/shellMockData";

interface AvatarProps {
  username: string;
  size?: "sm" | "md" | "lg";
  status?: PresenceStatus;
  activity?: string;
  isSpeaking?: boolean;
}

export function AvatarWithPresence({
  username,
  size = "md",
  status = "offline",
  activity,
  isSpeaking = false,
}: AvatarProps) {
  const sizeMap = {
    sm: "w-7 h-7 text-xs",
    md: "w-9 h-9 text-sm",
    lg: "w-11 h-11 text-base",
  };

  const badgeSizeMap = {
    sm: "w-3 h-3 text-[8px]",
    md: "w-3.5 h-3.5 text-[9px]",
    lg: "w-4 h-4 text-[10px]",
  };

  const initial = username ? username[0].toUpperCase() : "U";

  // Distinct shape + icon + color per presence state (never color alone!)
  const renderPresenceBadge = () => {
    switch (status) {
      case "online":
        return (
          <span
            title={`Online ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-verdict-pass text-canvas border-2 border-surface-1 flex items-center justify-center font-bold`}
          >
            <Check className="w-2 h-2 stroke-[3]" />
          </span>
        );
      case "idle":
        return (
          <span
            title={`Away / Idle ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-verdict-warn text-canvas border-2 border-surface-1 flex items-center justify-center`}
          >
            <Moon className="w-2 h-2 fill-current" />
          </span>
        );
      case "battle":
        return (
          <span
            title={`In 1v1 Battle ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-verdict-battle text-canvas border-2 border-surface-1 flex items-center justify-center`}
          >
            <Swords className="w-2 h-2 fill-current" />
          </span>
        );
      case "voice":
        return (
          <span
            title={`In Voice Channel ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-brand text-canvas border-2 border-surface-1 flex items-center justify-center`}
          >
            <Volume2 className="w-2 h-2 fill-current" />
          </span>
        );
      case "offline":
      default:
        return (
          <span
            title={`Offline ${activity ? `— ${activity}` : ""}`}
            className={`absolute -bottom-0.5 -right-0.5 ${badgeSizeMap[size]} rounded-full bg-surface-3 text-text-muted border-2 border-surface-1 flex items-center justify-center`}
          >
            <Circle className="w-1.5 h-1.5" />
          </span>
        );
    }
  };

  return (
    <div className="relative inline-block select-none">
      <div
        className={`${sizeMap[size]} rounded-full bg-surface-3 border border-rule flex items-center justify-center font-semibold text-text transition-all ${
          isSpeaking ? "ring-2 ring-verdict-pass ring-offset-2 ring-offset-surface-1" : ""
        }`}
      >
        {initial}
      </div>
      {renderPresenceBadge()}
    </div>
  );
}
