"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Code2,
  Swords,
  Flame,
  Shield,
  Trophy,
  ArrowRight,
  Play,
  CheckCircle2,
  Clock,
  Users,
  Calendar,
  Sparkles,
  Award,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { getTierForRating } from "@/config/businessRules";

interface UserProfileResponse {
  id: string;
  username: string;
  email: string;
  profile: {
    currentRank: string;
    rating: number;
    xp: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    battlesPlayed: number;
    battlesWon: number;
    currentStreak: number;
    longestStreak: number;
  } | null;
}

export default function DeveloperDashboardPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [activeTab, setActiveTab] = useState<"overview" | "activity" | "progress">("overview");
  const [userData, setUserData] = useState<UserProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const username = session?.user?.name || (session?.user as any)?.username || "developer";

  useEffect(() => {
    async function loadProfile() {
      try {
        setIsLoading(true);
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = await res.json();
          setUserData(data);
        }
      } catch (err) {
        console.error("Failed to load user profile:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, []);

  const p = userData?.profile;
  const rating = p?.rating ?? 1186;
  const tier = getTierForRating(rating);
  const streak = p?.currentStreak ?? 5;
  const easy = p?.easySolved ?? 24;
  const medium = p?.mediumSolved ?? 15;
  const hard = p?.hardSolved ?? 3;
  const totalSolved = easy + medium + hard;
  const battlesPlayed = p?.battlesPlayed ?? 18;
  const battlesWon = p?.battlesWon ?? 13;
  const winRate = battlesPlayed > 0 ? Math.round((battlesWon / battlesPlayed) * 100) : 0;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans overflow-x-hidden">
      {/* 
        1. Top Greeting Header Strip with ONE Primary Action 
      */}
      <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-medium text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
              Developer Arena
            </span>
            <span className="text-xs text-slate-400">Personalized Workspace</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Welcome back, {username}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Continue where you left off or challenge a peer to a timed 1v1 duel.
          </p>
        </div>

        {/* Primary Action Button */}
        <Link
          href="/problems/two-sum"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors shrink-0 shadow-sm w-full sm:w-auto"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Continue: Two Sum (Medium)</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1 text-cyan-200" />
        </Link>
      </div>

      {/* 
        2. In-Page Underline Tabs: Overview | Activity | Progress 
      */}
      <div className="flex items-center gap-4 sm:gap-6 border-b border-[#1E2638] text-xs font-medium overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`pb-3 relative transition-colors ${
            activeTab === "overview"
              ? "text-cyan-400 font-semibold"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>Overview</span>
          {activeTab === "overview" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("activity")}
          className={`pb-3 relative transition-colors ${
            activeTab === "activity"
              ? "text-cyan-400 font-semibold"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>Activity & Heatmap</span>
          {activeTab === "activity" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("progress")}
          className={`pb-3 relative transition-colors ${
            activeTab === "progress"
              ? "text-cyan-400 font-semibold"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>Skill Progress & Tags</span>
          {activeTab === "progress" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 rounded-full" />
          )}
        </button>
      </div>

      {/* 
        TAB 1: Overview (4 Key Stats + 12-Column Grid) 
      */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* 4 Key Stats (Rating, Streak, Solved, Battle Record) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stat 1: Rating & Tier */}
            <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Elo Rating</span>
                <Shield className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-white">{rating}</span>
                <span className="text-xs font-semibold" style={{ color: tier.color }}>
                  {tier.name}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono mt-1">
                Top 28% of competitive developers
              </span>
            </div>

            {/* Stat 2: Daily Streak */}
            <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Daily Streak</span>
                <Flame className="w-4 h-4 text-amber-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-amber-400">{streak}</span>
                <span className="text-xs font-semibold text-slate-400">days active</span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono mt-1">
                Solve 1 problem today to keep streak
              </span>
            </div>

            {/* Stat 3: Solved Count */}
            <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Problems Solved</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-white">{totalSolved}</span>
                <span className="text-[11px] text-slate-400 font-mono">
                  ({easy}E / {medium}M / {hard}H)
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono mt-1">
                +1,250 XP earned from solves
              </span>
            </div>

            {/* Stat 4: 1v1 Battle Record */}
            <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>1v1 Duel Record</span>
                <Swords className="w-4 h-4 text-fuchsia-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-white">{battlesWon}W</span>
                <span className="text-xs font-mono text-slate-400">/ {battlesPlayed - battlesWon}L</span>
                <span className="text-xs font-bold text-emerald-400 font-mono ml-auto">
                  {winRate}%
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono mt-1">
                {battlesPlayed} total matches played
              </span>
            </div>
          </div>

          {/* 12-Column Grid (Main 8 cols, Side 4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Column (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Daily Problem Card */}
              <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-semibold text-white">Daily Problem of the Day</span>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded">
                    +50 XP & +1 Day Streak
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <div>
                    <h3 className="text-base font-bold text-white hover:text-cyan-400 transition-colors">
                      Longest Substring Without Repeating Characters
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-950/60 text-amber-400 border border-amber-800/40">
                        Medium
                      </span>
                      <span>Acceptance: 41.2%</span>
                      <span>Tags: Sliding Window, Hash Table</span>
                    </div>
                  </div>

                  <Link
                    href="/problems/two-sum"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shrink-0 transition-colors shadow-sm"
                  >
                    <span>Solve Daily</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Recommended Next (Weak Tags) */}
              <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-semibold text-white">
                      Recommended Practice (Target Weak Tags)
                    </span>
                  </div>
                  <Link href="/problems" className="text-xs text-cyan-400 hover:underline">
                    View all problems
                  </Link>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-lg bg-[#0E131F] border border-[#1E2638] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white truncate">
                          Coin Change (Dynamic Programming)
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-amber-950/60 text-amber-400 border border-amber-800/40">
                          Medium
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Build your DP memoization and tabulation skills.
                      </p>
                    </div>
                    <Link
                      href="/problems/two-sum"
                      className="px-3 py-1.5 rounded-md bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs font-medium text-white transition-colors shrink-0"
                    >
                      Solve
                    </Link>
                  </div>

                  <div className="p-3 rounded-lg bg-[#0E131F] border border-[#1E2638] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white truncate">
                          Invert Binary Tree (Trees & DFS)
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                          Easy
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Classic recursive tree reversal to reinforce pointer swapping.
                      </p>
                    </div>
                    <Link
                      href="/problems/two-sum"
                      className="px-3 py-1.5 rounded-md bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs font-medium text-white transition-colors shrink-0"
                    >
                      Solve
                    </Link>
                  </div>
                </div>
              </div>

              {/* 1v1 Battle Quick Arena */}
              <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-fuchsia-950/50 border border-fuchsia-800/40 flex items-center justify-center text-fuchsia-400">
                    <Swords className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Competitive 1v1 Duel Arena</h3>
                    <p className="text-xs text-slate-400">
                      Matched against players in your Elo bracket (±350).
                    </p>
                  </div>
                </div>

                <Link
                  href="/battle"
                  className="px-4 py-2 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-semibold text-xs transition-colors shrink-0 shadow-sm text-center"
                >
                  Queue for battle
                </Link>
              </div>
            </div>

            {/* Side Column (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Friends Activity */}
              <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-white">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-cyan-400" />
                    <span>Friends Activity</span>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400">3 online</span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#0E131F] border border-[#1E2638]">
                    <div className="min-w-0">
                      <span className="font-semibold text-white block truncate">sarah_t</span>
                      <span className="text-[10px] text-slate-400 truncate block">Solving 3Sum</span>
                    </div>
                    <Link
                      href="/battle"
                      className="px-2 py-1 rounded bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[10px] font-medium text-cyan-400 transition-colors"
                    >
                      Duel
                    </Link>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#0E131F] border border-[#1E2638]">
                    <div className="min-w-0">
                      <span className="font-semibold text-white block truncate">mark_apex</span>
                      <span className="text-[10px] text-slate-400 truncate block">
                        Won 1v1 duel (+16 Elo)
                      </span>
                    </div>
                    <Link
                      href="/battle"
                      className="px-2 py-1 rounded bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[10px] font-medium text-cyan-400 transition-colors"
                    >
                      Duel
                    </Link>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#0E131F] border border-[#1E2638]">
                    <div className="min-w-0">
                      <span className="font-semibold text-white block truncate">newbie_coder</span>
                      <span className="text-[10px] text-slate-400 truncate block">In Voice Lounge</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">Idle</span>
                  </div>
                </div>
              </div>

              {/* Upcoming Contests */}
              <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-white">
                  <div className="flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <span>Upcoming Contests</span>
                  </div>
                  <Link href="/contests" className="text-[11px] text-cyan-400 hover:underline">
                    View all
                  </Link>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-[#0E131F] border border-[#1E2638] space-y-1">
                    <span className="font-semibold text-white block truncate">
                      Weekly Algorithmic Arena #12
                    </span>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Starts in 2 hours</span>
                      <span className="font-mono text-cyan-400 font-medium">90 mins</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#0E131F] border border-[#1E2638] space-y-1">
                    <span className="font-semibold text-white block truncate">
                      FinScale Systems Engineering Hiring Challenge
                    </span>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Gate: 1450+ Elo</span>
                      <span className="font-mono text-emerald-400 font-medium">3 Roles</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 
        TAB 2: Activity & Heatmap 
      */}
      {activeTab === "activity" && (
        <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white">365-Day Coding Submission Activity</h2>
          <p className="text-xs text-slate-400">
            Daily problem solving and competitive duels recorded over time.
          </p>
          <div className="p-4 rounded-lg bg-[#0A0D14] border border-[#1E2638] flex flex-wrap gap-1.5 justify-center py-8">
            {Array.from({ length: 52 * 4 }).map((_, i) => {
              const level = (i % 7 === 0 || i % 11 === 0) ? (i % 3 + 1) : 0;
              return (
                <div
                  key={i}
                  title={`Day ${i + 1}: ${level > 0 ? `${level} solves` : "No activity"}`}
                  className={`w-3.5 h-3.5 rounded-sm ${
                    level === 3
                      ? "bg-cyan-400"
                      : level === 2
                      ? "bg-cyan-600"
                      : level === 1
                      ? "bg-cyan-900"
                      : "bg-[#181C26]"
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* 
        TAB 3: Progress & Tags 
      */}
      {activeTab === "progress" && (
        <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white">Algorithmic Skill Breakdown</h2>
          <p className="text-xs text-slate-400">
            Track mastery by data structure and algorithmic pattern.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-[#0E131F] border border-[#1E2638] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Arrays & Hash Tables</span>
                <span className="font-mono text-cyan-400">85% Mastery</span>
              </div>
              <div className="w-full bg-[#181C26] h-2 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full w-[85%]" />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#0E131F] border border-[#1E2638] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Trees & Graphs</span>
                <span className="font-mono text-cyan-400">62% Mastery</span>
              </div>
              <div className="w-full bg-[#181C26] h-2 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full w-[62%]" />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#0E131F] border border-[#1E2638] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Dynamic Programming</span>
                <span className="font-mono text-amber-400">38% Mastery</span>
              </div>
              <div className="w-full bg-[#181C26] h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full w-[38%]" />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#0E131F] border border-[#1E2638] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Two Pointers & Sliding Window</span>
                <span className="font-mono text-cyan-400">74% Mastery</span>
              </div>
              <div className="w-full bg-[#181C26] h-2 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full w-[74%]" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
