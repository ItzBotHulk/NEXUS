"use client";

import React from "react";
import Link from "next/link";

export interface CodeQuestLogoProps {
  variant?: "full" | "icon" | "wordmark" | "compact";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  theme?: "dark" | "light" | "auto";
  subtitle?: string | boolean;
  className?: string;
  href?: string | null;
  badge?: string;
}

const SIZE_MAP = {
  xs: {
    mark: 22,
    fontSize: "text-xs",
    gap: "gap-1.5",
    subSize: "text-[8px]",
  },
  sm: {
    mark: 28,
    fontSize: "text-sm",
    gap: "gap-2",
    subSize: "text-[9px]",
  },
  md: {
    mark: 34,
    fontSize: "text-base",
    gap: "gap-2.5",
    subSize: "text-[10px]",
  },
  lg: {
    mark: 42,
    fontSize: "text-xl",
    gap: "gap-3",
    subSize: "text-[11px]",
  },
  xl: {
    mark: 52,
    fontSize: "text-2xl",
    gap: "gap-3.5",
    subSize: "text-xs",
  },
};

export function CodeQuestMark({
  size = 32,
  className = "",
  theme = "dark",
}: {
  size?: number;
  className?: string;
  theme?: "dark" | "light" | "auto";
}) {
  const isLight = theme === "light";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`cq-cyan-grad-${size}`}
          x1="0"
          y1="0"
          x2="44"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient
          id={`cq-volt-grad-${size}`}
          x1="44"
          y1="0"
          x2="0"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#DFFF00" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient
          id={`cq-shard-glow-${size}`}
          x1="22"
          y1="6"
          x2="22"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <filter
          id={`cq-glow-${size}`}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Rounded Base Tile */}
      <rect
        x="1.5"
        y="1.5"
        width="41"
        height="41"
        rx="9.5"
        fill={isLight ? "#0F172A" : "#0C1322"}
        stroke={isLight ? "#CBD5E1" : "#1E293B"}
        strokeWidth="1.5"
      />

      {/* Left Code Chevron < */}
      <path
        d="M16 14L8 22L16 30"
        stroke={`url(#cq-cyan-grad-${size})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right Code Chevron > */}
      <path
        d="M28 14L36 22L28 30"
        stroke={`url(#cq-volt-grad-${size})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Center Quest Compass Needle / Adventure Shard */}
      <polygon
        points="22,7 24.5,22 22,25 19.5,22"
        fill={`url(#cq-shard-glow-${size})`}
        filter={`url(#cq-glow-${size})`}
      />
      <polygon
        points="22,37 24.5,22 22,19 19.5,22"
        fill={`url(#cq-volt-grad-${size})`}
      />

      {/* Cross-axial Needle Wings */}
      <polygon
        points="15.5,22 22,20.5 25,22 22,23.5"
        fill="#38BDF8"
      />
      <polygon
        points="28.5,22 22,20.5 19,22 22,23.5"
        fill="#A3E635"
      />

      {/* Core North Star Spark */}
      <circle cx="22" cy="22" r="2" fill="#FFFFFF" />
    </svg>
  );
}

export function CodeQuestLogo({
  variant = "full",
  size = "md",
  theme = "dark",
  subtitle = false,
  className = "",
  href = "/",
  badge,
}: CodeQuestLogoProps) {
  const cfg = SIZE_MAP[size] || SIZE_MAP.md;
  const isLight = theme === "light";

  const content = (
    <div
      className={`inline-flex items-center ${cfg.gap} select-none group ${className}`}
      aria-label="CodeQuest"
    >
      {/* Icon Mark */}
      {variant !== "wordmark" && (
        <CodeQuestMark size={cfg.mark} theme={theme} />
      )}

      {/* Wordmark */}
      {variant !== "icon" && (
        <div className="flex flex-col min-w-0 leading-none">
          <div className="flex items-baseline gap-0.5">
            <span
              className={`font-display font-extrabold tracking-tight ${cfg.fontSize} ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              Code
            </span>
            <span
              className={`font-display font-extrabold tracking-tight ${cfg.fontSize} bg-gradient-to-r from-cyan-400 to-volt bg-clip-text text-transparent`}
            >
              Quest
            </span>

            {badge && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-volt/10 text-volt border border-volt/20">
                {badge}
              </span>
            )}
          </div>

          {subtitle && (
            <span
              className={`font-mono uppercase tracking-widest ${cfg.subSize} ${
                isLight ? "text-slate-500" : "text-slate-400"
              } mt-0.5 truncate`}
            >
              {typeof subtitle === "string" ? subtitle : "Combat • Duels • Hiring"}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center hover:opacity-95 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
}

export default CodeQuestLogo;
