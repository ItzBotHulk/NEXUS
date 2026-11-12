"use client";

import { useState, useEffect } from "react";
import { Shield, Zap, CheckCircle2, Swords, Flame, ArrowUpRight, Award, Play, AlertCircle, RefreshCw } from "lucide-react";
import Link from "next/link";

interface UserProfileData {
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
  achievements?: Array<{
    achievement: {
      code: string;
      name: string;
      icon: string;
      xpReward: number;
    };
  }>;
}

export function DashboardStatCards() {
  const [userData, setUserData] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/user/profile");
      if (!res.ok) {
        throw new Error("Failed to fetch user profile");
      }
      const data = await res.json();
      setUserData(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to load stats.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const p = userData?.profile;
  const rating = p?.rating ?? 1200;
  const rank = p?.currentRank ?? "BRONZE";
  const xp = p?.xp ?? 0;
  const level = Math.floor(xp / 500) + 1;
  const xpInCurrentLevel = xp % 500;
  const xpPercentage = Math.min(100, Math.round((xpInCurrentLevel / 500) * 100));

  const easy = p?.easySolved ?? 0;
  const medium = p?.mediumSolved ?? 0;
  const hard = p?.hardSolved ?? 0;
  const totalSolved = easy + medium + hard;

  const battlesPlayed = p?.battlesPlayed ?? 0;
  const battlesWon = p?.battlesWon ?? 0;
  const winRate = battlesPlayed > 0 ? Math.round((battlesWon / battlesPlayed) * 100) : 0;
  const streak = p?.currentStreak ?? 0;

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
              <div className="h-4 w-24 bg-surface-border/60 rounded" />
              <div className="h-7 w-32 bg-surface-border/60 rounded" />
              <div className="h-3 w-40 bg-surface-border/40 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
        <button
          onClick={fetchProfile}
          className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-white font-bold"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top 4 Primary Widget Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Current Rank & Rating */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border relative overflow-hidden group hover:border-nexus-purple/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase text-slate-400">Current Division</span>
            <div className="w-8 h-8 rounded-lg bg-nexus-purple/10 border border-nexus-purple/30 flex items-center justify-center text-nexus-purpleGlow">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">{rank}</div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">Rating: {rating} ELO</span>
            <span className="text-nexus-cyan font-semibold flex items-center gap-0.5">
              Streak: {streak}d
            </span>
          </div>
        </div>

        {/* Card 2: XP Progress */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border relative overflow-hidden group hover:border-nexus-blue/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase text-slate-400">Level {level} • XP</span>
            <div className="w-8 h-8 rounded-lg bg-nexus-blue/10 border border-nexus-blue/30 flex items-center justify-center text-nexus-blue">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            {xp.toLocaleString()} <span className="text-sm text-slate-400">XP</span>
          </div>
          {/* Progress Bar */}
          <div className="mt-3 w-full bg-background rounded-full h-2 overflow-hidden border border-surface-border">
            <div
              className="bg-gradient-to-r from-nexus-purple to-nexus-blue h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(5, xpPercentage)}%` }}
            />
          </div>
        </div>

        {/* Card 3: Solved Problems */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase text-slate-400">Problems Solved</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">{totalSolved} Solved</div>
          <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold font-mono">
            <span className="text-emerald-400">Easy: {easy}</span>
            <span className="text-amber-400">Med: {medium}</span>
            <span className="text-rose-400">Hard: {hard}</span>
          </div>
        </div>

        {/* Card 4: Battle Win Rate */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border relative overflow-hidden group hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase text-slate-400">1v1 Battle Arena</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Swords className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">{winRate}% Win Rate</div>
          <div className="mt-2 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">{battlesPlayed} Matches</span>
            <span className="text-emerald-400 font-bold">{battlesWon} Won</span>
          </div>
        </div>
      </div>

      {/* Quick Launch & Opportunities CTA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-2xl border border-surface-border flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase text-nexus-cyan flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5 fill-current" /> Daily Practice
            </div>
            <h3 className="text-lg font-bold text-white">Sharpen Algorithmic Mastery</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              Tackle curated algorithmic questions across dynamic programming, trees, and system logic.
            </p>
          </div>
          <Link
            href="/problems"
            className="px-5 py-2.5 rounded-xl bg-nexus-purple/20 hover:bg-nexus-purple/30 border border-nexus-purple/40 text-nexus-purpleGlow text-xs font-bold shrink-0 transition-all"
          >
            Practice Problems →
          </Link>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-surface-border flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" /> B2B Hiring Hackathons
            </div>
            <h3 className="text-lg font-bold text-white">Unlock Company Contests</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              Use your {rating} ELO rating to qualify for verified company challenges with cash bounties and interview passes.
            </p>
          </div>
          <Link
            href="/opportunities"
            className="px-5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-400 text-xs font-bold shrink-0 transition-all"
          >
            Opportunities Hub →
          </Link>
        </div>
      </div>
    </div>
  );
}
