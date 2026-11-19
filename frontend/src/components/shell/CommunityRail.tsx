"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Terminal, Plus, Compass, Swords, Code2, Sparkles } from "lucide-react";
import { ShellCommunity } from "@/lib/shellMockData";
import { CommunityIcon } from "@/components/communities/CommunityIcon";

interface CommunityRailProps {
  communities: ShellCommunity[];
  activeCommunityId: string | null;
  onSelectCommunity: (id: string | null) => void;
  isStudioMode?: boolean;
}

export function CommunityRail({
  communities,
  activeCommunityId,
  onSelectCommunity,
  isStudioMode = false,
}: CommunityRailProps) {
  const [hoveredGuild, setHoveredGuild] = useState<string | null>(null);

  return (
    <nav
      aria-label="Community navigation"
      className="w-[72px] h-full bg-[#0E1117] border-r border-[#1E2430] flex flex-col items-center py-3 gap-2 z-40 select-none shrink-0"
    >
      {/* 1. CodeQuest Home / Hub Button */}
      <div
        className="relative group flex items-center justify-center w-full"
        onMouseEnter={() => setHoveredGuild("home")}
        onMouseLeave={() => setHoveredGuild(null)}
      >
        {/* Discord Left Indicator Pill */}
        <span
          className={`absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200 ${
            activeCommunityId === null
              ? "h-10 opacity-100"
              : hoveredGuild === "home"
              ? "h-5 opacity-80"
              : "h-0 opacity-0"
          }`}
        />

        <button
          onClick={() => onSelectCommunity(null)}
          title="CodeQuest Global Arena"
          className={`w-12 h-12 flex items-center justify-center transition-all duration-200 relative ${
            activeCommunityId === null
              ? "bg-[#00C8E5] text-[#0A0D12] rounded-2xl"
              : "bg-[#181C26] text-[#C4CFDD] hover:bg-[#00C8E5] hover:text-[#0A0D12] rounded-3xl hover:rounded-2xl"
          }`}
        >
          <Code2 className="w-6 h-6 stroke-[2.2]" />
        </button>

        {/* Hover Tooltip */}
        {hoveredGuild === "home" && (
          <div className="absolute left-[80px] px-3 py-1.5 bg-[#1F2533] text-white text-xs font-semibold rounded-md shadow-xl border border-[#2B3547] whitespace-nowrap z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
            CodeQuest Global Arena
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="w-8 h-[2px] bg-[#1E2430] my-1 rounded-full" />

      {/* 2. Guild Server Avatars List */}
      <div className="flex-1 w-full flex flex-col items-center gap-2.5 overflow-y-auto overflow-x-hidden py-1">
        {communities.map((guild) => {
          const isActive = activeCommunityId === guild.id;
          const isHovered = hoveredGuild === guild.id;

          return (
            <div
              key={guild.id}
              className="relative group flex items-center justify-center w-full"
              onMouseEnter={() => setHoveredGuild(guild.id)}
              onMouseLeave={() => setHoveredGuild(null)}
            >
              {/* Discord Left Indicator Pill */}
              <span
                style={{ backgroundColor: guild.accentColor || "#00C8E5" }}
                className={`absolute left-0 w-1 rounded-r-full transition-all duration-200 ${
                  isActive
                    ? "h-10 opacity-100"
                    : isHovered
                    ? "h-5 opacity-80"
                    : "h-0 opacity-0"
                }`}
              />

              <button
                onClick={() => onSelectCommunity(guild.id)}
                style={{
                  backgroundColor: isActive ? "#202636" : undefined,
                  borderColor: isActive ? guild.accentColor : "transparent",
                  color: isActive ? guild.accentColor : undefined,
                }}
                className={`w-12 h-12 font-bold text-xs flex items-center justify-center transition-all duration-200 relative ${
                  isActive
                    ? "rounded-2xl text-white border-2"
                    : "bg-[#181C26] text-[#9EABC0] hover:text-white hover:bg-[#202636] rounded-3xl hover:rounded-2xl border border-transparent"
                }`}
              >
                <CommunityIcon
                  iconKey={guild.iconKey || guild.iconText}
                  name={guild.name}
                  accentColor={guild.accentColor}
                  size="sm"
                />

                {/* Unread Message Badge Indicator */}
                {guild.unreadCount && guild.unreadCount > 0 && !isActive ? (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#F43F5E] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-4 ring-[#0E1117] shadow-sm">
                    {guild.unreadCount}
                  </span>
                ) : null}
              </button>

              {/* Server Name Tooltip */}
              {isHovered && (
                <div className="absolute left-[80px] px-3 py-1.5 bg-[#1F2533] text-white text-xs font-semibold rounded-md shadow-xl border border-[#2B3547] whitespace-nowrap z-50 pointer-events-none flex items-center gap-2 animate-in fade-in zoom-in-95 duration-150">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: guild.accentColor }}
                  />
                  <span>{guild.name}</span>
                  <span className="text-[10px] text-[#9EABC0] font-mono">
                    ({(guild.memberCount || 1240).toLocaleString()})
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* Join / Discover Communities Button */}
        <div
          className="relative group flex items-center justify-center w-full"
          onMouseEnter={() => setHoveredGuild("explore")}
          onMouseLeave={() => setHoveredGuild(null)}
        >
          <span
            className={`absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200 ${
              hoveredGuild === "explore" ? "h-5 opacity-80" : "h-0 opacity-0"
            }`}
          />
          <Link
            href="/communities"
            className="w-12 h-12 rounded-3xl hover:rounded-2xl bg-[#181C26] text-[#9EABC0] hover:text-[#00C8E5] hover:bg-[#202636] flex items-center justify-center transition-all duration-200 border border-dashed border-[#2B3547] hover:border-[#00C8E5]/50 group"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
          </Link>
          {hoveredGuild === "explore" && (
            <div className="absolute left-[80px] px-3 py-1.5 bg-[#1F2533] text-white text-xs font-semibold rounded-md shadow-xl border border-[#2B3547] whitespace-nowrap z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
              Explore & Join Guilds
            </div>
          )}
        </div>
      </div>

      {/* 3. Quick 1v1 Battle Arena Shortcut */}
      <div
        className="relative group flex items-center justify-center w-full"
        onMouseEnter={() => setHoveredGuild("battle")}
        onMouseLeave={() => setHoveredGuild(null)}
      >
        <span
          className={`absolute left-0 w-1 bg-[#C084FC] rounded-r-full transition-all duration-200 ${
            hoveredGuild === "battle" ? "h-5 opacity-80" : "h-0 opacity-0"
          }`}
        />
        <Link
          href="/battle"
          className="w-12 h-12 rounded-3xl hover:rounded-2xl bg-[#181C26] text-[#C4CFDD] hover:text-[#C084FC] hover:bg-[#202636] flex items-center justify-center transition-all duration-200 border border-transparent hover:border-[#C084FC]/40"
        >
          <Swords className="w-5 h-5" />
        </Link>
        {hoveredGuild === "battle" && (
          <div className="absolute left-[80px] px-3 py-1.5 bg-[#1F2533] text-[#C084FC] text-xs font-semibold rounded-md shadow-xl border border-[#2B3547] whitespace-nowrap z-50 pointer-events-none flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-150">
            <Swords className="w-3.5 h-3.5" />
            <span>1v1 Competitive Arena</span>
          </div>
        )}
      </div>
    </nav>
  );
}
