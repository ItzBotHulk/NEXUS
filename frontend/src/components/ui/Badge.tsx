"use client";

import React from "react";

export type BadgeVariant =
  | "easy"
  | "medium"
  | "hard"
  | "pass"
  | "fail"
  | "warn"
  | "neutral"
  | "brand"
  | "battle";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md";
}

export function Badge({
  variant = "neutral",
  children,
  className = "",
  size = "md",
}: BadgeProps) {
  const sizeClasses = size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-0.5";

  const variantMap: Record<BadgeVariant, string> = {
    easy: "bg-[#142B1E] border border-[#1E472D] text-[#22C55E] font-semibold",
    medium: "bg-[#2D220E] border border-[#4C3814] text-[#FBBF24] font-semibold",
    hard: "bg-[#2E1719] border border-[#4F2428] text-[#F87171] font-semibold",
    pass: "bg-[#142B1E] border border-[#1E472D] text-[#22C55E] font-semibold",
    fail: "bg-[#2E1719] border border-[#4F2428] text-[#F87171] font-semibold",
    warn: "bg-[#2D220E] border border-[#4C3814] text-[#FBBF24] font-semibold",
    neutral: "bg-[#1B1F28] border border-[#2C3342] text-[#C4CFDD] font-medium",
    brand: "bg-[#0891B2]/15 border border-[#00C8E5]/30 text-[#00C8E5] font-semibold",
    battle: "bg-[#2A1838] border border-[#4A2768] text-[#C084FC] font-semibold",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm uppercase tracking-wider font-mono ${variantMap[variant]} ${sizeClasses} ${className}`}
    >
      {children}
    </span>
  );
}
