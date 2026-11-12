"use client";

import { useState, useEffect } from "react";
import { Trophy, Shield, Flame, Swords, Search, RefreshCw, AlertCircle } from "lucide-react";

interface LeaderboardUser {
  rank: number;
  name: string;
  rankTitle: string;
  rating: number;
  wins: number;
  solved: number;
  xp: string;
  isUser?: boolean;
}

export default function LeaderboardPage() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/leaderboard");
      if (!res.ok) {
        throw new Error("Failed to load global leaderboard");
      }
      const data: LeaderboardUser[] = await res.json();
      setUsers(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An error occurred while loading rankings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.rankTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-surface-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Trophy className="w-8 h-8 text-amber-400" /> Global Leaderboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Top competitive programmers ranked by ELO Rating, Battle Wins, and XP.
          </p>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search developer..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-background/80 border border-surface-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-nexus-purple transition-all"
            />
          </div>

          <button
            onClick={fetchLeaderboard}
            title="Refresh Leaderboard"
            className="p-2.5 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-nexus-cyan" : ""}`} />
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchLeaderboard}
            className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-white font-bold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Leaderboard Table Card */}
      <div className="glass-card rounded-2xl border border-surface-border overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-surface/90 text-slate-400 uppercase font-mono border-b border-surface-border text-[11px]">
              <tr>
                <th className="py-4 px-6">Rank</th>
                <th className="py-4 px-6">Player</th>
                <th className="py-4 px-6">Division</th>
                <th className="py-4 px-6">Rating</th>
                <th className="py-4 px-6">1v1 Wins</th>
                <th className="py-4 px-6">Solved</th>
                <th className="py-4 px-6 text-right">Total XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border font-mono">
              {loading ? (
                Array.from({ length: 7 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-6">
                      <div className="h-4 w-8 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-36 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-5 w-24 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-16 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-12 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-12 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="h-4 w-20 rounded bg-surface-border/60 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 font-mono">
                    No developers match your search query.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.rank}
                    className={`hover:bg-surface-hover/80 transition-colors ${
                      user.isUser ? "bg-nexus-purple/15 border-l-4 border-l-nexus-purpleGlow" : ""
                    }`}
                  >
                    <td className="py-4 px-6 font-bold">
                      {user.rank === 1 ? (
                        <span className="text-amber-400 flex items-center gap-1 font-sans text-sm">👑 #1</span>
                      ) : user.rank === 2 ? (
                        <span className="text-slate-300 flex items-center gap-1 font-sans text-sm">🥈 #2</span>
                      ) : user.rank === 3 ? (
                        <span className="text-amber-600 flex items-center gap-1 font-sans text-sm">🥉 #3</span>
                      ) : (
                        `#${user.rank}`
                      )}
                    </td>
                    <td className="py-4 px-6 font-sans">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{user.name}</span>
                        {user.isUser && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-nexus-purple/30 text-nexus-purpleGlow border border-nexus-purple/40 font-mono font-bold">
                            YOU
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                          user.rankTitle === "DIAMOND" || user.rankTitle === "NEXUS_ELITE"
                            ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
                            : user.rankTitle === "PLATINUM" || user.rankTitle === "GRANDMASTER"
                            ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30"
                            : user.rankTitle === "GOLD"
                            ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                            : "bg-slate-400/15 text-slate-300 border border-slate-400/30"
                        }`}
                      >
                        {user.rankTitle}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-white">{user.rating} ELO</td>
                    <td className="py-4 px-6 text-emerald-400">{user.wins}</td>
                    <td className="py-4 px-6 text-slate-400">{user.solved}</td>
                    <td className="py-4 px-6 text-right font-bold text-nexus-purpleGlow">{user.xp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
