"use client";

import Link from "next/link";
import { ArrowRight, Flame, Shield, Terminal, Zap } from "lucide-react";
import { motion } from "framer-motion";

export function ManifestoSection() {
  return (
    <section className="py-28 bg-canvas relative overflow-hidden border-t border-canvas-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Monospace Kicker */}
        <div className="flex items-center gap-2 mb-8">
          <span className="w-2.5 h-2.5 rounded-full bg-volt" />
          <span className="font-mono text-xs uppercase tracking-widest text-volt">
            [// MANIFESTO // 03]
          </span>
          <span className="text-editorial-dim font-mono text-xs">
            WHY WE BUILT CODEQUEST
          </span>
        </div>

        {/* Big Editorial Statement */}
        <div className="max-w-5xl">
          <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-extrabold text-editorial-white tracking-tight leading-[1.1]">
            MOST CODING PLATFORMS TREAT YOU LIKE A TEST-TAKER. <br />
            <span className="text-volt">CODEQUEST TREATS YOU LIKE A COMPETITOR.</span>
          </h2>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 text-editorial-muted text-base sm:text-lg leading-relaxed font-sans">
            <p>
              Solving algorithmic puzzles in silence against an automated grading script teaches you how to memorize solutions. It doesn&apos;t teach you how to write clean code under fire, explain your mental model out loud, or out-think an opponent.
            </p>
            <p>
              CodeQuest combines real-time synchronization, voice channels, and live code execution into an electrifying arena. When companies scout talent here, they don&apos;t look at resumes—they watch real gameplay replays.
            </p>
          </div>
        </div>

        {/* Tactical Callout Box */}
        <div className="mt-16 p-8 rounded-2xl bg-canvas-card border border-canvas-hairline flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="font-mono text-xs text-volt uppercase tracking-wider font-bold">
              READY TO PROVE YOUR SKILLS?
            </div>
            <div className="font-display text-xl sm:text-2xl font-bold text-editorial-white">
              Claim your handle, complete your placement matches, and rank up.
            </div>
          </div>

          <Link
            href="/register"
            className="px-6 py-3.5 rounded-xl bg-volt hover:bg-volt-hover text-canvas font-mono font-bold text-xs uppercase tracking-wider shadow-volt transition-all flex items-center gap-2 shrink-0 group"
          >
            Enter Matchmaking
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

      </div>
    </section>
  );
}

