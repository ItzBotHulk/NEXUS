"use client";

import Link from "next/link";
import { ArrowRight, Terminal, Zap, Shield, Play, Code2, Users, CheckCircle2, Trophy, Clock } from "lucide-react";
import { motion } from "framer-motion";

export function HeroSection() {
  return (
    <section className="relative pt-12 pb-20 md:pt-16 md:pb-24 overflow-hidden bg-grid-architect bg-radial-fade">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Kicker Tag */}
        <div className="flex justify-center mb-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-canvas-card border border-canvas-hairline text-editorial-muted text-xs font-mono tracking-wide shadow-subtle"
          >
            <span className="w-2 h-2 rounded-full bg-volt animate-pulse" />
            <span className="text-volt font-bold">1v1 PvP Arenas</span>
            <span className="text-editorial-dim">•</span>
            <span className="text-editorial-white font-medium">Algorithmic Duels & Verified Technical Hiring</span>
          </motion.div>
        </div>

        {/* Monumental Kinetic Headline */}
        <div className="text-center max-w-5xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-editorial-white leading-[1.05]"
          >
            CODE IS COMBAT. <br />
            <span className="text-volt">WIN WITH SPEED.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-base sm:text-xl text-editorial-muted max-w-2xl mx-auto font-sans leading-relaxed"
          >
            Escape boring solo problem sheets. Jump into real-time 1v1 code duels,
            collaborate with live audio over sub-50ms sync, and get verified directly on global hiring leaderboards.
          </motion.p>
        </div>

        {/* Action CTAs - Prominent and directly visible */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto"
        >
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-mono font-bold uppercase tracking-wider text-canvas bg-volt hover:bg-volt-hover shadow-volt transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] flex items-center justify-center gap-2 group"
          >
            Start 1v1 Matchmaking
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/login?callbackUrl=/problems"
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-mono font-semibold uppercase tracking-wider text-editorial-white bg-canvas-card hover:bg-canvas-float border border-canvas-hairline hover:border-volt/40 transition-all flex items-center justify-center gap-2"
          >
            <Code2 className="w-4 h-4 text-volt" />
            Explore Problems
          </Link>
        </motion.div>

        {/* CodeQuest Combat Terminal Mockup (Replaces awkward cartoon eye-tracker) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="mt-12 max-w-3xl mx-auto rounded-2xl bg-[#0B0F17] border border-[#1E2638] shadow-2xl overflow-hidden text-left font-mono"
        >
          {/* Terminal Window Header */}
          <div className="bg-[#12161F] px-4 py-3 border-b border-[#1E2638] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <span className="ml-2 text-xs text-slate-400 font-medium">two-sum-combat.ts • 1v1 Arena Duel</span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-volt font-bold">
                <span className="w-2 h-2 rounded-full bg-volt animate-pulse" /> LIVE DUEL
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> 04:12 remaining
              </span>
            </div>
          </div>

          {/* Code Body */}
          <div className="p-5 text-xs text-slate-300 leading-relaxed overflow-x-auto bg-[#070A10]">
            <div className="text-slate-500 select-none mb-1">{"// Player 1: alex_coder (1186 Elo) vs Player 2: sarah_t (1210 Elo)"}</div>
            <div className="text-slate-500 select-none mb-2">{"// Objective: Return indices of two numbers that add up to target"}</div>
            <p>
              <span className="text-cyan-400 font-semibold">function</span> <span className="text-volt font-semibold">twoSum</span>(nums: <span className="text-amber-300">number[]</span>, target: <span className="text-amber-300">number</span>): <span className="text-amber-300">number[]</span> &#123;
            </p>
            <p className="pl-4">
              <span className="text-cyan-400">const</span> map = <span className="text-cyan-400">new</span> <span className="text-amber-300">Map</span>&lt;<span className="text-amber-300">number</span>, <span className="text-amber-300">number</span>&gt;();
            </p>
            <p className="pl-4">
              <span className="text-purple-400">for</span> (<span className="text-cyan-400">let</span> i = 0; i &lt; nums.length; i++) &#123;
            </p>
            <p className="pl-8">
              <span className="text-cyan-400">const</span> complement = target - nums[i];
            </p>
            <p className="pl-8">
              <span className="text-purple-400">if</span> (map.<span className="text-blue-300">has</span>(complement)) &#123;
            </p>
            <p className="pl-12 text-emerald-400 font-semibold">
              <span className="text-purple-400">return</span> [map.<span className="text-blue-300">get</span>(complement)!, i];
            </p>
            <p className="pl-8">&#125;</p>
            <p className="pl-8">map.<span className="text-blue-300">set</span>(nums[i], i);</p>
            <p className="pl-4">&#125;</p>
            <p className="pl-4 text-slate-500"><span className="text-purple-400">return</span> [];</p>
            <p>&#125;</p>
          </div>

          {/* Test Execution Output Banner */}
          <div className="bg-[#101726] border-t border-[#1E2638] px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Verdict: Accepted (10/10 Testcases Passed)</span>
            </div>
            <div className="flex items-center gap-4 text-slate-400 text-[11px]">
              <span>Runtime: <span className="text-white font-bold">14 ms</span> (Beats 94.2%)</span>
              <span className="text-slate-600">•</span>
              <span>Memory: <span className="text-white font-bold">14.1 MB</span></span>
              <span className="text-slate-600">•</span>
              <span className="text-volt font-bold">+15 Elo Rating</span>
            </div>
          </div>
        </motion.div>

        {/* Architectural Telemetry Matrix */}
        <div className="mt-14 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-canvas-border">
          <div className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline text-center">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-editorial-white">
              10
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-editorial-dim mt-1">
              Curated Challenges
            </div>
          </div>

          <div className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline text-center">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-volt">
              &lt; 50ms
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-editorial-dim mt-1">
              Real-Time CRDT Sync
            </div>
          </div>

          <div className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline text-center">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-editorial-white">
              1v1 PvP
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-editorial-dim mt-1">
              Rated Matchmaking
            </div>
          </div>

          <div className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline text-center">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-accent-cyan">
              Top 20 ELO
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-editorial-dim mt-1">
              Verified Candidate Radar
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
