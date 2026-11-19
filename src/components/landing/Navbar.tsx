"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { CodeQuestLogo } from "@/components/common/CodeQuestLogo";
import {
  Code2,
  Swords,
  Trophy,
  Building2,
  Briefcase,
  FileCode,
  ArrowRight,
  User,
  Sparkles,
  Menu,
  X,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function LandingNavbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isCompany = (session?.user as { role?: string })?.role === "COMPANY";
  const isLoggedIn = !!session?.user;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Track scroll position for dynamic glassmorphic elevation
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname === path || (pathname?.startsWith(path) && path !== "/");
  };

  return (
    <header className="sticky top-0 z-50 w-full px-4 sm:px-6 lg:px-8 pt-3 pb-2 transition-all duration-300">
      <div
        className={`max-w-7xl mx-auto flex items-center justify-between rounded-2xl transition-all duration-300 px-4 sm:px-6 h-14 sm:h-15 ${
          isScrolled
            ? "bg-[#090D16]/92 backdrop-blur-2xl border border-white/[0.12] shadow-[0_16px_40px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.14)]"
            : "bg-[#0B0F18]/80 backdrop-blur-xl border border-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.1)]"
        }`}
      >
        {/* Brand Logo with micro-glow hover */}
        <div className="flex items-center gap-3">
          <CodeQuestLogo
            href={isCompany ? "/company/dashboard" : "/"}
            size="sm"
            badge={isCompany ? "ENTERPRISE" : undefined}
          />
        </div>

        {/* Center Nav Links - Interactive Glass Pills */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-3 text-xs font-mono uppercase tracking-wider">
          {isCompany ? (
            <>
              <Link
                href="/company/dashboard"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/company/dashboard")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-volt transition-transform group-hover:scale-110" />
                <span>Contests & Candidates</span>
              </Link>
              <Link
                href="/problems"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/problems")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-combat-cyan transition-transform group-hover:scale-110" />
                <span>Problem Library</span>
              </Link>
              <Link
                href="/leaderboard"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/leaderboard")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400 transition-transform group-hover:scale-110" />
                <span>Leaderboard</span>
              </Link>
              <Link
                href="/company/pricing"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-1.5 ${
                  isActive("/company/pricing")
                    ? "bg-volt/15 text-volt border border-volt/40 font-bold shadow-[0_0_12px_rgba(196,248,42,0.2)]"
                    : "bg-volt/10 text-volt hover:bg-volt/15 border border-volt/25 hover:border-volt/40 font-semibold"
                }`}
              >
                <Sparkles className="w-3 h-3 text-volt" />
                <span>Pricing</span>
              </Link>
            </>
          ) : isLoggedIn ? (
            <>
              <Link
                href="/problems"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/problems")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-combat-cyan transition-transform group-hover:scale-110" />
                <span>Practice</span>
              </Link>
              <Link
                href="/battle"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/battle")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Swords className="w-3.5 h-3.5 text-volt transition-transform group-hover:scale-110" />
                <span>1v1 Arena</span>
                <span className="w-1.5 h-1.5 rounded-full bg-volt animate-pulse" />
              </Link>
              <Link
                href="/opportunities"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/opportunities")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 text-sky-400 transition-transform group-hover:scale-110" />
                <span>Opportunities</span>
              </Link>
              <Link
                href="/leaderboard"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/leaderboard")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-amber-400 transition-transform group-hover:scale-110" />
                <span>Rankings</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/problems"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/problems")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-combat-cyan transition-transform group-hover:scale-110" />
                <span>Practice</span>
              </Link>
              <Link
                href="/battle"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/battle")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Swords className="w-3.5 h-3.5 text-volt transition-transform group-hover:scale-110" />
                <span>1v1 Battle</span>
                <span className="w-1.5 h-1.5 rounded-full bg-volt animate-pulse" />
              </Link>
              <Link
                href="/opportunities"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/opportunities")
                    ? "bg-white/[0.09] text-editorial-white border border-white/[0.14] font-semibold shadow-sm"
                    : "text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08]"
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 text-sky-400 transition-transform group-hover:scale-110" />
                <span>Opportunities</span>
              </Link>
              <Link
                href="/company/pricing"
                className={`group px-3.5 py-1.5 rounded-xl transition-all duration-200 flex items-center gap-2 ${
                  isActive("/company/pricing")
                    ? "bg-volt/15 text-volt border border-volt/40 font-bold shadow-[0_0_12px_rgba(196,248,42,0.15)]"
                    : "bg-volt/[0.07] text-volt/95 hover:bg-volt/[0.14] border border-volt/25 hover:border-volt/40 font-semibold"
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-volt transition-transform group-hover:scale-110" />
                <span>For Employers</span>
                <Sparkles className="w-2.5 h-2.5 text-volt/80 animate-pulse" />
              </Link>
            </>
          )}
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isLoggedIn ? (
            <Link
              href={isCompany ? "/company/profile" : "/dashboard"}
              className="group flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-canvas-float hover:bg-canvas-card border border-canvas-hairline hover:border-volt/50 text-xs font-mono font-medium text-editorial-white transition-all shadow-sm"
            >
              <div className="w-5 h-5 rounded-lg bg-volt/10 border border-volt/30 flex items-center justify-center text-volt">
                <User className="w-3 h-3" />
              </div>
              <span className="group-hover:text-volt transition-colors">
                {session.user?.name?.split(" ")[0] || "Dashboard"}
              </span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider text-editorial-muted hover:text-editorial-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08] transition-all"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="group relative overflow-hidden px-4.5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider text-black bg-gradient-to-r from-volt via-[#d7ff38] to-volt bg-[length:200%_auto] hover:bg-right shadow-[0_0_20px_rgba(196,248,42,0.3)] hover:shadow-[0_0_28px_rgba(196,248,42,0.5)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center gap-1.5"
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  Join Arena
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full duration-700 bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform pointer-events-none" />
              </Link>
            </>
          )}

          {/* Mobile Menu Hamburger Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] text-editorial-muted hover:text-editorial-white transition-colors ml-1"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Animated Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden mt-2 p-4 rounded-2xl bg-[#090D16]/95 backdrop-blur-2xl border border-white/[0.12] shadow-2xl flex flex-col gap-2 font-mono text-xs uppercase"
          >
            {isCompany ? (
              <>
                <Link
                  href="/company/dashboard"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] text-editorial-white font-medium"
                >
                  <Building2 className="w-4 h-4 text-volt" />
                  <span>Contests & Candidates</span>
                </Link>
                <Link
                  href="/problems"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] text-editorial-muted hover:text-editorial-white"
                >
                  <FileCode className="w-4 h-4 text-combat-cyan" />
                  <span>Problem Library</span>
                </Link>
                <Link
                  href="/leaderboard"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] text-editorial-muted hover:text-editorial-white"
                >
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Leaderboard</span>
                </Link>
                <Link
                  href="/company/pricing"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-volt/10 border border-volt/20 text-volt font-bold"
                >
                  <Sparkles className="w-4 h-4 text-volt" />
                  <span>Pricing</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/problems"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] text-editorial-muted hover:text-editorial-white"
                >
                  <Code2 className="w-4 h-4 text-combat-cyan" />
                  <span>Practice Problems</span>
                </Link>
                <Link
                  href="/battle"
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/[0.06] text-editorial-muted hover:text-editorial-white"
                >
                  <div className="flex items-center gap-2.5">
                    <Swords className="w-4 h-4 text-volt" />
                    <span>1v1 Arena Duels</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-volt/20 text-volt border border-volt/30 font-bold">
                    PVP
                  </span>
                </Link>
                <Link
                  href="/opportunities"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] text-editorial-muted hover:text-editorial-white"
                >
                  <Briefcase className="w-4 h-4 text-sky-400" />
                  <span>Opportunities & Bounties</span>
                </Link>
                <Link
                  href="/company/pricing"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-volt/10 border border-volt/20 text-volt font-semibold"
                >
                  <Building2 className="w-4 h-4 text-volt" />
                  <span>For Employers</span>
                </Link>
              </>
            )}

            {!isLoggedIn && (
              <div className="pt-3 mt-1 border-t border-white/[0.08] flex flex-col gap-2">
                <Link
                  href="/login"
                  className="w-full text-center py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.1] text-editorial-white font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="w-full text-center py-2.5 rounded-xl bg-volt hover:bg-volt-hover text-black font-bold tracking-wider shadow-volt-sm"
                >
                  Join Arena →
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
