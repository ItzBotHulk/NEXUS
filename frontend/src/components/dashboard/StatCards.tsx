"use client";

import { Shield, Zap, CheckCircle2, Swords, Flame, ArrowUpRight, Award, Play, Terminal, Activity } from "lucide-react";
import Link from "next/link";

export function DashboardStatCards() {
  return (
    <div className="space-y-8 select-none">
      {/* Top 4 Precision Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Current Rank & Rating */}
        <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-5 group hover:border-volt/40 transition-all shadow-subtle">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-editorial-dim">
              Current Rank
            </span>
            <div className="w-8 h-8 rounded-lg bg-canvas-float border border-canvas-hairline flex items-center justify-center text-volt">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-editorial-white font-mono">
            DIAMOND I
          </div>
          <div className="mt-2 flex items-center justify-between text-xs font-mono">
            <span className="text-editorial-muted">Rating: 1,850 ELO</span>
            <span className="text-combat-easy font-bold flex items-center gap-0.5">
              +42 this week
            </span>
          </div>
        </div>

        {/* Card 2: XP Progress Track */}
        <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-5 group hover:border-volt/40 transition-all shadow-subtle">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-editorial-dim">
              Level 14 • Battle XP
            </span>
            <div className="w-8 h-8 rounded-lg bg-canvas-float border border-canvas-hairline flex items-center justify-center text-volt">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-editorial-white font-mono">
            4,250 / 5,000
          </div>
          <div className="mt-3 w-full bg-canvas-subtle rounded-full h-1.5 overflow-hidden border border-canvas-border">
            <div className="bg-volt h-full rounded-full w-[85%]" />
          </div>
        </div>

        {/* Card 3: Solved Problems */}
        <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-5 group hover:border-combat-easy/40 transition-all shadow-subtle">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-editorial-dim">
              Problems Solved
            </span>
            <div className="w-8 h-8 rounded-lg bg-canvas-float border border-canvas-hairline flex items-center justify-center text-combat-easy">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-editorial-white font-mono">
            34 Solved
          </div>
          <div className="mt-2 flex items-center gap-3 text-[11px] font-mono">
            <span className="text-combat-easy">Easy: 18</span>
            <span className="text-combat-medium">Med: 12</span>
            <span className="text-combat-hard">Hard: 4</span>
          </div>
        </div>

        {/* Card 4: Battle Win Rate */}
        <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-5 group hover:border-combat-cyan/40 transition-all shadow-subtle">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-editorial-dim">
              1v1 Win Velocity
            </span>
            <div className="w-8 h-8 rounded-lg bg-canvas-float border border-canvas-hairline flex items-center justify-center text-combat-cyan">
              <Swords className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-editorial-white font-mono">
            70.5%
          </div>
          <div className="mt-2 text-xs font-mono text-editorial-muted">
            24 Wins / 34 Battles
          </div>
        </div>

      </div>

      {/* Main Bottom Section: Recommended Problems & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Recommended Practice Challenges */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-editorial-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-volt" /> Recommended Challenges
            </h3>
            <Link
              href="/problems"
              className="text-xs font-mono text-volt hover:underline flex items-center gap-1"
            >
              Problem Matrix <ArrowUpRight className="w-3.5 h-3.5" />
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
                className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline flex items-center justify-between hover:border-volt/40 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-editorial-white font-display">
                      {prob.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        prob.difficulty === "EASY"
                          ? "bg-combat-easy/10 text-combat-easy border border-combat-easy/20"
                          : "bg-combat-medium/10 text-combat-medium border border-combat-medium/20"
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-editorial-dim flex items-center gap-4">
                    <span>Topic: {prob.category}</span>
                    <span>Acceptance: {prob.passRate}</span>
                  </div>
                </div>

                <Link
                  href={`/problems/${prob.slug}`}
                  className="px-3.5 py-1.5 rounded-lg bg-canvas-float hover:bg-volt hover:text-canvas border border-canvas-hairline text-xs font-mono font-bold text-editorial-white transition-all"
                >
                  Solve Studio
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Verified Achievements */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-6 space-y-4">
            <h4 className="text-xs font-mono font-bold text-editorial-white uppercase tracking-widest flex items-center gap-2">
              <Award className="w-4 h-4 text-volt" /> Verified Badges
            </h4>

            <div className="space-y-3 font-mono">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-canvas-subtle border border-canvas-border">
                <div className="w-8 h-8 rounded-lg bg-volt/10 border border-volt/20 text-volt flex items-center justify-center font-bold text-xs">
                  01
                </div>
                <div>
                  <div className="text-xs font-bold text-editorial-white">First Blood Duel</div>
                  <div className="text-[10px] text-editorial-dim">Won 1v1 battle under 3 minutes</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-canvas-subtle border border-canvas-border">
                <div className="w-8 h-8 rounded-lg bg-combat-cyan/10 border border-combat-cyan/20 text-combat-cyan flex items-center justify-center font-bold text-xs">
                  02
                </div>
                <div>
                  <div className="text-xs font-bold text-editorial-white">7-Day Combat Streak</div>
                  <div className="text-[10px] text-editorial-dim">Maintained daily active arena runs</div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
