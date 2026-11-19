"use client";

import {
  Swords,
  Users,
  Edit3,
  Trophy,
  Terminal,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  Sparkles,
  GitPullRequest,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";

export function FeatureGrid() {
  return (
    <section id="features" className="py-24 bg-canvas-subtle border-t border-canvas-hairline relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-canvas-card border border-canvas-hairline text-volt text-xs font-mono uppercase tracking-widest mb-4">
              [// ARCHITECTURE 02]
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-editorial-white tracking-tight">
              BUILT FOR <span className="text-volt">COMPETITIVE VELOCITY</span>
            </h2>
          </div>
          <p className="text-editorial-muted max-w-md text-sm font-sans leading-relaxed">
            Every feature is engineered to replace passive multiple-choice tests with high-fidelity, real-time code execution.
          </p>
        </div>

        {/* Asymmetrical Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Bento 1: 1v1 Battle Arena (Span 2) */}
          <div className="md:col-span-2 rounded-2xl bg-canvas-card border border-canvas-hairline p-8 flex flex-col justify-between group hover:border-volt/40 transition-all duration-300">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-canvas-float border border-canvas-hairline flex items-center justify-center text-volt group-hover:scale-105 transition-transform">
                  <Swords className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs uppercase tracking-widest text-editorial-dim">
                  MODE_01 // REAL-TIME DUELS
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-editorial-white mb-2 group-hover:text-volt transition-colors">
                1v1 Head-to-Head Battle Arenas
              </h3>
              <p className="text-editorial-muted text-sm max-w-xl leading-relaxed">
                Race against opponents under strict countdown timers. Watch opponent progress bars update in real time with hidden code until submission.
              </p>
            </div>

            {/* Embedded Visual: Live Matchmaker Telemetry */}
            <div className="mt-8 p-4 rounded-xl bg-canvas-subtle border border-canvas-border grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
              <div className="flex flex-col">
                <span className="text-editorial-dim text-[10px] uppercase">Matchmaking Queue</span>
                <span className="text-editorial-white font-bold mt-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-volt animate-ping" />
                  &lt; 4 sec average
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-editorial-dim text-[10px] uppercase">ELO Rating System</span>
                <span className="text-volt font-bold mt-1">Glicko-2 Calibrated</span>
              </div>
              <div className="flex flex-col">
                <span className="text-editorial-dim text-[10px] uppercase">Supported Sandbox</span>
                <span className="text-editorial-white font-bold mt-1">JS • TS • Python • C++</span>
              </div>
            </div>
          </div>

          {/* Bento 2: Collaborative Studio with Animated Cursors (Span 1) */}
          <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-8 flex flex-col justify-between group hover:border-accent-cyan/40 transition-all duration-300">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-canvas-float border border-canvas-hairline flex items-center justify-center text-accent-cyan group-hover:scale-105 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs uppercase tracking-widest text-editorial-dim">
                  MODE_02
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-editorial-white mb-2">
                CRDT Pair Studio
              </h3>
              <p className="text-editorial-muted text-xs leading-relaxed">
                Simultaneous multi-cursor editing powered by Yjs with low-latency WebRTC audio channels.
              </p>
            </div>

            {/* Visual: Simulated Multi-User Cursors */}
            <div className="mt-8 p-4 rounded-xl bg-canvas-subtle border border-canvas-border relative overflow-hidden h-28 flex flex-col justify-center">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-volt" />
                <span className="px-2 py-0.5 rounded bg-volt/10 text-volt text-[10px] font-mono border border-volt/20">
                  Alex [typing solution...]
                </span>
              </div>
              <div className="flex items-center gap-2 mt-3 ml-6">
                <span className="w-2 h-2 rounded-full bg-combat-cyan" />
                <span className="px-2 py-0.5 rounded bg-combat-cyan/10 text-combat-cyan text-[10px] font-mono border border-combat-cyan/20">
                  Elena [cursor at line 14]
                </span>
              </div>
            </div>
          </div>

          {/* Bento 3: Code & Draw Algorithmic Whiteboard (Span 1) */}
          <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-8 flex flex-col justify-between group hover:border-combat-medium/40 transition-all duration-300">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-canvas-float border border-canvas-hairline flex items-center justify-center text-combat-medium group-hover:scale-105 transition-transform">
                  <Edit3 className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs uppercase tracking-widest text-editorial-dim">
                  MODE_03
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-editorial-white mb-2">
                Code & Draw Canvas
              </h3>
              <p className="text-editorial-muted text-xs leading-relaxed">
                Draw binary trees, DFS search paths, and system architectures live on a collaborative whiteboard while coding.
              </p>
            </div>

            {/* Visual: Binary Tree Vector Graphic */}
            <div className="mt-8 p-4 rounded-xl bg-canvas-subtle border border-canvas-border flex items-center justify-center h-28 font-mono text-xs">
              <div className="flex flex-col items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-combat-medium/20 text-combat-medium border border-combat-medium/40 flex items-center justify-center font-bold text-[11px]">
                  Root
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-6 h-6 rounded-full bg-canvas-card border border-canvas-hairline text-editorial-muted flex items-center justify-center text-[10px]">
                    L
                  </div>
                  <div className="w-6 h-6 rounded-full bg-canvas-card border border-canvas-hairline text-editorial-muted flex items-center justify-center text-[10px]">
                    R
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bento 4: B2B Verified Talent Radar (Span 2) */}
          <div className="md:col-span-2 rounded-2xl bg-canvas-card border border-canvas-hairline p-8 flex flex-col justify-between group hover:border-volt/40 transition-all duration-300">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-canvas-float border border-canvas-hairline flex items-center justify-center text-combat-easy group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs uppercase tracking-widest text-editorial-dim">
                  MODE_04 // B2B TALENT PIPELINE
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-editorial-white mb-2 group-hover:text-volt transition-colors">
                Rating-Verified Candidate Pipeline
              </h3>
              <p className="text-editorial-muted text-sm max-w-xl leading-relaxed">
                Companies host custom algorithmic challenges and invite top-tier developers filtered by verified battle ratings, bypassing resume screening.
              </p>
            </div>

            {/* Embedded Visual: Company Verified Candidate Pipeline Badge */}
            <div className="mt-8 p-4 rounded-xl bg-canvas-subtle border border-canvas-border flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-combat-easy/20 text-combat-easy border border-combat-easy/30 flex items-center justify-center font-bold">
                  ✓
                </div>
                <div>
                  <div className="text-editorial-white font-bold">Verified Top 5% Developer</div>
                  <div className="text-editorial-dim text-[11px]">Verified over 12 live anti-cheat duels</div>
                </div>
              </div>

              <div className="px-3.5 py-1.5 rounded-lg bg-combat-easy/10 border border-combat-easy/30 text-combat-easy font-bold uppercase tracking-wider text-[11px]">
                Instant Interview Fast-Track
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
