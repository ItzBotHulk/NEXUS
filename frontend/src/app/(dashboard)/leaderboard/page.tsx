"use client";

import { Trophy, Shield, Flame, Swords, Search } from "lucide-react";

const leaderboardUsers = [
  { rank: 1, name: "nexus_master_1", rankTitle: "NEXUS_ELITE", rating: 2840, wins: 142, solved: 210, xp: "28,400" },
  { rank: 2, name: "code_god", rankTitle: "GRANDMASTER", rating: 2650, wins: 118, solved: 185, xp: "24,100" },
  { rank: 3, name: "algo_queen", rankTitle: "GRANDMASTER", rating: 2510, wins: 98, solved: 160, xp: "21,500" },
  { rank: 4, name: "alex_coder", rankTitle: "DIAMOND", rating: 1850, wins: 24, solved: 34, xp: "4,250", isUser: true },
  { rank: 5, name: "dev_shadow", rankTitle: "DIAMOND", rating: 1790, wins: 22, solved: 31, xp: "3,900" },
  { rank: 6, name: "python_wizard", rankTitle: "PLATINUM", rating: 1620, wins: 18, solved: 28, xp: "3,200" },
  { rank: 7, name: "rust_ace", rankTitle: "GOLD", rating: 1450, wins: 12, solved: 20, xp: "2,400" },
];

export default function LeaderboardPage() {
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
      </div>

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
              {leaderboardUsers.map((user) => (
                <tr
                  key={user.rank}
                  className={`hover:bg-surface-hover/80 transition-colors ${
                    user.isUser ? "bg-nexus-purple/10 border-l-4 border-l-nexus-purpleGlow" : ""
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
                  <td className="py-4 px-6 font-bold text-white flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-surface-card border border-surface-border flex items-center justify-center text-xs">
                      {user.name[0].toUpperCase()}
                    </div>
                    <span>{user.name}</span>
                    {user.isUser && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-nexus-purple/30 text-nexus-purpleGlow border border-nexus-purple/40">
                        YOU
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 font-sans">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-nexus-purple/10 text-nexus-purpleGlow border border-nexus-purple/20">
                      {user.rankTitle}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-white font-bold">{user.rating} ELO</td>
                  <td className="py-4 px-6 text-emerald-400">{user.wins} Wins</td>
                  <td className="py-4 px-6 text-slate-300">{user.solved} Solved</td>
                  <td className="py-4 px-6 text-right font-bold text-nexus-purpleGlow">{user.xp} XP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
