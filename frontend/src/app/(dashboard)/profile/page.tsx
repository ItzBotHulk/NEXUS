"use client";

import { Shield, Zap, Flame, Trophy, CheckCircle2, Swords, Calendar, Globe, Award } from "lucide-react";

export default function UserProfilePage() {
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
                A
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-white">alex_coder</h1>
                <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-gradient-to-r from-cyan-400 to-blue-600 text-white shadow-glow-blue">
                  DIAMOND I
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-md">
                Full-Stack Developer & Competitive Programmer. Building real-time SaaS applications.
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-500 pt-1 font-mono">
                <span className="flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-nexus-blue" /> United States
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-nexus-purple" /> Joined Aug 2026
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-background/80 border border-surface-border text-center">
              <div className="text-xs text-slate-500 uppercase font-mono">Rating</div>
              <div className="text-lg font-bold text-white font-mono">1,850 ELO</div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-background/80 border border-surface-border text-center">
              <div className="text-xs text-slate-500 uppercase font-mono">Total XP</div>
              <div className="text-lg font-bold text-nexus-purpleGlow font-mono">4,250 XP</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Problems Solved Distribution */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Solved Breakdown
          </h3>
          <div className="space-y-3 font-mono text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Easy Problems</span>
                <span className="text-emerald-400 font-bold">18 / 25</span>
              </div>
              <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                <div className="bg-emerald-400 h-full rounded-full w-[72%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Medium Problems</span>
                <span className="text-amber-400 font-bold">12 / 30</span>
              </div>
              <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                <div className="bg-amber-400 h-full rounded-full w-[40%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Hard Problems</span>
                <span className="text-rose-400 font-bold">4 / 15</span>
              </div>
              <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                <div className="bg-rose-400 h-full rounded-full w-[26%]" />
              </div>
            </div>
          </div>
        </div>

        {/* Battle Arena Performance */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Swords className="w-4 h-4 text-nexus-blue" /> Battle History
          </h3>
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between p-2.5 rounded-lg bg-background/50 border border-surface-border">
              <span className="text-slate-400">Battles Played</span>
              <span className="text-white font-bold">34 Matches</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-lg bg-background/50 border border-surface-border">
              <span className="text-slate-400">Battles Won</span>
              <span className="text-emerald-400 font-bold">24 Wins</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-lg bg-background/50 border border-surface-border">
              <span className="text-slate-400">Current Streak</span>
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-amber-400" /> 5 Days
              </span>
            </div>
          </div>
        </div>

        {/* Unlocked Badges */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" /> Badges & Medals
          </h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-background/50 border border-surface-border">
              <div className="text-2xl mb-1">⚔️</div>
              <div className="text-[10px] font-bold text-white">First Blood</div>
            </div>
            <div className="p-3 rounded-xl bg-background/50 border border-surface-border">
              <div className="text-2xl mb-1">🔥</div>
              <div className="text-[10px] font-bold text-white">7-Day Streak</div>
            </div>
            <div className="p-3 rounded-xl bg-background/50 border border-surface-border">
              <div className="text-2xl mb-1">👑</div>
              <div className="text-[10px] font-bold text-white">Champion</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
