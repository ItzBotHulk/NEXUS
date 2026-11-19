"use client";

import Link from "next/link";
import { ArrowRight, Terminal, Zap, Shield, Play, Code2, Users } from "lucide-react";
import { motion } from "framer-motion";
import { EyeTracker } from "./EyeTracker";

export function HeroSection() {
  return (
    <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden bg-grid-architect bg-radial-fade">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Kicker Tag */}
        <div className="flex justify-center mb-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-canvas-card border border-canvas-hairline text-editorial-muted text-xs font-mono uppercase tracking-widest shadow-subtle"
          >
            <span className="w-2 h-2 rounded-full bg-volt animate-ping" />
            <span className="text-volt font-bold">[// SYSTEM 01]</span>
            <span className="text-editorial-white">REAL-TIME MULTIPLAYER ARENA</span>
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
            pair program with live audio over sub-50ms sync, and get verified directly on global hiring leaderboards.
          </motion.p>
        </div>

        {/* Interactive Ochi-style Eye Tracker Widget */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="my-8"
        >
          <EyeTracker />
        </motion.div>

        {/* Action CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto"
        >
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-mono font-bold uppercase tracking-wider text-canvas bg-volt hover:bg-volt-hover shadow-volt transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] flex items-center justify-center gap-2 group"
          >
            Start 1v1 Matchmaking
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/problems"
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-mono font-semibold uppercase tracking-wider text-editorial-white bg-canvas-card hover:bg-canvas-float border border-canvas-hairline hover:border-volt/40 transition-all flex items-center justify-center gap-2"
          >
            <Terminal className="w-4 h-4 text-volt" />
            Explore Problems
          </Link>
        </motion.div>

        {/* Architectural Telemetry Matrix */}
        <div className="mt-16 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-canvas-border">
          <div className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline text-center">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-editorial-white">
              10,480+
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-editorial-dim mt-1">
              Evaluated Tests
            </div>
          </div>

          <div className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline text-center">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-volt">
              &lt; 38ms
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-editorial-dim mt-1">
              CRDT Sync Latency
            </div>
          </div>

          <div className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline text-center">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-editorial-white">
              1v1 & Rooms
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-editorial-dim mt-1">
              Battle Modes
            </div>
          </div>

          <div className="p-4 rounded-xl bg-canvas-card border border-canvas-hairline text-center">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-accent-cyan">
              Top 20 ELO
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-editorial-dim mt-1">
              Verified Pipeline
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
