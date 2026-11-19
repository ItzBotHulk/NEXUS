"use client";

import React from "react";
import {
  Terminal,
  Cpu,
  Target,
  Code2,
  Shield,
  Zap,
  Flame,
  Users,
  MessageSquare,
  Sparkles,
  Layers,
  LucideIcon,
} from "lucide-react";

export const COMMUNITY_ICON_ALLOWLIST: Record<string, LucideIcon> = {
  terminal: Terminal,
  cpu: Cpu,
  target: Target,
  code: Code2,
  shield: Shield,
  zap: Zap,
  flame: Flame,
  users: Users,
  "message-square": MessageSquare,
  sparkles: Sparkles,
  layers: Layers,
};

export const ALLOWED_COMMUNITY_ICONS = Object.keys(COMMUNITY_ICON_ALLOWLIST);

interface CommunityIconProps {
  iconKey?: string | null;
  name: string;
  accentColor?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function CommunityIcon({
  iconKey,
  name,
  accentColor = "#6366F1",
  size = "md",
  className = "",
}: CommunityIconProps) {
  const normalizedKey = (iconKey || "").toLowerCase().trim();
  const IconComponent = COMMUNITY_ICON_ALLOWLIST[normalizedKey];

  const sizeStyles = {
    sm: "w-8 h-8 rounded-lg text-xs",
    md: "w-10 h-10 rounded-lg text-sm",
    lg: "w-12 h-12 rounded-xl text-base",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  if (IconComponent) {
    return (
      <div
        style={{
          backgroundColor: `${accentColor}18`,
          borderColor: `${accentColor}35`,
          color: accentColor,
        }}
        className={`flex items-center justify-center border shrink-0 ${sizeStyles[size]} ${className}`}
        aria-hidden="true"
      >
        <IconComponent className={iconSizes[size]} />
      </div>
    );
  }

  // Fallback: 2-letter uppercase initials on a colored tile
  const words = (name || "CodeQuest").trim().split(/\s+/);
  const initials =
    words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : name.slice(0, 2).toUpperCase();

  return (
    <div
      style={{
        backgroundColor: `${accentColor}25`,
        borderColor: `${accentColor}40`,
        color: accentColor,
      }}
      className={`flex items-center justify-center border font-mono font-bold tracking-wider shrink-0 select-none ${sizeStyles[size]} ${className}`}
      aria-hidden="true"
    >
      <span>{initials}</span>
    </div>
  );
}
