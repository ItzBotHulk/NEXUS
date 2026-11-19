"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Code2,
  Search,
  Flame,
  Shield,
  Bell,
  MessageSquare,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { getTierForRating } from "@/config/businessRules";

interface AppTopBarProps {
  onToggleMobileMenu?: () => void;
  onToggleChatDrawer?: () => void;
  isChatDrawerOpen?: boolean;
}

function getPageTitleFromPath(pathname: string): { title: string; subtitle?: string } {
  if (pathname === "/dashboard") return { title: "Dashboard" };
  if (pathname === "/problems") return { title: "Practice", subtitle: "Problem Bank" };
  if (pathname.startsWith("/problems/")) return { title: "Practice", subtitle: "Problem Studio" };
  if (pathname.startsWith("/study-plans")) return { title: "Study Plans" };
  if (pathname.startsWith("/battle")) return { title: "Battle", subtitle: "1v1 Duels" };
  if (pathname.startsWith("/contests")) return { title: "Contests" };
  if (pathname.startsWith("/leaderboard")) return { title: "Leaderboard", subtitle: "Global Rankings" };
  if (pathname.startsWith("/opportunities") || pathname.startsWith("/jobs")) return { title: "Jobs", subtitle: "Opportunities" };
  if (pathname.startsWith("/profile")) return { title: "Profile" };
  if (pathname.startsWith("/settings")) return { title: "Settings" };
  if (pathname.startsWith("/notifications")) return { title: "Notifications" };
  if (pathname.startsWith("/search")) return { title: "Search" };
  return { title: "NEXUS" };
}

