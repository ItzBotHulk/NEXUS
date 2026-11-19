"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Shield,
  Circle,
} from "lucide-react";
import { APP_NAVIGATION, NavItemConfig } from "@/config/navigation";
import { VoicePill } from "./VoicePill";
import { useSession } from "next-auth/react";
import { getTierForRating } from "@/config/businessRules";

interface AppLeftSidebarProps {
  isStudioMode?: boolean;
  isBattleMode?: boolean;
}

export function AppLeftSidebar({
  isStudioMode = false,
  isBattleMode = false,
}: AppLeftSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Auto-collapse in problem studio or battle to maximize editor / arena space
  useEffect(() => {
    if (isStudioMode || isBattleMode) {
      setIsCollapsed(true);
    } else {
      const saved = localStorage.getItem("nexus_sidebar_collapsed");
      if (saved !== null) {
        setIsCollapsed(saved === "true");
      }
    }
  }, [isStudioMode, isBattleMode]);

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem("nexus_sidebar_collapsed", String(next));
  };

  const username = session?.user?.name || (session?.user as any)?.username || "developer";
  const userRating = (session?.user as any)?.profile?.rating || 1186;
  const tier = getTierForRating(userRating);

  return (
    <aside
      className={`h-full bg-[#0E131F] border-r border-[#1E2638] flex flex-col justify-between transition-all duration-200 select-none shrink-0 z-20 ${
        isCollapsed ? "w-16" : "w-56"
      }`}
    >
      {/* Top: Navigation list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {/* Toggle Collapse button */}
        <div className="flex justify-end pb-1">
          <button
            type="button"
            onClick={toggleCollapsed}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1 rounded text-slate-500 hover:text-white hover:bg-[#181C26] transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {APP_NAVIGATION.map((item: NavItemConfig) => {
          const isActive = item.exactMatch
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              title={isCollapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors relative group ${
                isActive
                  ? "bg-cyan-950/50 text-cyan-300 font-semibold border border-cyan-800/40"
                  : "text-[#9EABC0] hover:text-white hover:bg-[#141A26]"
              } ${isCollapsed ? "justify-center px-0" : ""}`}
            >
              {/* Active Indicator Bar */}
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-cyan-400" />
              )}

              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? "text-cyan-400" : "text-slate-400 group-hover:text-white"
                }`}
              />

              {!isCollapsed && <span className="truncate">{item.label}</span>}

              {/* Badge for Communities or Unread */}
              {!isCollapsed && item.badgeSource === "unreadCommunities" && (
                <span className="ml-auto px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-[#1E2638] text-cyan-400">
                  3
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Bottom: Voice Pill (when active) + User Status Profile */}
      <div className="p-2 border-t border-[#1E2638] space-y-2 bg-[#0E131F]">
        {/* Voice Pill is docked here and visible ONLY when connected */}
        <VoicePill />

        {/* User Status Bar */}
        <div className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-[#141A26] transition-colors">
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full bg-[#181C26] border border-[#26334D] flex items-center justify-center font-bold text-xs text-slate-200 overflow-hidden">
              {username.slice(0, 2).toUpperCase()}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 bg-[#0E131F] rounded-full p-0.5">
              <div className="h-2 w-2 rounded-full bg-emerald-500" title="Online" />
            </div>
          </div>

          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <span className="text-xs font-semibold text-[#EEF1F5] block truncate leading-tight">
                {username}
              </span>
              <span className="text-[10px] text-[#9EABC0] font-mono block truncate">
                {tier.name} • {userRating} Elo
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
