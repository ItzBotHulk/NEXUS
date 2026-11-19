"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Code2,
  Swords,
  Trophy,
  Terminal,
  Building2,
  Briefcase,
  FileCode,
  ArrowRight,
  User,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";

export function LandingNavbar() {
  const { data: session } = useSession();
  const isCompany = (session?.user as { role?: string })?.role === "COMPANY";
  const isLoggedIn = !!session?.user;

  return (
    <header className="sticky top-0 z-50 w-full px-4 sm:px-6 lg:px-8 pt-3 pb-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between rounded-2xl bg-canvas-card/80 backdrop-blur-xl border border-canvas-hairline px-4 sm:px-6 h-14 shadow-subtle">
        {/* Brand Logo */}
        <Link
          href={isCompany ? "/company/dashboard" : "/"}
          className="flex items-center gap-3 group select-none"
        >
          <div className="w-8 h-8 rounded-lg bg-canvas-float border border-canvas-hairline flex items-center justify-center transition-all duration-300 group-hover:border-volt group-hover:scale-105">
            {isCompany ? (
              <Building2 className="w-4 h-4 text-accent-cyan" />
            ) : (
              <Terminal className="w-4 h-4 text-volt" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="font-display text-base font-extrabold tracking-wider text-editorial-white group-hover:text-volt transition-colors">
              NEXUS
            </span>
            <span className="font-mono text-[9px] uppercase tracking-widest text-editorial-dim">
              v2.4 // PROTOCOL
            </span>
          </div>
        </Link>

        {/* Live Arena Status Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-canvas-float border border-canvas-border text-[11px] font-mono text-editorial-muted">
          <span className="w-2 h-2 rounded-full bg-volt animate-pulse" />
          <span className="text-editorial-white font-bold">42 LIVE DUELS</span>
          <span className="text-editorial-dim">|</span>
          <span className="text-volt font-mono">18ms CRDT</span>
        </div>

        {/* Center Nav Links - Strict Role Separation */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-mono uppercase tracking-wider text-editorial-muted">
          {isCompany ? (
            <>
              <Link
                href="/company/dashboard"
                className="hover:text-volt transition-colors flex items-center gap-1.5 text-editorial-white font-semibold"
              >
                <Building2 className="w-3.5 h-3.5 text-volt" /> Contests & Candidates
              </Link>
              <Link
                href="/problems"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <FileCode className="w-3.5 h-3.5" /> Problem Library
              </Link>
              <Link
                href="/leaderboard"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <Trophy className="w-3.5 h-3.5" /> Leaderboard
              </Link>
              <Link
                href="/company/pricing"
                className="hover:text-volt transition-colors text-volt font-bold flex items-center gap-1.5"
              >
                Pricing
              </Link>
            </>
          ) : isLoggedIn ? (
            <>
              <Link
                href="/problems"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <Code2 className="w-3.5 h-3.5 text-volt" /> Practice
              </Link>
              <Link
                href="/battle"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <Swords className="w-3.5 h-3.5" /> 1v1 Arena
              </Link>
              <Link
                href="/opportunities"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <Briefcase className="w-3.5 h-3.5" /> Opportunities
              </Link>
              <Link
                href="/leaderboard"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <Trophy className="w-3.5 h-3.5" /> Rankings
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/problems"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <Code2 className="w-3.5 h-3.5" /> Practice
              </Link>
              <Link
                href="/battle"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <Swords className="w-3.5 h-3.5" /> 1v1 Battle
              </Link>
              <Link
                href="/opportunities"
                className="hover:text-volt transition-colors flex items-center gap-1.5"
              >
                <Briefcase className="w-3.5 h-3.5" /> Opportunities
              </Link>
              <Link
                href="/company/pricing"
                className="hover:text-volt transition-colors text-volt font-semibold flex items-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5" /> For Employers
              </Link>
            </>
          )}
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <Link
              href={isCompany ? "/company/profile" : "/profile"}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-canvas-float hover:bg-canvas-card border border-canvas-hairline hover:border-volt text-xs font-mono font-medium text-editorial-white transition-all"
            >
              <User className="w-3.5 h-3.5 text-volt" />
              <span>{session.user?.name?.split(" ")[0] || "Profile"}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-block px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider text-editorial-muted hover:text-editorial-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-1.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider text-canvas bg-volt hover:bg-volt-hover shadow-volt-sm transition-all duration-200 hover:scale-[1.02] flex items-center gap-1.5"
              >
                Join Arena <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
