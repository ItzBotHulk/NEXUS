"use client";

import { useState, useEffect, useRef } from "react";
import {
  Search,
  Bell,
  Flame,
  Shield,
  User,
  Building2,
  Sparkles,
  Check,
  CheckCheck,
  Code2,
  Users,
  Trophy,
  Briefcase,
  X,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";

interface HeaderProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

interface SearchResults {
  problems: Array<{ id: string; title: string; slug: string; difficulty: string; category: string }>;
  users: Array<{ id: string; username: string; profile: { rating: number; currentRank: string } | null }>;
  communities: Array<{ id: string; name: string; slug: string; description: string | null; _count: { members: number } }>;
  challenges: Array<{ id: string; title: string; slug: string; jobRole: string | null; minRatingRequired: number; company: { name: string } }>;
}

export function DashboardHeader({ user }: HeaderProps) {
  const { data: session } = useSession();
  const isCompany = (session?.user as { role?: string })?.role === "COMPANY";
  const displayName = session?.user?.name || user?.name || (isCompany ? "Company Team" : "Coder");

  // Dynamic user stats in header
  const [userRating, setUserRating] = useState<number>(1200);
  const [userRank, setUserRank] = useState<string>("BRONZE");
  const [userStreak, setUserStreak] = useState<number>(0);

  // Notifications State
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Fetch initial profile stats
  useEffect(() => {
    if (!isCompany) {
      fetch("/api/user/profile")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.profile) {
            setUserRating(data.profile.rating || 1200);
            setUserRank(data.profile.currentRank || "BRONZE");
            setUserStreak(data.profile.currentStreak || 0);
          }
        })
        .catch(() => {});
    }
  }, [isCompany]);

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark single notification as read
  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  // Debounced search
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults(null);
      setSearching(false);
      return;
    }

    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
          setShowSearch(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Outside click listener for popovers
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(e.target as Node)
      ) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasAnyResults =
    searchResults &&
    (searchResults.problems.length > 0 ||
      searchResults.users.length > 0 ||
      searchResults.communities.length > 0 ||
      searchResults.challenges.length > 0);

  return (
    <header className="h-16 border-b border-surface-border bg-surface/80 glass-panel px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Search Input with Global Popover */}
      <div ref={searchRef} className="relative w-72 sm:w-80">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onFocus={() => {
            if (searchResults) setShowSearch(true);
          }}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            isCompany
              ? "Search problems, candidates, topics..."
              : "Search problems, developers, guilds..."
          }
          className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-background/80 border border-surface-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-nexus-purple transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => {
              setSearchQuery("");
              setSearchResults(null);
              setShowSearch(false);
            }}
            className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Global Search Results Dropdown */}
        {showSearch && searchResults && (
          <div className="absolute left-0 top-full mt-2 w-96 max-h-96 overflow-y-auto glass-card bg-[#0C0F17] border border-surface-border rounded-2xl shadow-2xl p-3 z-50 space-y-3">
            {!hasAnyResults ? (
              <div className="py-6 text-center text-xs text-slate-400 font-mono">
                No matching results found for &quot;{searchQuery}&quot;
              </div>
            ) : (
              <>
                {/* Problems */}
                {searchResults.problems.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 font-mono px-2 mb-1 flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5 text-nexus-purpleGlow" /> Problems
                    </div>
                    <div className="space-y-1">
                      {searchResults.problems.map((p) => (
                        <Link
                          key={p.id}
                          href={`/problems/${p.slug}`}
                          onClick={() => setShowSearch(false)}
                          className="flex items-center justify-between p-2 rounded-xl hover:bg-surface-hover transition-colors text-xs"
                        >
                          <span className="font-bold text-white truncate">{p.title}</span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                              p.difficulty === "HARD"
                                ? "bg-rose-500/20 text-rose-400"
                                : p.difficulty === "MEDIUM"
                                ? "bg-amber-500/20 text-amber-400"
                                : "bg-emerald-500/20 text-emerald-400"
                            }`}
                          >
                            {p.difficulty}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Developers */}
                {searchResults.users.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 font-mono px-2 mb-1 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-nexus-cyan" /> Developers
                    </div>
                    <div className="space-y-1">
                      {searchResults.users.map((u) => (
                        <Link
                          key={u.id}
                          href="/leaderboard"
                          onClick={() => setShowSearch(false)}
                          className="flex items-center justify-between p-2 rounded-xl hover:bg-surface-hover transition-colors text-xs"
                        >
                          <span className="font-bold text-white truncate">{u.username}</span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {u.profile?.rating || 1200} ELO • {u.profile?.currentRank || "BRONZE"}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Communities */}
                {searchResults.communities.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 font-mono px-2 mb-1 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-nexus-blue" /> Guilds & Channels
                    </div>
                    <div className="space-y-1">
                      {searchResults.communities.map((c) => (
                        <Link
                          key={c.id}
                          href="/communities"
                          onClick={() => setShowSearch(false)}
                          className="flex items-center justify-between p-2 rounded-xl hover:bg-surface-hover transition-colors text-xs"
                        >
                          <span className="font-bold text-white truncate">{c.name}</span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {c._count.members} Members
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Challenges */}
                {searchResults.challenges.length > 0 && (
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 font-mono px-2 mb-1 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-emerald-400" /> Hiring Challenges
                    </div>
                    <div className="space-y-1">
                      {searchResults.challenges.map((ch) => (
                        <Link
                          key={ch.id}
                          href={`/opportunities/contest/${ch.id}`}
                          onClick={() => setShowSearch(false)}
                          className="flex items-center justify-between p-2 rounded-xl hover:bg-surface-hover transition-colors text-xs"
                        >
                          <div className="truncate">
                            <span className="font-bold text-white">{ch.title}</span>
                            <span className="text-[10px] text-slate-400 block">{ch.company.name}</span>
                          </div>
                          <span className="text-[10px] font-mono text-amber-400 shrink-0">
                            {ch.minRatingRequired}+ Gate
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* User Stats & Profile Controls */}
      <div className="flex items-center gap-4">
        {isCompany ? (
          // Company Recruiter Indicators
          <>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-nexus-blue/10 border border-nexus-blue/20 text-nexus-blue text-xs font-bold">
              <Building2 className="w-3.5 h-3.5" /> Verified Recruiter
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" /> Active Hiring Plan
            </div>
          </>
        ) : (
          // Developer Arena Indicators (Real dynamic state)
          <>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold font-mono">
              <Flame className="w-3.5 h-3.5 fill-amber-400" /> {userStreak} Day Streak
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-nexus-purple/10 border border-nexus-purple/30 text-nexus-purpleGlow text-xs font-bold font-mono">
              <Shield className="w-3.5 h-3.5" /> {userRank} ({userRating})
            </div>
          </>
        )}

        {/* Notifications Popover Dropdown */}
        <div ref={notificationRef} className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-surface-card hover:bg-surface-hover text-slate-400 hover:text-white border border-surface-border transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.2 bg-rose-500 text-white font-mono text-[9px] font-extrabold rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 glass-card bg-[#0C0F17] border border-surface-border rounded-2xl shadow-2xl p-4 z-50 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-surface-border">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-nexus-purpleGlow" /> Notifications
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-nexus-purple/20 text-nexus-purpleGlow text-[10px] font-mono">
                      {unreadCount} new
                    </span>
                  )}
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] text-slate-400 hover:text-nexus-cyan transition-colors flex items-center gap-1"
                  >
                    <CheckCheck className="w-3 h-3" /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto space-y-2 divide-y divide-surface-border/50">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500 font-mono">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleMarkAsRead(n.id)}
                      className={`pt-2 first:pt-0 p-2 rounded-xl transition-all cursor-pointer ${
                        n.isRead ? "opacity-60 hover:opacity-90" : "bg-nexus-purple/10 border border-nexus-purple/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-white">{n.title}</h4>
                        {!n.isRead && (
                          <button
                            onClick={(e) => handleMarkAsRead(n.id, e)}
                            className="text-slate-400 hover:text-emerald-400 text-[10px]"
                            title="Mark as read"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{n.message}</p>
                      {n.link && (
                        <Link
                          href={n.link}
                          onClick={() => setShowNotifications(false)}
                          className="inline-flex items-center gap-1 text-[10px] text-nexus-cyan hover:underline mt-1 font-mono"
                        >
                          View Details <ExternalLink className="w-2.5 h-2.5" />
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar Link */}
        <Link
          href={isCompany ? "/company/profile" : "/profile"}
          className="flex items-center gap-2.5 pl-2 border-l border-surface-border hover:opacity-90 transition-opacity"
        >
          <div
            className={`w-8 h-8 rounded-full p-0.5 ${
              isCompany
                ? "bg-gradient-to-tr from-nexus-blue to-emerald-500"
                : "bg-gradient-to-tr from-nexus-purple to-nexus-blue"
            }`}
          >
            <div className="w-full h-full rounded-full bg-background flex items-center justify-center font-bold text-xs text-white">
              {displayName[0]?.toUpperCase() || "A"}
            </div>
          </div>
          <div className="hidden sm:block text-left">
            <span className="text-xs font-bold text-white block leading-tight">{displayName}</span>
            <span className="text-[10px] text-slate-400 block font-mono">
              {isCompany ? "Recruiter" : "Developer"}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
