"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Code2, Swords, Trophy, Terminal, Building2, Briefcase, FileCode, ArrowRight, User, ChevronRight } from "lucide-react";

export function LandingNavbar() {
  const { data: session } = useSession();
  const isCompany = (session?.user as { role?: string })?.role === "COMPANY";
  const isLoggedIn = !!session?.user;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-surface-border/60 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href={isCompany ? "/company/dashboard" : "/"} className="flex items-center gap-2.5 group">
          <div
            className={`w-10 h-10 rounded-xl p-0.5 transition-transform group-hover:scale-105 ${isCompany
                ? "bg-gradient-to-tr from-nexus-blue to-emerald-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                : "bg-gradient-to-tr from-nexus-purple to-nexus-blue shadow-glow-purple"
              }`}
          >
            <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
              {isCompany ? (
                <Building2 className="w-5 h-5 text-nexus-blue" />
              ) : (
                <Terminal className="w-5 h-5 text-nexus-purpleGlow" />
              )}
            </div>
          </div>
          <span className="text-xl font-bold tracking-wider font-mono bg-gradient-to-r from-white via-slate-200 to-nexus-purpleGlow bg-clip-text text-transparent">
            NEXUS
          </span>
        </Link>

        {/* Center Nav Links - STRICT ROLE SEPARATION */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-300">
          {isCompany ? (
            // COMPANY VIEW ONLY:
            // Problem statements, Contests & Candidates, Leaderboards, Pricing
            <>
              <Link href="/company/dashboard" className="hover:text-nexus-blue transition-colors flex items-center gap-1.5 font-semibold text-white">
                <Building2 className="w-4 h-4 text-nexus-blue" /> Contests & Candidates
              </Link>
              <Link href="/problems" className="hover:text-nexus-blue transition-colors flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-emerald-400" /> Problem Statements
              </Link>
              <Link href="/leaderboard" className="hover:text-nexus-blue transition-colors flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" /> Developer Leaderboard
              </Link>
              <Link href="/company/pricing" className="hover:text-nexus-blue transition-colors flex items-center gap-1.5 text-nexus-blue">
                Challenge Pricing
              </Link>
            </>
          ) : isLoggedIn ? (
            // DEVELOPER VIEW ONLY:
            // Practice, Battle Arena, Leaderboard, Opportunities (NO company portal!)
            <>
              <Link href="/problems" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-nexus-purple" /> Practice
              </Link>
              <Link href="/battle" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
                <Swords className="w-4 h-4 text-nexus-blue" /> Battle Arena
              </Link>
              <Link href="/opportunities" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5 text-white">
                <Briefcase className="w-4 h-4 text-emerald-400" /> Opportunities
              </Link>
              <Link href="/leaderboard" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" /> Leaderboard
              </Link>
            </>
          ) : (
            // PUBLIC VISITOR VIEW:
            <>
              <Link href="/problems" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-nexus-purple" /> Practice
              </Link>
              <Link href="/battle" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
                <Swords className="w-4 h-4 text-nexus-blue" /> Battle Arena
              </Link>
              <Link href="/opportunities" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5 text-white">
                <Briefcase className="w-4 h-4 text-emerald-400" /> Opportunities
              </Link>
              <Link href="/leaderboard" className="hover:text-nexus-purpleGlow transition-colors flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" /> Leaderboard
              </Link>
              <Link href="/company/pricing" className="hover:text-nexus-blue transition-colors flex items-center gap-1.5 text-nexus-blue font-semibold">
                <Building2 className="w-4 h-4" /> For Companies
              </Link>
            </>
          )}
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <div className="flex items-center gap-2.5">
              <Link
                href={isCompany ? "/company/dashboard" : "/profile"}
                className={`group relative flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-all duration-300 backdrop-blur-md ${
                  isCompany
                    ? "bg-surface-card/90 border-nexus-blue/30 hover:border-nexus-blue hover:shadow-[0_0_20px_rgba(59,130,246,0.35)]"
                    : "bg-surface-card/90 border-nexus-purple/30 hover:border-nexus-purple hover:shadow-[0_0_20px_rgba(168,85,247,0.35)]"
                }`}
              >
                {/* Glowing Avatar Capsule */}
                <div className="relative">
                  <div
                    className={`w-8 h-8 rounded-full p-[1.5px] transition-transform duration-300 group-hover:scale-105 shadow-inner ${
                      isCompany
                        ? "bg-gradient-to-tr from-nexus-blue via-cyan-400 to-emerald-400"
                        : "bg-gradient-to-tr from-nexus-purple via-fuchsia-500 to-nexus-blue"
                    }`}
                  >
                    <div className="w-full h-full rounded-full bg-[#07090E] flex items-center justify-center font-bold text-xs text-white">
                      {session?.user?.name ? (
                        session.user.name.charAt(0).toUpperCase()
                      ) : (
                        <User className="w-4 h-4 text-nexus-purpleGlow" />
                      )}
                    </div>
                  </div>
                  {/* Status Beacon */}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#07090E]" />
                </div>

                {/* Profile Identity Text */}
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-white group-hover:text-nexus-purpleGlow transition-colors leading-tight truncate max-w-[120px]">
                    {session?.user?.name || "Profile"}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 leading-tight">
                    {isCompany ? "Recruiter" : "Profile"}
                  </span>
                </div>

                {/* Micro-arrow */}
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all duration-200" />
              </Link>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-1.5"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:from-purple-600 hover:to-blue-600 shadow-glow-purple transition-all duration-200 hover:scale-105 active:scale-95"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
