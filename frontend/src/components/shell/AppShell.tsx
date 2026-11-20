"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  MessageSquare,
  Menu,
  X,
  ChevronRight,
  Hash,
  Trophy,
  Swords,
  Code2,
  Bell,
  Search,
  Flame,
  Check,
  CheckCheck,
  ExternalLink,
  Shield,
  Briefcase,
  Users,
} from "lucide-react";
import {
  MOCK_COMMUNITIES,
  MOCK_MEMBERS,
  ShellCommunity,
  ShellUser,
  PresenceStatus,
} from "@/lib/shellMockData";
import { CommunityRail } from "./CommunityRail";
import { ChannelSidebar } from "./ChannelSidebar";
import { MemberRoster } from "./MemberRoster";
import { CollapsibleChatDrawer } from "./CollapsibleChatDrawer";
import { FloatingVoiceCapsule } from "./FloatingVoiceCapsule";
import { MobileTabBar } from "./MobileTabBar";
import { OfflineBanner } from "@/components/ui/OfflineBanner";
import { useVoice } from "@/components/providers/VoiceProvider";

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

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isCompany = (session?.user as { role?: string })?.role === "COMPANY";

  // Check if current view is a workspace (Studio or Battle or Contest)
  const isStudioMode = pathname.startsWith("/problems/") && pathname !== "/problems";
  const isBattleMode = pathname === "/battle" || pathname.startsWith("/battle/");
  const isCommunities = pathname.startsWith("/communities");
  const isWorkspace = isStudioMode || isBattleMode;
  const isChannelSidebarHidden = isCommunities;

  // Active guild & channel state
  const [communities, setCommunities] = useState<ShellCommunity[]>(MOCK_COMMUNITIES);
  const [activeCommunityId, setActiveCommunityId] = useState<string | null>("guild-nexus");
  const [activeChannelId, setActiveChannelId] = useState<string>("general-algorithms");
  const [members, setMembers] = useState<ShellUser[]>(MOCK_MEMBERS);

  // Chat drawer state (closed by default in studio mode per spec)
  const [isChatDrawerOpen, setIsChatDrawerOpen] = useState(false);

  // Mobile sidebar drawer open/close
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Header notifications & search state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const [userStats, setUserStats] = useState({ rating: 1000, rank: "Bronze", streak: 0 });

  const activeCommunity = communities.find((c) => c.id === activeCommunityId) || communities[0];
  const voice = useVoice();

  // Fetch real communities from API
  useEffect(() => {
    fetch("/api/communities")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: ShellCommunity[] = data.map((c: any) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            iconText: c.icon || c.name.slice(0, 2).toUpperCase(),
            accentColor: c.slug === "nexus-official" ? "#00C8E5" : "#38BDF8",
            memberCount: c._count?.members || c.members?.length || 1,
            unreadCount: 0,
            channels: (c.channels || []).map((ch: any) => ({
              id: ch.id,
              name: ch.name,
              type: ch.type?.toLowerCase() === "voice" ? "voice" : "text",
              unreadCount: 0,
              voiceParticipants: [],
            })),
          }));
          setCommunities(mapped);
          if (mapped[0]) {
            setActiveCommunityId((prev) => (prev && mapped.some((m) => m.id === prev) ? prev : mapped[0].id));
            if (mapped[0].channels[0]) {
              setActiveChannelId((prev) =>
                prev && mapped[0].channels.some((ch) => ch.id === prev) ? prev : mapped[0].channels[0].id
              );
            }
          }
        }
      })
      .catch(() => {});
  }, []);

  // Fetch real leaderboard users for member roster
  useEffect(() => {
    fetch("/api/leaderboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mappedUsers: ShellUser[] = data.map((u: any, idx: number) => ({
            id: `u_${idx}_${u.name}`,
            username: u.name,
            role: "USER" as const,
            status: (idx === 0 ? "battle" : idx < 3 ? "online" : idx < 5 ? "idle" : "offline") as PresenceStatus,
            activity: idx === 0 ? "Solving Two Sum" : idx === 1 ? "In 1v1 Battle" : "In Practice",
            rating: u.rating,
            rankTitle: u.rankTitle,
          }));
          setMembers(mappedUsers);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch real profile and notifications
  useEffect(() => {
    if (!isCompany) {
      fetch("/api/user/profile")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.profile) {
            setUserStats({
              rating: data.profile.rating || 1000,
              rank: data.profile.currentRank || "Bronze",
              streak: data.profile.currentStreak || 0,
            });
          }
        })
        .catch(() => {});
    }

    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.notifications) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount || 0);
        }
      })
      .catch(() => {});
  }, [isCompany]);

  // Search debounce
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      setShowSearch(false);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
          setShowSearch(true);
        }
      } catch (e) {
        console.error(e);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside listener for notifications & search popovers
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcut: Ctrl+\ toggles chat drawer, Ctrl+K focuses search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "\\") {
        e.preventDefault();
        setIsChatDrawerOpen((prev) => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.querySelector("input")?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelectCommunity = (id: string | null) => {
    setActiveCommunityId(id);
    if (id) {
      const comm = communities.find((c) => c.id === id);
      if (comm && comm.channels[0]) {
        setActiveChannelId(comm.channels[0].id);
      }
    }
  };

  const handleSelectChannel = (id: string, type: "text" | "voice") => {
    setActiveChannelId(id);
    setMobileMenuOpen(false);
  };

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id }),
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0A0D12] text-[#EEF1F5]">
      {/* 1. Left Community Server Rail (Hidden for Recruiters) */}
      {!isCompany && (
        <div className="hidden md:flex">
          <CommunityRail
            communities={communities}
            activeCommunityId={activeCommunityId}
            onSelectCommunity={handleSelectCommunity}
            isStudioMode={isStudioMode}
          />
        </div>
      )}

      {/* 2. Channel Sidebar (In Studio mode, hidden on small/medium screens to give editor 60%+ width; hidden on Communities where dedicated workspace has own channel switcher) */}
      {!isChannelSidebarHidden && (
        <div
          className={`${
            isStudioMode ? "hidden lg:flex" : "hidden md:flex"
          } transition-all duration-200`}
        >
          <ChannelSidebar
            community={isCompany ? null : activeCommunity}
            activeChannelId={activeChannelId}
            onSelectChannel={handleSelectChannel}
            isCompany={isCompany}
          />
        </div>
      )}

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/80 backdrop-blur-sm">
          {!isCompany && (
            <CommunityRail
              communities={communities}
              activeCommunityId={activeCommunityId}
              onSelectCommunity={(id) => handleSelectCommunity(id)}
              isStudioMode={false}
            />
          )}
          {!isChannelSidebarHidden && (
            <ChannelSidebar
              community={isCompany ? null : activeCommunity}
              activeChannelId={activeChannelId}
              onSelectChannel={(id, type) => {
                handleSelectChannel(id, type);
                setMobileMenuOpen(false);
              }}
              isCompany={isCompany}
            />
          )}
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 p-4 text-[#9EABC0] hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}

      {/* 3. Center Workspace / Main Social View Stage */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Offline & Reconnection Alert Banner */}
        <OfflineBanner />

        {/* Top App Header with Search, Stats & Notifications */}
        <header className="h-14 border-b border-[#1E2430] bg-[#12161F] px-4 flex items-center justify-between shrink-0 z-30">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 md:hidden rounded-lg text-[#9EABC0] hover:text-white hover:bg-[#1A202C] transition-colors"
              title="Open channels menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb Channel / View Context */}
            <div className="flex items-center gap-2 text-xs truncate">
              {!isCompany && (
                <>
                  <span className="font-bold text-[#EEF1F5] truncate max-w-[140px] sm:max-w-none flex items-center gap-1.5">
                    {activeCommunity?.name || "CodeQuest"}
                  </span>
                  <span className="text-[#2B3547]">/</span>
                  <span className="text-[#9EABC0] flex items-center gap-1 font-mono font-medium">
                    <Hash className="w-3.5 h-3.5 text-[#00C8E5]" />
                    {(() => {
                      const foundChannel = activeCommunity?.channels?.find((ch) => ch.id === activeChannelId);
                      const raw = foundChannel?.name || activeChannelId;
                      return !/^c[a-z0-9]{20,}$/i.test(raw) ? raw : "general";
                    })()}
                  </span>
                </>
              )}
              {isCompany && (
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#EEF1F5]">
                    Enterprise Candidate Review
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#00C8E5]/15 text-[#00C8E5]">
                    Verified
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Center Search Input with Instant Results Dropdown */}
          <div ref={searchRef} className="relative hidden md:block w-72 lg:w-96">
            <Search className="w-3.5 h-3.5 text-[#9EABC0] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => {
                if (searchResults) setShowSearch(true);
              }}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problems, duels, algorithms... (Ctrl+K)"
              className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-[#EEF1F5] placeholder:text-[#9EABC0]/60 focus:outline-none focus:border-[#00C8E5] transition-colors"
            />
            <div className="absolute right-2.5 top-2 px-1.5 py-0.5 rounded bg-[#181C26] border border-[#2B3547] text-[10px] font-mono text-[#9EABC0]">
              ⌘K
            </div>

            {/* Search Dropdown Popover */}
            {showSearch && searchResults && (
              <div className="absolute top-10 left-0 right-0 bg-[#161C27] border border-[#2B3547] rounded-xl shadow-2xl p-2 z-50 max-h-96 overflow-y-auto space-y-2 animate-in fade-in zoom-in-95 duration-100">
                {searchResults.problems.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9EABC0] px-2 py-1">
                      Problems
                    </div>
                    {searchResults.problems.slice(0, 4).map((p) => (
                      <Link
                        key={p.id}
                        href={`/problems/${p.slug}`}
                        onClick={() => setShowSearch(false)}
                        className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#1E2636] text-xs text-[#EEF1F5] transition-colors"
                      >
                        <span className="truncate">{p.title}</span>
                        <span className="text-[10px] font-mono text-[#00C8E5]">
                          {p.difficulty}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
                {searchResults.users.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#9EABC0] px-2 py-1">
                      Developers
                    </div>
                    {searchResults.users.slice(0, 3).map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#1E2636] text-xs text-[#EEF1F5]"
                      >
                        <span>{u.username}</span>
                        <span className="text-[10px] font-mono text-[#C084FC]">
                          {u.profile?.rating || 1200} Elo
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Header Controls (Streak, Elo, Notifications, Chat Drawer Toggle) */}
          <div className="flex items-center gap-2.5">
            {!isCompany && (
              <>
                {/* Streak Badge */}
                <div
                  title="Daily algorithmic problem streak"
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] text-xs font-semibold"
                >
                  <Flame className="w-3.5 h-3.5 fill-current animate-pulse" />
                  <span className="font-mono">{userStats.streak}d</span>
                </div>

                {/* Rating Badge */}
                <Link
                  href="/leaderboard"
                  title="Global Elo Rating & Rank Tier"
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C084FC]/10 border border-[#C084FC]/30 text-[#C084FC] text-xs font-semibold hover:bg-[#C084FC]/20 transition-colors"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span className="font-mono">{userStats.rating}</span>
                </Link>
              </>
            )}

            {/* Notification Bell Dropdown */}
            <div ref={notificationRef} className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-lg text-[#9EABC0] hover:text-white hover:bg-[#1A202C] transition-colors relative ${
                  showNotifications ? "bg-[#1A202C] text-white" : ""
                }`}
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[#F43F5E] ring-2 ring-[#12161F]" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-11 w-80 bg-[#161C27] border border-[#2B3547] rounded-xl shadow-2xl p-2 z-50 space-y-2 animate-in fade-in zoom-in-95 duration-100">
                  <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-[#2B3547]">
                    <span className="text-xs font-bold text-[#EEF1F5]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[10px] text-[#00C8E5] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-1">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#9EABC0]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => handleMarkAsRead(n.id)}
                          className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            n.isRead
                              ? "text-[#9EABC0] hover:bg-[#1E2636]"
                              : "bg-[#00C8E5]/10 text-[#EEF1F5] hover:bg-[#00C8E5]/15 border-l-2 border-[#00C8E5]"
                          }`}
                        >
                          <div className="font-semibold text-xs text-[#EEF1F5]">{n.title}</div>
                          <div className="text-[11px] text-[#9EABC0] mt-0.5">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Toggle Docked Chat Drawer in Workspace Mode */}
            {isWorkspace && !isCompany && (
              <button
                onClick={() => setIsChatDrawerOpen((prev) => !prev)}
                title="Toggle chat drawer (Ctrl+\)"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isChatDrawerOpen
                    ? "bg-[#00C8E5] text-[#0A0D12] shadow-[0_0_12px_rgba(0,200,229,0.35)]"
                    : "bg-[#181C26] text-[#EEF1F5] hover:bg-[#202636] border border-[#2B3547]"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {isChatDrawerOpen ? "Hide Chat" : "Discussion"}
                </span>
                <span className="text-[10px] opacity-70 font-mono hidden lg:inline">
                  (Ctrl+\)
                </span>
              </button>
            )}
          </div>
        </header>

        {/* Workspace / View Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-16 md:pb-6 relative bg-[#0A0D12]">
          {children}
        </main>
      </div>

      {/* 4. Collapsible Right Chat Drawer (Studio / Arena Mode) */}
      {isWorkspace && (
        <CollapsibleChatDrawer
          isOpen={isChatDrawerOpen}
          onClose={() => setIsChatDrawerOpen(false)}
          channelName="general-algorithms"
        />
      )}

      {/* 5. Right Member Roster (Social Mode only, Hidden in Studio Mode) */}
      {!isWorkspace && !isCompany && (
        <MemberRoster members={members} />
      )}

      {/* 6. Floating Voice Capsule (Appears when sidebar is collapsed or on mobile) */}
      <FloatingVoiceCapsule />

      {/* 7. Mobile Bottom Navigation Bar (Hidden inside Studio & Battle) */}
      <MobileTabBar />
    </div>
  );
}
