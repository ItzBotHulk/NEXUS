"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  label?: string;
  variant?: "spinner" | "skeleton" | "table" | "studio";
  count?: number;
  className?: string;
}

export function LoadingState({
  label = "Loading...",
  variant = "spinner",
  count = 3,
  className = "",
}: LoadingStateProps) {
  if (variant === "spinner") {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className={`flex flex-col items-center justify-center p-12 text-center ${className}`}
      >
        <Loader2 className="w-6 h-6 text-[#00C8E5] animate-spin mb-3" aria-hidden="true" />
        <span className="text-xs text-[#9EABC0] font-mono">{label}</span>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  if (variant === "table") {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className={`w-full divide-y divide-[#212632] border border-[#2C3342] rounded-lg overflow-hidden bg-[#15181F] ${className}`}
      >
        <div className="h-10 bg-[#1B1F28] px-4 flex items-center gap-4">
          <div className="w-16 h-3 bg-[#242A36] rounded" />
          <div className="flex-1 h-3 bg-[#242A36] rounded" />
          <div className="w-24 h-3 bg-[#242A36] rounded" />
        </div>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-14 px-4 flex items-center gap-4 animate-pulse">
            <div className="w-8 h-4 bg-[#242A36] rounded" />
            <div className="w-1/3 h-4 bg-[#242A36] rounded" />
            <div className="flex-1" />
            <div className="w-20 h-5 bg-[#242A36] rounded" />
            <div className="w-16 h-4 bg-[#242A36] rounded" />
          </div>
        ))}
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  if (variant === "studio") {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className={`h-full w-full grid grid-cols-12 gap-3 p-4 animate-pulse ${className}`}
      >
        <div className="col-span-5 bg-[#15181F] border border-[#2C3342] rounded-lg p-5 space-y-4">
          <div className="h-6 w-3/4 bg-[#242A36] rounded" />
          <div className="h-4 w-1/4 bg-[#242A36] rounded" />
          <div className="space-y-2 pt-4">
            <div className="h-3 w-full bg-[#242A36] rounded" />
            <div className="h-3 w-5/6 bg-[#242A36] rounded" />
            <div className="h-3 w-4/6 bg-[#242A36] rounded" />
          </div>
        </div>
        <div className="col-span-7 bg-[#15181F] border border-[#2C3342] rounded-lg p-4 flex flex-col">
          <div className="h-8 w-48 bg-[#242A36] rounded mb-3" />
          <div className="flex-1 bg-[#0B0D11] rounded" />
        </div>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={`space-y-3 ${className}`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-4 rounded-lg bg-[#15181F] border border-[#2C3342] space-y-2 animate-pulse"
        >
          <div className="h-4 w-1/3 bg-[#242A36] rounded" />
          <div className="h-3 w-2/3 bg-[#242A36] rounded" />
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
