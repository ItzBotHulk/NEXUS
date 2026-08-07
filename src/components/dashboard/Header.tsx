"use client";

import { useState } from "react";
import { Search, Bell, Flame, Shield, User, ChevronDown } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function DashboardHeader({ user }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="h-16 border-b border-surface-border bg-surface/80 glass-panel px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Search Input */}
      <div className="relative w-72">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search problems, topics, users..."
          className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-background/80 border border-surface-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-nexus-purple transition-all"
        />
      </div>

      {/* User Stats & Profile Controls */}
      <div className="flex items-center gap-4">
        {/* Streak Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold font-mono">
          <Flame className="w-4 h-4 fill-amber-400" /> 5 Day Streak
        </div>

        {/* Rank Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-nexus-purple/10 border border-nexus-purple/30 text-nexus-purpleGlow text-xs font-bold font-mono">
          <Shield className="w-3.5 h-3.5" /> DIAMOND (1850)
        </div>

        {/* Notifications Icon */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-surface-card hover:bg-surface-hover text-slate-400 hover:text-white border border-surface-border transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-nexus-purpleGlow animate-ping" />
          </button>
        </div>

        {/* User Profile Avatar Link */}
        <Link
          href="/profile"
          className="flex items-center gap-2.5 pl-2 border-l border-surface-border hover:opacity-90 transition-opacity"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-nexus-purple to-nexus-blue p-0.5">
            <div className="w-full h-full rounded-full bg-background flex items-center justify-center font-bold text-xs text-white">
              {user?.name?.[0]?.toUpperCase() || "A"}
            </div>
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold text-white">{user?.name || "alex_coder"}</div>
            <div className="text-[10px] text-slate-400">Competitive Coder</div>
          </div>
        </Link>
      </div>
    </header>
  );
}
