"use client";

import Link from "next/link";
import { Code2, Swords, Users, Trophy, Sparkles, Terminal } from "lucide-react";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-surface-border/60 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-nexus-purple to-nexus-blue p-0.5 shadow-glow-purple transition-transform group-hover:scale-105">
            <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
              <Terminal className="w-5 h-5 text-nexus-purpleGlow" />
            </div>
          </div>
          <span className="text-xl font-bold tracking-wider font-mono bg-gradient-to-r from-white via-slate-200 to-nexus-purpleGlow bg-clip-text text-transparent">
            NEXUS
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <Link href="#features" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-nexus-purple" /> Product
          </Link>
          <Link href="#battle" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-nexus-blue" /> Battle
          </Link>
          <Link href="#community" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
            <Users className="w-4 h-4 text-nexus-cyan" /> Community
          </Link>
          <Link href="#leaderboard" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400" /> Leaderboard
          </Link>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Log In
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:from-purple-600 hover:to-blue-600 shadow-glow-purple transition-all duration-200 hover:scale-105 active:scale-95"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
