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
  FileCode,
  ArrowRight,
  User,
  Menu,
  X,
  Compass,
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
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname === path || (pathname?.startsWith(path) && path !== "/");
  };

  return (
    <header className="sticky top-0 z-50 w-full px-3 sm:px-6 lg:px-8 pt-3 pb-2 transition-all duration-300">
      <div
        className={`max-w-7xl mx-auto flex items-center justify-between rounded-2xl transition-all duration-300 px-4 sm:px-6 h-14 sm:h-15 border border-white/[0.08] border-t-white/[0.15] ${
          isScrolled
            ? "bg-[#0B0F17]/95 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
            : "bg-[#0B0F17]/85 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
        }`}
      >
        {/* Brand Logo - clean without Protocol v2.4 */}
        <div className="flex items-center gap-3">
          <CodeQuestLogo
            href={isCompany ? "/company/dashboard" : "/"}
            size="sm"
            badge={isCompany ? "ENTERPRISE" : undefined}
          />
        </div>

        {/* Center Nav Links - Modern glass pill navigation */}
        <nav className="hidden md:flex items-center gap-1 text-[13px] font-medium">
          {isCompany ? (
            <>
              <Link
                href="/company/dashboard"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/company/dashboard")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Building2 className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Contests & candidates</span>
              </Link>
              <Link
                href="/problems"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/problems")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <FileCode className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Problem library</span>
              </Link>
              <Link
                href="/leaderboard"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/leaderboard")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Trophy className="w-4 h-4 text-amber-400 group-hover:text-amber-300 transition-colors" />
                <span>Leaderboard</span>
              </Link>
              <Link
                href="/company/pricing"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-1.5 ${
                  isActive("/company/pricing")
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
                    : "text-slate-300 hover:text-cyan-400 hover:bg-white/[0.05]"
                }`}
              >
                <span>Pricing</span>
              </Link>
            </>
          ) : isLoggedIn ? (
            <>
              <Link
                href="/problems"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/problems")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Code2 className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Practice</span>
              </Link>
              <Link
                href="/study-plans"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/study-plans")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Compass className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Study plans</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  New
                </span>
              </Link>
              <Link
                href="/battle"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/battle")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Swords className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Battle</span>
              </Link>
              <Link
                href="/contests"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/contests") || isActive("/opportunities")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Trophy className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Contests</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login?callbackUrl=/problems"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/problems")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Code2 className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Practice</span>
              </Link>
              <Link
                href="/login?callbackUrl=/study-plans"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/study-plans")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Compass className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Study plans</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  New
                </span>
              </Link>
              <Link
                href="/login?callbackUrl=/battle"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/battle")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Swords className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Battle</span>
              </Link>
              <Link
                href="/login?callbackUrl=/contests"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/contests") || isActive("/opportunities")
                    ? "bg-white/[0.08] text-white border border-white/[0.08] shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Trophy className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span>Contests</span>
              </Link>
              <Link
                href="/register?role=company"
                className={`px-3 py-1.5 rounded-lg transition-all duration-150 flex items-center gap-2 group ${
                  isActive("/company/pricing")
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
                    : "text-slate-300 hover:text-cyan-300 hover:bg-white/[0.05]"
                }`}
              >
                <Building2 className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                <span>For employers</span>
              </Link>
            </>
          )}
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {isLoggedIn ? (
            <Link
              href={isCompany ? "/company/profile" : "/dashboard"}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-sm font-medium text-white transition-all shadow-sm hover:border-white/[0.15]"
            >
              <User className="w-4 h-4 text-cyan-400" />
              <span>{session.user?.name?.split(" ")[0] || "Dashboard"}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center px-3.5 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] rounded-lg transition-all duration-150"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="group relative overflow-hidden px-4 py-1.5 rounded-lg text-sm font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 via-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] active:scale-[0.98] transition-all duration-150 flex items-center gap-1.5"
              >
                <span>Join arena</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </>
          )}

          {/* Mobile Menu Hamburger Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white transition-colors"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Animated Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="md:hidden mt-2 p-3 rounded-2xl bg-[#0B0F17]/95 backdrop-blur-xl border border-white/[0.08] shadow-2xl flex flex-col gap-1 text-sm font-medium"
          >
            {isCompany ? (
              <>
                <Link
                  href="/company/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] text-white transition-colors"
                >
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  <span>Contests & candidates</span>
                </Link>
                <Link
                  href="/problems"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  <FileCode className="w-4 h-4 text-cyan-400" />
                  <span>Problem library</span>
                </Link>
                <Link
                  href="/leaderboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Leaderboard</span>
                </Link>
                <Link
                  href="/company/pricing"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 font-semibold"
                >
                  <span>Pricing</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login?callbackUrl=/problems"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <span>Practice</span>
                </Link>
                <Link
                  href="/login?callbackUrl=/study-plans"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Compass className="w-4 h-4 text-cyan-400" />
                    <span>Study plans</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    New
                  </span>
                </Link>
                <Link
                  href="/login?callbackUrl=/battle"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  <Swords className="w-4 h-4 text-cyan-400" />
                  <span>Battle</span>
                </Link>
                <Link
                  href="/login?callbackUrl=/contests"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  <Trophy className="w-4 h-4 text-cyan-400" />
                  <span>Contests</span>
                </Link>
                <Link
                  href="/register?role=company"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/[0.06] text-slate-300 hover:text-white transition-colors"
                >
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  <span>For employers</span>
                </Link>
              </>
            )}

            {!isLoggedIn && (
              <div className="pt-2 mt-1 border-t border-white/[0.08] flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.08] text-white font-medium transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg bg-gradient-to-r from-cyan-400 via-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 font-semibold shadow-[0_0_20px_rgba(6,182,212,0.25)] transition-all"
                >
                  Join arena
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
