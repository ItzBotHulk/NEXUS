"use client";

import { useState, useEffect } from "react";
import { Shield, Zap, Flame, Trophy, CheckCircle2, Swords, Calendar, Globe, Award, AlertCircle, RefreshCw } from "lucide-react";
import { useSession } from "next-auth/react";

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

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="glass-card p-8 rounded-3xl border border-surface-border space-y-4">
          <div className="h-16 w-16 bg-surface-border/60 rounded-2xl" />
          <div className="h-7 w-48 bg-surface-border/60 rounded" />
          <div className="h-4 w-96 bg-surface-border/40 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card p-6 rounded-2xl border border-surface-border h-48" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !userData) {
    return (
      <div className="p-8 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
        <div className="text-sm text-slate-300">{error || "Failed to load profile"}</div>
        <button
          onClick={fetchProfile}
          className="px-4 py-2 rounded-xl bg-nexus-purple text-xs font-bold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const p = userData.profile;
  const username = userData.username || session?.user?.name || "Anonymous Coder";
  const rating = p?.rating ?? 1200;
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
    { code: "FIRST_BLOOD", name: "First Blood", icon: "⚔️", description: "Solve your first competitive problem" },
    { code: "ALGO_APPRENTICE", name: "Algorithm Apprentice", icon: "📚", description: "Solve 10 problems" },
    { code: "BATTLE_CHAMPION", name: "Battle Champion", icon: "👑", description: "Win 5 1v1 coding battles" },
    { code: "STREAK_7", name: "7-Day Streak", icon: "🔥", description: "Maintain a 7-day streak" },
    { code: "PAIR_PRO", name: "Pair Programming Pro", icon: "🤝", description: "Complete 3 collaborative sessions" },
  ];

  const unlockedCodes = new Set((userData.achievements || []).map((a) => a.achievement.code));

  return (
    <div className="space-y-8">
      {/* Profile Top Hero Card */}
      <div className="glass-card p-8 rounded-3xl border border-surface-border relative overflow-hidden shadow-2xl">
        {/* Glow Background */}
        <div className="absolute -top-10 -right-10 w-80 h-80 bg-nexus-purple/15 blur-[100px] rounded-full pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            {/* Avatar Shield Frame */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-nexus-purple to-nexus-blue p-1 shadow-glow-purple">
              <div className="w-full h-full rounded-[14px] bg-background flex items-center justify-center font-bold text-2xl text-white">
                {username[0]?.toUpperCase() || "N"}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-white">{username}</h1>
                <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-gradient-to-r from-cyan-400 to-blue-600 text-white shadow-glow-blue">
                  {rank}
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-md">
                {p?.bio || "Competitive Coder on NEXUS. Mastering data structures and algorithms."}
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-500 pt-1 font-mono">
                <span className="flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-nexus-blue" /> {p?.country || "Global"}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-nexus-purple" /> Joined {joinDate}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-background/80 border border-surface-border text-center">
              <div className="text-xs text-slate-500 uppercase font-mono">Rating</div>
              <div className="text-lg font-bold text-white font-mono">{rating} ELO</div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-background/80 border border-surface-border text-center">
              <div className="text-xs text-slate-500 uppercase font-mono">Total XP</div>
              <div className="text-lg font-bold text-nexus-purpleGlow font-mono">{xp.toLocaleString()} XP</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Problems Solved Distribution */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Solved Breakdown
            </span>
            <span className="text-xs text-slate-400 font-mono">{totalSolved} Total</span>
          </h3>
          <div className="space-y-3 font-mono text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Easy Problems</span>
                <span className="text-emerald-400 font-bold">{easy}</span>
              </div>
              <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (easy / Math.max(1, totalSolved || 1)) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Medium Problems</span>
                <span className="text-amber-400 font-bold">{medium}</span>
              </div>
              <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-amber-400 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (medium / Math.max(1, totalSolved || 1)) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Hard Problems</span>
                <span className="text-rose-400 font-bold">{hard}</span>
              </div>
              <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-rose-400 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (hard / Math.max(1, totalSolved || 1)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Battle Arena Performance */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Swords className="w-4 h-4 text-nexus-blue" /> Battle Arena Stats
          </h3>
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between p-2.5 rounded-lg bg-background/50 border border-surface-border">
              <span className="text-slate-400">Battles Played</span>
              <span className="text-white font-bold">{battlesPlayed} Matches</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-lg bg-background/50 border border-surface-border">
              <span className="text-slate-400">Battles Won</span>
              <span className="text-emerald-400 font-bold">{battlesWon} Wins</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-lg bg-background/50 border border-surface-border">
              <span className="text-slate-400">Current Streak</span>
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-amber-400" /> {streak} Days
              </span>
            </div>
          </div>
        </div>

        {/* Badges & Medals */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" /> Badges & Achievements
          </h3>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            {allSystemAchievements.map((ach) => {
              const isUnlocked = unlockedCodes.has(ach.code);
              return (
                <div
                  key={ach.code}
                  className={`p-3 rounded-xl border transition-all ${
                    isUnlocked
                      ? "bg-nexus-purple/10 border-nexus-purple/40 text-white"
                      : "bg-background/40 border-surface-border/40 text-slate-500 opacity-60"
                  }`}
                  title={`${ach.name}: ${ach.description} ${isUnlocked ? "(Unlocked)" : "(Locked)"}`}
                >
                  <div className="text-2xl mb-1">{ach.icon}</div>
                  <div className="text-[10px] font-bold truncate">{ach.name}</div>
                  <div className="text-[9px] font-mono mt-0.5">
                    {isUnlocked ? "✓ UNLOCKED" : "LOCKED"}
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
