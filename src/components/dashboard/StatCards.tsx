"use client";

import { Shield, Zap, CheckCircle2, Swords, Flame, ArrowUpRight, Award, Play } from "lucide-react";
import Link from "next/link";

export function DashboardStatCards() {
  return (
    <div className="space-y-8">
      {/* Top 4 Primary Widget Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Current Rank & Rating */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border relative overflow-hidden group hover:border-nexus-purple/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase text-slate-400">Current Rank</span>
            <div className="w-8 h-8 rounded-lg bg-nexus-purple/10 border border-nexus-purple/30 flex items-center justify-center text-nexus-purpleGlow">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">DIAMOND I</div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">Rating: 1,850 ELO</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
              +42 this week
            </span>
          </div>
        </div>

        {/* Card 2: XP Progress */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border relative overflow-hidden group hover:border-nexus-blue/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase text-slate-400">Level 14 • XP</span>
            <div className="w-8 h-8 rounded-lg bg-nexus-blue/10 border border-nexus-blue/30 flex items-center justify-center text-nexus-blue">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">4,250 / 5,000 XP</div>
          {/* Progress Bar */}
          <div className="mt-3 w-full bg-background rounded-full h-2 overflow-hidden border border-surface-border">
            <div className="bg-gradient-to-r from-nexus-purple to-nexus-blue h-full rounded-full w-[85%]" />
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
          <div className="text-2xl font-extrabold text-white font-mono">34 Solved</div>
          <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold font-mono">
            <span className="text-emerald-400">Easy: 18</span>
            <span className="text-amber-400">Med: 12</span>
            <span className="text-rose-400">Hard: 4</span>
          </div>
        </div>

        {/* Card 4: Battle Win Rate */}
        <div className="glass-card p-6 rounded-2xl border border-surface-border relative overflow-hidden group hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase text-slate-400">1v1 Win Rate</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Swords className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">70.5%</div>
          <div className="mt-2 text-xs text-slate-400">
            24 Wins / 34 Battles Played
          </div>
        </div>
      </div>

      {/* Main Bottom Section: Recommended Problems & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Recommended Practice Challenges */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Play className="w-5 h-5 text-nexus-purpleGlow" /> Recommended Challenges
            </h3>
            <Link href="/problems" className="text-xs text-nexus-purpleGlow hover:underline flex items-center gap-1">
              View All Problems <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {[
              { title: "Two Sum", difficulty: "EASY", category: "Arrays & Hashing", passRate: "49.2%", slug: "two-sum" },
              { title: "Valid Anagram", difficulty: "EASY", category: "Strings", passRate: "63.4%", slug: "valid-anagram" },
              { title: "Longest Substring Without Repeating", difficulty: "MEDIUM", category: "Sliding Window", passRate: "34.5%", slug: "longest-substring-without-repeating-characters" },
              { title: "Binary Search", difficulty: "EASY", category: "Algorithms", passRate: "56.8%", slug: "binary-search" },
            ].map((prob) => (
              <div
                key={prob.slug}
                className="glass-card p-4 rounded-xl border border-surface-border flex items-center justify-between hover:border-nexus-purple/40 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-white hover:text-nexus-purpleGlow transition-colors">
                      {prob.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        prob.difficulty === "EASY"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 flex items-center gap-4">
                    <span>Topic: {prob.category}</span>
                    <span>Acceptance: {prob.passRate}</span>
                  </div>
                </div>

                <Link
                  href={`/problems/${prob.slug}`}
                  className="px-3.5 py-1.5 rounded-lg bg-surface-card hover:bg-nexus-purple hover:text-white border border-surface-border text-xs font-semibold text-slate-200 transition-all"
                >
                  Solve Studio
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Friends Online & Recent Achievements */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> Recent Achievements
            </h4>

            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 border border-surface-border">
                <span className="text-xl">⚔️</span>
                <div>
                  <div className="text-xs font-bold text-white">First Blood</div>
                  <div className="text-[10px] text-slate-400">Solved your first competitive battle</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 border border-surface-border">
                <span className="text-xl">🔥</span>
                <div>
                  <div className="text-xs font-bold text-white">7-Day Streak</div>
                  <div className="text-[10px] text-slate-400">Maintained daily activity</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
