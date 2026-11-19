"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Hash,
  Volume2,
  Mic,
  MicOff,
  Headphones,
  PhoneOff,
  VolumeX,
  Volume1,
  Users,
  Trophy,
  Code2,
  Building2,
  PlusCircle,
  FileCode,
  ShieldCheck,
  DollarSign,
  ChevronDown,
  ChevronRight,
  UserPlus,
  Settings,
  Sparkles,
  Swords,
  Flame,
  Radio,
} from "lucide-react";
import { ShellCommunity, MOCK_FRIENDS } from "@/lib/shellMockData";
import { useVoice } from "@/components/providers/VoiceProvider";
import { useNexusNotifications } from "@/components/providers/NotificationProvider";
import { useSession } from "next-auth/react";
import { AvatarWithPresence } from "./AvatarWithPresence";
import { CommunityIcon } from "@/components/communities/CommunityIcon";

interface ChannelSidebarProps {
  community: ShellCommunity | null;
  activeChannelId: string;
  onSelectChannel: (id: string, type: "text" | "voice") => void;
  isCompany?: boolean;
}

export function ChannelSidebar({
  community,
  activeChannelId,
  onSelectChannel,
  isCompany = false,
}: ChannelSidebarProps) {
  const pathname = usePathname();
  const voice = useVoice();
  const { data: session } = useSession();
  const { soundEnabled, toggleSound } = useNexusNotifications();

  const currentUsername = session?.user?.name || (session?.user as any)?.username || "developer";

  const [textChannelsCollapsed, setTextChannelsCollapsed] = useState(false);
  const [voiceChannelsCollapsed, setVoiceChannelsCollapsed] = useState(false);
  const [showServerMenu, setShowServerMenu] = useState(false);

  // Recruiter Mode Navigation (Streamlined B2B Candidate Pipeline)
  if (isCompany) {
    const recruiterLinks = [
      { label: "Pipeline & Candidates", href: "/company/dashboard", icon: Building2, badge: "Live" },
      { label: "Create Challenge", href: "/company/challenges/create", icon: PlusCircle },
      { label: "Problem Bank", href: "/problems", icon: FileCode },
      { label: "Global Leaderboard", href: "/leaderboard", icon: Trophy },
      { label: "Plan & Credits", href: "/company/pricing", icon: DollarSign },
      { label: "Company Profile", href: "/company/profile", icon: ShieldCheck },
    ];

    return (
      <aside className="w-64 h-full bg-[#12161F] border-r border-[#1E2430] flex flex-col justify-between select-none shrink-0">
        <div>
          <div className="p-4 border-b border-[#1E2430] flex items-center justify-between bg-[#151A24]">
            <div className="flex items-center gap-2.5 truncate">
              <div className="w-8 h-8 rounded-lg bg-[#00C8E5]/10 border border-[#00C8E5]/30 flex items-center justify-center text-[#00C8E5]">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="font-bold text-xs tracking-tight text-[#EEF1F5] block truncate">
                  Enterprise Portal
                </span>
                <span className="text-[10px] text-[#9EABC0] font-mono block">
                  FinScale Global
                </span>
              </div>
            </div>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#00C8E5]/15 text-[#00C8E5] border border-[#00C8E5]/30">
              PRO
            </span>
          </div>

          <div className="p-2.5 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#9EABC0] px-3 py-1.5">
              Talent Management
            </div>
            {recruiterLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#00C8E5]/15 text-[#00C8E5] font-semibold border border-[#00C8E5]/30"
                      : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-[#22C55E]/15 text-[#22C55E]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recruiter User Footer */}
        <div className="p-3 border-t border-[#1E2430] flex items-center justify-between bg-[#151A24]">
          <div className="flex items-center gap-2.5 truncate">
            <AvatarWithPresence username="sarah_recruiter" size="sm" status="online" />
            <div className="truncate">
              <span className="text-xs font-semibold text-[#EEF1F5] block truncate leading-tight">
                sarah_recruiter
              </span>
              <span className="text-[10px] text-[#9EABC0] block">Lead Technical Talent</span>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // Developer Social Shell Navigation
  return (
    <aside className="w-64 h-full bg-[#12161F] border-r border-[#1E2430] flex flex-col justify-between select-none shrink-0">
      <div className="flex-1 overflow-y-auto">
        {/* Guild Header Banner */}
        <div
          onClick={() => setShowServerMenu(!showServerMenu)}
          className="p-3.5 border-b border-[#1E2430] flex items-center justify-between bg-[#151A24] cursor-pointer hover:bg-[#1A202C] transition-colors relative"
        >
          <div className="flex items-center gap-2.5 truncate">
            <CommunityIcon
              iconKey={community?.iconKey || community?.iconText}
              name={community?.name || "NX"}
              accentColor={community?.accentColor}
              size="sm"
            />
            <div className="truncate">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-[#EEF1F5] truncate">
                  {community?.name || "CodeQuest Official"}
                </span>
              </div>
              <span className="text-[10px] text-[#9EABC0] font-mono block">
                {community?.memberCount?.toLocaleString() || "1,240"} members
              </span>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-[#9EABC0] transition-transform duration-200 ${
              showServerMenu ? "rotate-180 text-white" : ""
            }`}
          />

          {/* Server Settings Dropdown Menu */}
          {showServerMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-2 right-2 top-14 bg-[#1C2331] border border-[#2B3547] rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="px-2.5 py-1 text-[11px] font-bold text-[#9EABC0] uppercase">
                Server Actions
              </div>
              <button
                onClick={() => setShowServerMenu(false)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#EEF1F5] hover:bg-[#00C8E5]/20 hover:text-[#00C8E5] flex items-center gap-2"
              >
                <UserPlus className="w-3.5 h-3.5" /> Invite Friends
              </button>
              <button
                onClick={() => setShowServerMenu(false)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#EEF1F5] hover:bg-[#151A24] flex items-center gap-2"
              >
                <Settings className="w-3.5 h-3.5" /> Notification Settings
              </button>
            </div>
          )}
        </div>

        {/* Global Hub Navigation Shortcuts */}
        <div className="p-2 space-y-0.5 border-b border-[#1E2430]/70 bg-[#0F131A]/40">
          <Link
            href="/problems"
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              pathname.startsWith("/problems")
                ? "bg-[#00C8E5]/15 text-[#00C8E5] font-semibold border border-[#00C8E5]/30 shadow-sm"
                : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Code2 className="w-4 h-4 text-[#00C8E5]" />
              <span>Problem Studio</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.2 bg-[#1A202C] text-[#9EABC0] rounded border border-[#2B3547]">
              Bank
            </span>
          </Link>

          <Link
            href="/battle"
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              pathname.startsWith("/battle")
                ? "bg-[#C084FC]/15 text-[#C084FC] font-semibold border border-[#C084FC]/30 shadow-sm"
                : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Swords className="w-4 h-4 text-[#C084FC]" />
              <span>1v1 Battle Arena</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.2 bg-[#C084FC]/20 text-[#C084FC] rounded font-bold animate-pulse">
              LIVE
            </span>
          </Link>

          <Link
            href="/leaderboard"
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              pathname === "/leaderboard"
                ? "bg-[#FBBF24]/15 text-[#FBBF24] font-semibold border border-[#FBBF24]/30 shadow-sm"
                : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Trophy className="w-4 h-4 text-[#FBBF24]" />
              <span>Global Rankings</span>
            </div>
          </Link>

          <Link
            href="/friends"
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              pathname === "/friends"
                ? "bg-[#1E2430] text-[#EEF1F5] font-semibold border border-[#2B3547]"
                : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-[#9EABC0]" />
              <span>Direct Messages</span>
            </div>
          </Link>
        </div>

        {/* Community Channels Roster */}
        {community && (
          <div className="p-2.5 space-y-4">
            {/* 1. Text Channels */}
            <div>
              <button
                onClick={() => setTextChannelsCollapsed(!textChannelsCollapsed)}
                className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-bold text-[#9EABC0] uppercase tracking-wider hover:text-white transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  {textChannelsCollapsed ? (
                    <ChevronRight className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  <span>Text Channels</span>
                </div>
                <span className="text-[10px] font-mono text-[#9EABC0]/70">
                  {community.channels.filter((c) => c.type === "text").length}
                </span>
              </button>

              {!textChannelsCollapsed && (
                <div className="space-y-0.5 mt-1">
                  {community.channels
                    .filter((c) => c.type === "text")
                    .map((ch) => {
                      const isActive = activeChannelId === ch.id;
                      return (
                        <button
                          key={ch.id}
                          onClick={() => onSelectChannel(ch.id, "text")}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all group ${
                            isActive
                              ? "bg-[#00C8E5]/15 text-[#00C8E5] font-semibold border-l-2 border-[#00C8E5] pl-2"
                              : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C]"
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <Hash
                              className={`w-4 h-4 shrink-0 transition-colors ${
                                isActive ? "text-[#00C8E5]" : "text-[#9EABC0]/60 group-hover:text-[#EEF1F5]"
                              }`}
                            />
                            <span className="truncate">{ch.name}</span>
                          </div>
                          {ch.unreadCount && ch.unreadCount > 0 ? (
                            <span className="px-1.5 py-0.2 bg-[#F43F5E] text-white rounded-full text-[10px] font-extrabold shadow-sm">
                              {ch.unreadCount}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>

            {/* 2. Voice Channels (LiveKit Connected) */}
            <div>
              <button
                onClick={() => setVoiceChannelsCollapsed(!voiceChannelsCollapsed)}
                className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-bold text-[#9EABC0] uppercase tracking-wider hover:text-white transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  {voiceChannelsCollapsed ? (
                    <ChevronRight className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  <span>Voice Rooms</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-[#22C55E] font-mono">
                  <Radio className="w-3 h-3 animate-pulse" />
                  <span>HQ</span>
                </div>
              </button>

              {!voiceChannelsCollapsed && (
                <div className="space-y-1 mt-1">
                  {community.channels
                    .filter((c) => c.type === "voice")
                    .map((ch) => {
                      const isConnectedHere = voice.isConnected && voice.channelName === ch.name;
                      return (
                        <div key={ch.id} className="space-y-1">
                          <button
                            onClick={() => {
                              if (!isConnectedHere) {
                                voice.joinVoiceChannel(ch.name, community.name);
                              }
                              onSelectChannel(ch.id, "voice");
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all group ${
                              isConnectedHere
                                ? "bg-[#22C55E]/15 text-[#22C55E] font-bold border border-[#22C55E]/30"
                                : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C]"
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <Volume2
                                className={`w-4 h-4 shrink-0 ${
                                  isConnectedHere ? "text-[#22C55E] animate-pulse" : "text-[#9EABC0]/60 group-hover:text-[#EEF1F5]"
                                }`}
                              />
                              <span className="truncate">{ch.name}</span>
                            </div>
                            {isConnectedHere ? (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#22C55E] text-[#0A0D12] rounded">
                                In Call
                              </span>
                            ) : (
                              <span className="text-[10px] text-[#9EABC0]/70 opacity-0 group-hover:opacity-100 transition-opacity">
                                Join
                              </span>
                            )}
                          </button>

                          {/* Connected Voice Participants List with Sound Wave */}
                          {isConnectedHere && (
                            <div className="pl-6 pr-2 py-1 space-y-1 bg-[#10141C]/60 rounded-md border border-[#1E2430]/60">
                              {voice.participants.map((p) => (
                                <div
                                  key={p.id}
                                  className="flex items-center justify-between text-[11px] text-[#C4CFDD] py-0.5"
                                >
                                  <div className="flex items-center gap-2 truncate">
                                    <div
                                      className={`w-2 h-2 rounded-full ${
                                        p.isSpeaking
                                          ? "bg-[#22C55E] ring-2 ring-[#22C55E]/40 animate-pulse"
                                          : "bg-[#9EABC0]"
                                      }`}
                                    />
                                    <span className="truncate font-medium">{p.username}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {p.isMuted && <MicOff className="w-3 h-3 text-[#F43F5E]" />}
                                    {p.isSpeaking && (
                                      <span className="flex items-center gap-0.5 text-[#22C55E]">
                                        <span className="w-0.5 h-2 bg-[#22C55E] animate-pulse" />
                                        <span className="w-0.5 h-3 bg-[#22C55E] animate-pulse delay-75" />
                                        <span className="w-0.5 h-1.5 bg-[#22C55E] animate-pulse delay-150" />
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Docked Voice Bar in Left Footer (When Connected to Call) */}
      {voice.isConnected && (
        <div className="p-3 bg-[#0B0D12] border-t border-[#1E2430] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-[#22C55E] truncate">
              <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse ring-2 ring-[#22C55E]/30" />
              <span className="font-bold truncate text-[11px]">
                Voice: {voice.channelName}
              </span>
            </div>
            <button
              onClick={voice.leaveVoiceChannel}
              title="Disconnect voice call"
              className="p-1 rounded text-[#9EABC0] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors"
            >
              <PhoneOff className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-1.5">
            <button
              onClick={voice.toggleMute}
              title={voice.isMuted ? "Unmute microphone" : "Mute microphone"}
              className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold transition-all ${
                voice.isMuted
                  ? "bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/40"
                  : "bg-[#181C26] text-[#EEF1F5] hover:bg-[#202636] border border-[#2B3547]"
              }`}
            >
              {voice.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{voice.isMuted ? "Muted" : "Mute"}</span>
            </button>

            <button
              onClick={voice.toggleDeafen}
              title={voice.isDeafened ? "Undeafen" : "Deafen"}
              className={`p-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all ${
                voice.isDeafened
                  ? "bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/40"
                  : "bg-[#181C26] text-[#EEF1F5] hover:bg-[#202636] border border-[#2B3547]"
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* User Footer Bar with Status & Audio Settings */}
      <div className="p-3 border-t border-[#1E2430] flex items-center justify-between bg-[#151A24]">
        <div className="flex items-center gap-2.5 truncate">
          <AvatarWithPresence username={currentUsername} size="sm" status="online" />
          <div className="truncate">
            <span className="text-xs font-bold text-[#EEF1F5] block truncate leading-tight">
              {currentUsername}
            </span>
            <div className="flex items-center gap-1 text-[10px] text-[#9EABC0]">
              <span className="text-[#00C8E5] font-semibold">Active</span>
              <span>•</span>
              <span className="font-mono">Verified</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Sound Toggle (Off by default per spec) */}
          <button
            onClick={toggleSound}
            title={soundEnabled ? "Mute notification sounds" : "Enable notification sounds (currently off)"}
            className={`p-1.5 rounded-lg transition-colors ${
              soundEnabled
                ? "text-[#00C8E5] bg-[#00C8E5]/10"
                : "text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C]"
            }`}
          >
            {soundEnabled ? <Volume1 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <Link
            href="/profile"
            title="User Settings & Profile"
            className="p-1.5 rounded-lg text-[#9EABC0] hover:text-[#EEF1F5] hover:bg-[#1A202C] transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
