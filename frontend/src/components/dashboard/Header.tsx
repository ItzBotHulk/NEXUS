"use client";

import { useState } from "react";
import { Search, Bell, Flame, Shield, User, Building2, Sparkles, Terminal } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";

interface HeaderProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function DashboardHeader({ user }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const { data: session } = useSession();

  const isCompany = (session?.user as { role?: string })?.role === "COMPANY";
  const displayName = session?.user?.name || user?.name || (isCompany ? "Company Team" : "Coder");

  return (
    <header className="h-16 border-b border-canvas-hairline bg-canvas-subtle/80 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Search Input with Command Prompt Style */}
      <div className="relative w-72">
        <Search className="w-3.5 h-3.5 text-editorial-dim absolute left-3 top-3" />
        <input
          type="text"
          placeholder={
            isCompany
              ? "Search candidates, challenges... ⌘K"
              : "Search problems, duels, peers... ⌘K"
          }
          className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-canvas-card border border-canvas-hairline text-xs font-mono text-editorial-white placeholder-editorial-dim focus:outline-none focus:border-volt transition-all"
        />
      </div>

      {/* User Stats & Profile Controls */}
      <div className="flex items-center gap-4">
        {isCompany ? (
          <>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-canvas-card border border-canvas-hairline text-accent-cyan text-xs font-mono font-bold">
              <Building2 className="w-3 h-3" /> VERIFIED RECRUITER
            </div>
          </>
        ) : (
          <>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-canvas-card border border-canvas-hairline text-combat-medium text-xs font-mono font-bold">
              <Flame className="w-3.5 h-3.5 fill-combat-medium" /> 5 DAY STREAK
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-canvas-card border border-canvas-hairline text-volt text-xs font-mono font-bold">
              <Shield className="w-3 h-3" /> DIAMOND I (1850)
            </div>
          </>
        )}

        {/* Notifications Icon */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-canvas-card hover:bg-canvas-float text-editorial-dim hover:text-editorial-white border border-canvas-hairline transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-volt absolute top-1.5 right-1.5" />
          </button>
        </div>

        {/* User Profile Capsule */}
        <Link
          href={isCompany ? "/company/profile" : "/profile"}
          className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-canvas-card border border-canvas-hairline hover:border-volt transition-all group"
        >
          <div className="w-6 h-6 rounded-full bg-canvas-float flex items-center justify-center text-volt text-xs font-mono font-bold">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs font-mono text-editorial-white group-hover:text-volt transition-colors">
            {displayName.split(" ")[0]}
          </span>
        </Link>
      </div>
    </header>
  );
}
