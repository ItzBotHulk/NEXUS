"use client";

import React, { useState } from "react";
import Image from "next/image";

interface UserAvatarProps {
  user?: {
    username?: string;
    displayName?: string | null;
    avatarUrl?: string | null;
    image?: string | null;
  } | null;
  username?: string;
  avatarUrl?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
  shape?: "rounded" | "circle";
}

const SIZE_MAP = {
  xs: "w-6 h-6 text-[10px]",
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-12 h-12 text-base font-semibold",
  xl: "w-16 h-16 text-xl font-bold",
  "2xl": "w-24 h-24 text-3xl font-bold",
};

// Deterministic slate tone generator based on username
function getAvatarBg(name: string) {
  const tones = [
    "bg-slate-800 text-cyan-400 border-slate-700",
    "bg-[#0D1524] text-cyan-300 border-cyan-900/50",
    "bg-[#141B2D] text-sky-400 border-sky-900/50",
    "bg-[#151E28] text-teal-400 border-teal-900/50",
    "bg-slate-900 text-slate-200 border-slate-800",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return tones[Math.abs(hash) % tones.length];
}

export function UserAvatar({
  user,
  username: propUsername,
  avatarUrl: propAvatarUrl,
  size = "md",
  className = "",
  shape = "rounded",
}: UserAvatarProps) {
  const [imageError, setImageError] = useState(false);

  const rawUsername = user?.username || propUsername || "User";
  const displayName = user?.displayName || rawUsername;
  const avatarUrl = user?.avatarUrl || user?.image || propAvatarUrl;

  const initial = (displayName || rawUsername || "U").trim().charAt(0).toUpperCase();
  const radius = shape === "circle" ? "rounded-full" : "rounded-lg";
  const sizeClasses = SIZE_MAP[size] || SIZE_MAP.md;
  const bgClasses = getAvatarBg(rawUsername);

  if (avatarUrl && !imageError) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden ${radius} ${sizeClasses} border border-slate-800 bg-slate-900 ${className}`}
      >
        <img
          src={avatarUrl}
          alt={displayName}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 flex items-center justify-center select-none border ${radius} ${sizeClasses} ${bgClasses} ${className}`}
      aria-label={displayName}
      title={displayName}
    >
      <span>{initial}</span>
    </div>
  );
}

export default UserAvatar;
