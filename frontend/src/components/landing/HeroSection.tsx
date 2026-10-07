"use client";

import Link from "next/link";
import { Swords, Code2, Users, Flame, ArrowRight, Play } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-20 pb-16 md:pt-28 md:pb-24">
      {/* Glow Effects Background */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-nexus-purple/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[450px] h-[300px] bg-nexus-blue/20 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-nexus-purple/30 bg-nexus-purple/10 text-nexus-purpleGlow text-xs font-semibold uppercase tracking-wider mb-8 animate-pulse">
          <Flame className="w-4 h-4 text-amber-400" /> Real-Time Social Competitive Coding
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1]">
          Code. Compete. <br className="hidden sm:inline" />
          <span className="text-gradient-purple-blue">Connect.</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
          Turn solo coding practice into a high-stakes, real-time multiplayer experience. 
          Race against peers, pair program live, draw algorithms, and dominate community leaderboards.
        </p>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-nexus-purple via-indigo-600 to-nexus-blue hover:opacity-95 shadow-glow-purple transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2"
          >
            Start Coding Now <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/problems"
            className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold text-slate-200 glass-card hover:bg-surface-hover border border-surface-border transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5 text-nexus-blue" /> Browse Problems
          </Link>
        </div>

        {/* Social Metrics Bar */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto pt-8 border-t border-surface-border/50">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">10,000+</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Submissions Evaluated</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-nexus-purpleGlow font-mono">1v1 & Rooms</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Competitive Modes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-nexus-blue font-mono">&lt; 50ms</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">CRDT Sync Latency</div>
          </div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">7+</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Supported Languages</div>
          </div>
        </div>
      </div>
    </section>
  );
}
