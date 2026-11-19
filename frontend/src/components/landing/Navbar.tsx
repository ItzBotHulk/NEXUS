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
    <header className="sticky top-0 z-50 w-full px-4 sm:px-6 lg:px-8 pt-3 pb-2 transition-all duration-200">
      <div
        className={`max-w-7xl mx-auto flex items-center justify-between rounded-lg transition-all duration-200 px-4 sm:px-6 h-14 ${
          isScrolled
            ? "bg-[#0B0F17]/95 backdrop-blur-md border border-slate-800 shadow-lg"
            : "bg-[#0B0F17]/80 backdrop-blur-md border border-slate-800/80 shadow-md"
        }`}
      >
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <CodeQuestLogo
            href={isCompany ? "/company/dashboard" : "/"}
            size="sm"
            badge={isCompany ? "ENTERPRISE" : undefined}
          />
        </div>

        {/* Center Nav Links - Sentence-case plain copy, UI sans font, 6-8px radii */}
        <nav className="hidden md:flex items-center gap-1.5 text-sm font-medium">
          {isCompany ? (
            <>
              <Link
                href="/company/dashboard"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/company/dashboard")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>Contests & candidates</span>
              </Link>
              <Link
                href="/problems"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/problems")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <FileCode className="w-4 h-4 text-cyan-400" />
                <span>Problem library</span>
              </Link>
              <Link
                href="/leaderboard"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/leaderboard")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Leaderboard</span>
              </Link>
              <Link
                href="/company/pricing"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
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
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/problems")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Code2 className="w-4 h-4 text-cyan-400" />
                <span>Practice</span>
              </Link>
              <Link
                href="/study-plans"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/study-plans")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Study plans</span>
              </Link>
              <Link
                href="/battle"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/battle")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Swords className="w-4 h-4 text-cyan-400" />
                <span>Battle</span>
              </Link>
              <Link
                href="/contests"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/contests") || isActive("/opportunities")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Trophy className="w-4 h-4 text-cyan-400" />
                <span>Contests</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/problems"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/problems")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Code2 className="w-4 h-4 text-cyan-400" />
                <span>Practice</span>
              </Link>
              <Link
                href="/study-plans"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/study-plans")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Study plans</span>
              </Link>
              <Link
                href="/battle"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/battle")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Swords className="w-4 h-4 text-cyan-400" />
                <span>Battle</span>
              </Link>
              <Link
                href="/contests"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/contests") || isActive("/opportunities")
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Trophy className="w-4 h-4 text-cyan-400" />
                <span>Contests</span>
              </Link>
              <Link
                href="/company/pricing"
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-2 ${
                  isActive("/company/pricing")
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
                    : "text-slate-300 hover:text-cyan-400 hover:bg-white/[0.05]"
                }`}
              >
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>For employers</span>
              </Link>
            </>
          )}
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <Link
              href={isCompany ? "/company/profile" : "/dashboard"}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-sm font-medium text-white transition-colors"
            >
              <User className="w-4 h-4 text-cyan-400" />
              <span>{session.user?.name?.split(" ")[0] || "Dashboard"}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="px-4 py-1.5 rounded-lg text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors flex items-center gap-1.5"
              >
                <span>Join arena</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}

          {/* Mobile Menu Hamburger Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Animated Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="md:hidden mt-2 p-3 rounded-lg bg-[#0B0F17] border border-slate-800 shadow-xl flex flex-col gap-1 text-sm font-medium"
          >
            {isCompany ? (
              <>
                <Link
                  href="/company/dashboard"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/[0.06] text-white"
                >
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  <span>Contests & candidates</span>
                </Link>
                <Link
                  href="/problems"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/[0.06] text-slate-300 hover:text-white"
                >
                  <FileCode className="w-4 h-4 text-cyan-400" />
                  <span>Problem library</span>
                </Link>
                <Link
                  href="/leaderboard"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/[0.06] text-slate-300 hover:text-white"
                >
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Leaderboard</span>
                </Link>
                <Link
                  href="/company/pricing"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md bg-cyan-500/10 text-cyan-400 font-semibold"
                >
                  <span>Pricing</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/problems"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/[0.06] text-slate-300 hover:text-white"
                >
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <span>Practice</span>
                </Link>
                <Link
                  href="/study-plans"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/[0.06] text-slate-300 hover:text-white"
                >
                  <Compass className="w-4 h-4 text-cyan-400" />
                  <span>Study plans</span>
                </Link>
                <Link
                  href="/battle"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/[0.06] text-slate-300 hover:text-white"
                >
                  <Swords className="w-4 h-4 text-cyan-400" />
                  <span>Battle</span>
                </Link>
                <Link
                  href="/contests"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/[0.06] text-slate-300 hover:text-white"
                >
                  <Trophy className="w-4 h-4 text-cyan-400" />
                  <span>Contests</span>
                </Link>
                <Link
                  href="/company/pricing"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-white/[0.06] text-slate-300 hover:text-white"
                >
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  <span>For employers</span>
                </Link>
              </>
            )}

            {!isLoggedIn && (
              <div className="pt-2 mt-1 border-t border-slate-800 flex flex-col gap-1.5">
                <Link
                  href="/login"
                  className="w-full text-center py-2 rounded-md bg-white/[0.05] hover:bg-white/[0.08] text-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="w-full text-center py-2 rounded-md bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold"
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