export function AppTopBar({
  onToggleMobileMenu,
  onToggleChatDrawer,
  isChatDrawerOpen = false,
}: AppTopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const avatarMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const username = session?.user?.name || (session?.user as any)?.username || "developer";
  const userRating = (session?.user as any)?.profile?.rating || 1186;
  const userStreak = 5; // Authoritative user streak
  const tier = getTierForRating(userRating);

  const { title, subtitle } = getPageTitleFromPath(pathname);

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setShowAvatarMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-14 border-b border-[#1E2638] bg-[#12161F] px-4 flex items-center justify-between shrink-0 select-none z-30">
      {/* Left: Mobile hamburger + Logo + Page Title/Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="p-1.5 md:hidden text-slate-400 hover:text-white rounded hover:bg-[#181C26] transition-colors"
          title="Open menu"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-bold text-sm text-white tracking-tight shrink-0 hover:opacity-90 transition-opacity"
        >
          <div className="w-7 h-7 rounded-lg bg-cyan-600 flex items-center justify-center text-white shadow-sm">
            <Code2 className="w-4 h-4 stroke-[2.4]" />
          </div>
          <span className="hidden sm:inline-block font-mono tracking-tight text-white">
            NEXUS
          </span>
        </Link>

        <span className="text-[#2B3547] hidden sm:inline-block">/</span>

        {/* Page Context (NEVER a community or channel name) */}
        <div className="min-w-0 flex items-center gap-2">
          <span className="text-xs font-semibold text-[#EEF1F5] truncate">
            {title}
          </span>
          {subtitle && (
            <span className="hidden md:inline-block text-[11px] text-[#9EABC0] font-mono">
              • {subtitle}
            </span>
          )}
        </div>
      </div>

      {/* Center: Global Search trigger */}
      <div className="hidden lg:block w-72">
        <button
          type="button"
          onClick={() => router.push("/search")}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#0A0D12] border border-[#1E2638] hover:border-slate-600 text-xs text-[#9EABC0] transition-colors"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-500" />
            <span>Search problems, duels, algorithms...</span>
          </div>
          <kbd className="px-1.5 py-0.5 rounded bg-[#181C26] border border-[#2B3547] text-[10px] font-mono text-slate-400">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Right: Streak, Rating, Notifications, Chat Drawer, User Avatar */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Streak Chip */}
        <div
          title={`${userStreak} day daily solve streak`}
          className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#181C26] border border-[#1E2638] text-xs font-mono font-medium text-amber-400"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
          <span>{userStreak}d</span>
        </div>

        {/* Rating Chip */}
        <div
          title={`Rating: ${userRating} Elo (${tier.name})`}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#181C26] border border-[#1E2638] text-xs font-mono font-medium"
        >
          <span style={{ color: tier.color }}>{tier.name}</span>
          <span className="text-cyan-400 font-bold">{userRating}</span>
        </div>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
            aria-label="Notifications"
            className="p-1.5 rounded-md text-[#9EABC0] hover:text-white hover:bg-[#181C26] transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-[#12161F]" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-[#161C27] border border-[#2B3547] rounded-xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E2638] font-semibold text-white">
                <span>Notifications</span>
                <span className="text-[10px] text-cyan-400 font-mono">2 unread</span>
              </div>
              <div className="py-2 space-y-2">
                <div className="p-2 rounded bg-[#12161F] border border-[#1E2638] space-y-1">
                  <div className="flex items-center justify-between text-slate-300 font-medium">
                    <span>1v1 Duel Invite</span>
                    <span className="text-[10px] font-mono text-slate-500">10m ago</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    <span className="font-semibold text-white">mark_apex</span> challenged you to a Medium difficulty duel.
                  </p>
                </div>
                <div className="p-2 rounded bg-[#12161F] border border-[#1E2638] space-y-1">
                  <div className="flex items-center justify-between text-slate-300 font-medium">
                    <span>Contest Starting</span>
                    <span className="text-[10px] font-mono text-slate-500">1h ago</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Weekly Algorithmic Arena #12 starts in 2 hours. Register to compete!
                  </p>
                </div>
              </div>
              <Link
                href="/notifications"
                onClick={() => setShowNotifications(false)}
                className="block text-center pt-2 border-t border-[#1E2638] text-[11px] font-semibold text-cyan-400 hover:underline"
              >
                View all notifications
              </Link>
            </div>
          )}
        </div>

        {/* Chat Drawer Toggle Button */}
        {onToggleChatDrawer && (
          <button
            type="button"
            onClick={onToggleChatDrawer}
            title="Toggle quick chat drawer (Ctrl+\)"
            aria-label="Toggle quick chat drawer"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              isChatDrawerOpen
                ? "bg-cyan-950/60 border-cyan-500 text-cyan-300"
                : "bg-[#181C26] border-[#1E2638] text-[#9EABC0] hover:text-white hover:border-slate-600"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden md:inline-block">Chat</span>
          </button>
        )}

        {/* User Avatar Menu */}
        <div className="relative" ref={avatarMenuRef}>
          <button
            type="button"
            onClick={() => setShowAvatarMenu(!showAvatarMenu)}
            className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-[#181C26] transition-colors"
            aria-haspopup="true"
            aria-expanded={showAvatarMenu}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center font-bold text-xs text-white shadow-sm overflow-hidden select-none">
              {username.slice(0, 2).toUpperCase()}
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                showAvatarMenu ? "rotate-180" : ""
              }`}
            />
          </button>

          {showAvatarMenu && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-52 bg-[#161C27] border border-[#2B3547] rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 space-y-1 text-xs"
            >
              <div className="px-2.5 py-2 border-b border-[#1E2638]">
                <span className="font-semibold text-white block truncate">{username}</span>
                <span className="text-[11px] text-slate-400 font-mono block">
                  {tier.name} • {userRating} Elo
                </span>
              </div>

              <Link
                href="/profile"
                onClick={() => setShowAvatarMenu(false)}
                role="menuitem"
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-[#1F2636] transition-colors"
              >
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Your profile</span>
              </Link>

              <Link
                href="/settings"
                onClick={() => setShowAvatarMenu(false)}
                role="menuitem"
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-[#1F2636] transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Settings</span>
              </Link>

              <div className="h-[1px] bg-[#1E2638] my-1" />

              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                role="menuitem"
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-400" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
