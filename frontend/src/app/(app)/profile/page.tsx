"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Shield,
  Zap,
  Flame,
  Trophy,
  CheckCircle2,
  Swords,
  Calendar,
  Globe,
  Award,
  AlertCircle,
  ExternalLink,
  Share2,
  Copy,
  BookOpen,
  Crown,
  Users,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { LoadingState, ErrorState, Badge } from "@/components/ui";

interface UserProfileData {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  role: string;
  profile: {
    bio: string | null;
    country: string;
    languages: string;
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
  achievements?: Array<{
    achievement: {
      code: string;
      name: string;
      description: string;
      icon: string;
      xpReward: number;
    };
  }>;
}

export default function UserProfilePage() {
  const { data: session } = useSession();
  const [userData, setUserData] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/user/profile");
      if (!res.ok) {
        throw new Error("Failed to load user profile");
      }
      const data = await res.json();
      setUserData(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An error occurred while loading profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleCopyLink = () => {
    const username = userData?.username || session?.user?.name || "alex";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/u/${encodeURIComponent(username)}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingState variant="skeleton" count={4} label="Loading candidate portfolio..." />
      </div>
    );
  }

  if (error || !userData) {
    return (
      <div className="p-8 max-w-md mx-auto">
        <ErrorState
          title="Failed to Load Profile"
          message={error || "An error occurred while loading your profile data."}
          onRetry={fetchProfile}
        />
      </div>
    );
  }

  const p = userData.profile;
  const username = userData.username || session?.user?.name || "Developer";
  const rating = p?.rating ?? 1000;
  const rank = p?.currentRank ?? "BRONZE";
  const xp = p?.xp ?? 0;
  const easy = p?.easySolved ?? 0;
  const medium = p?.mediumSolved ?? 0;
  const hard = p?.hardSolved ?? 0;
  const totalSolved = easy + medium + hard;
  const battlesPlayed = p?.battlesPlayed ?? 0;
  const battlesWon = p?.battlesWon ?? 0;
  const streak = p?.currentStreak ?? 0;

  const joinDate = userData.createdAt
    ? new Date(userData.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "Aug 2026";

  const allSystemAchievements = [
    { code: "FIRST_BLOOD", name: "First Blood", icon: Swords, description: "Solve your first competitive problem" },
    { code: "ALGO_APPRENTICE", name: "Algorithm Apprentice", icon: BookOpen, description: "Solve 10 problems" },
    { code: "BATTLE_CHAMPION", name: "Battle Champion", icon: Crown, description: "Win 5 1v1 coding battles" },
    { code: "STREAK_7", name: "7-Day Streak", icon: Flame, description: "Maintain a 7-day streak" },
    { code: "PAIR_PRO", name: "Pair Programming Pro", icon: Users, description: "Complete 3 collaborative sessions" },
  ];

  const unlockedCodes = new Set((userData.achievements || []).map((a) => a.achievement.code));

  return (
    <div className="space-y-6 font-sans">
      {/* Profile Hero Card */}
      <div className="p-7 rounded-xl bg-[#15181F] border border-[#2C3342] relative">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Avatar Frame */}
            <div className="w-20 h-20 rounded-2xl bg-[#1A202C] border-2 border-cyan-400/30 flex items-center justify-center font-bold text-2xl text-cyan-400 shadow-md">
              {username[0]?.toUpperCase() || "N"}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-white tracking-tight">{username}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold font-mono border border-cyan-400/30 bg-cyan-400/10 text-cyan-400">
                  {rank}
                </span>
              </div>
              <p className="text-xs text-slate-300 max-w-md">
                {p?.bio || "Competitive Coder on CodeQuest. Mastering data structures and algorithms."}
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-400 pt-1 font-mono">
                <span className="flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" /> {p?.country || "Global"}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Joined {joinDate}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics & Public Share Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 rounded-xl bg-[#0A0D12] border border-[#242C3D] text-center min-w-[90px]">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Rating</div>
                <div className="text-lg font-bold text-cyan-400 font-mono">{rating}</div>
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-[#0A0D12] border border-[#242C3D] text-center min-w-[90px]">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Total XP</div>
                <div className="text-lg font-bold text-white font-mono">{xp.toLocaleString()}</div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 sm:pt-0">
              <Link
                href={`/u/${encodeURIComponent(username)}`}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-cyan-400 text-[#0A0D12] hover:bg-cyan-300 transition-colors shadow-sm"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Public Resume</span>
              </Link>
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#242C3D] bg-[#0A0D12] text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
                title="Copy public resume link"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Share"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Problems Solved Distribution */}
        <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-2 text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Solved Breakdown
            </span>
            <span className="text-xs text-cyan-400 font-mono font-bold">{totalSolved} Total</span>
          </h3>
          <div className="space-y-3 font-mono text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span className="text-emerald-400 font-medium">Easy Problems</span>
                <span className="font-bold">{easy}</span>
              </div>
              <div className="w-full bg-[#0A0D12] rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (easy / Math.max(1, totalSolved || 1)) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span className="text-amber-400 font-medium">Medium Problems</span>
                <span className="font-bold">{medium}</span>
              </div>
              <div className="w-full bg-[#0A0D12] rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-amber-400 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (medium / Math.max(1, totalSolved || 1)) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span className="text-rose-400 font-medium">Hard Problems</span>
                <span className="font-bold">{hard}</span>
              </div>
              <div className="w-full bg-[#0A0D12] rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-rose-400 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (hard / Math.max(1, totalSolved || 1)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Battle Arena Performance */}
        <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Swords className="w-4 h-4 text-cyan-400" />
            <span className="text-white">Battle Arena Stats</span>
          </h3>
          <div className="space-y-2.5 font-mono text-xs">
            <div className="flex justify-between p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
              <span className="text-slate-400">Battles Played</span>
              <span className="text-white font-bold">{battlesPlayed} Matches</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
              <span className="text-slate-400">Battles Won</span>
              <span className="text-emerald-400 font-bold">{battlesWon} Wins</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
              <span className="text-slate-400">Current Streak</span>
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-amber-400" /> {streak} Days
              </span>
            </div>
          </div>
        </div>

        {/* Badges & Medals */}
        <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-white">Badges & Achievements</span>
          </h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            {allSystemAchievements.map((ach) => {
              const isUnlocked = unlockedCodes.has(ach.code);
              return (
                <div
                  key={ach.code}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isUnlocked
                      ? "bg-cyan-400/10 border-cyan-400/30 text-white"
                      : "bg-[#0A0D12] border-[#242C3D] text-slate-500 opacity-60"
                  }`}
                  title={`${ach.name}: ${ach.description} ${isUnlocked ? "(Unlocked)" : "(Locked)"}`}
                >
                  <ach.icon className="w-5 h-5 mx-auto mb-1 text-[#00C8E5]" aria-hidden="true" />
                  <div className="text-[10px] font-semibold truncate">{ach.name}</div>
                  <div className="text-[9px] font-mono mt-0.5 text-cyan-400">
                    {isUnlocked ? "UNLOCKED" : "LOCKED"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
