"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Code2,
  Swords,
  Users,
  Trophy,
  User,
  UserPlus,
  Terminal,
  LogOut,
  Briefcase,
  Building2,
  DollarSign,
  PlusCircle,
  FileCode,
  ShieldCheck,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";

export function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isCompany = (session?.user as { role?: string })?.role === "COMPANY";

  const handleSignOut = async () => {
    try {
      await signOut({ callbackUrl: "/login" });
    } catch {
      window.location.href = "/login";
    }
  };

  // STRICT SEPARATION:
  // Companies can ONLY see:
  // 1. Their Contests & Candidates who joined their contest
  // 2. Host Challenge
  // 3. Problem Statements
  // 4. Developer Leaderboards
  // 5. Pricing
  const companyNavItems = [
    { label: "Contests & Candidates", href: "/company/dashboard", icon: Building2 },
    { label: "Host Challenge", href: "/company/challenges/create", icon: PlusCircle },
    { label: "Problem Statements", href: "/problems", icon: FileCode },
    { label: "Developer Leaderboard", href: "/leaderboard", icon: Trophy },
    { label: "Challenge Pricing", href: "/company/pricing", icon: DollarSign },
    { label: "Company Profile", href: "/company/profile", icon: ShieldCheck },
  ];

  // Developers ONLY see:
  // 1. Arena Dashboard
  // 2. Practice Problems
  // 3. Battle Arena (1v1)
  // 4. Opportunities Hub
  // 5. Communities
  // 6. Leaderboard
  // 7. Profile
  // (NO Company Portal visible to developers!)
  const developerNavItems = [
    { label: "Dashboard", href: "/dashboard", icon: Home },
    { label: "Practice", href: "/problems", icon: Code2 },
    { label: "Battle Arena", href: "/battle", icon: Swords },
    { label: "Opportunities", href: "/opportunities", icon: Briefcase },
    { label: "Communities", href: "/communities", icon: Users },
    { label: "Friends", href: "/friends", icon: UserPlus },
    { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
    { label: "My Profile", href: "/profile", icon: User },
  ];

  const currentNavItems = isCompany ? companyNavItems : developerNavItems;

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 bg-surface/90 border-r border-surface-border glass-panel flex flex-col justify-between z-40 hidden md:flex">
      {/* Top Brand Logo */}
      <div className="p-6 border-b border-surface-border/60">
        <Link href={isCompany ? "/company/dashboard" : "/dashboard"} className="flex items-center gap-3 group">
          <div
            className={`w-9 h-9 rounded-xl p-0.5 transition-transform group-hover:scale-105 ${
              isCompany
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
          <div>
            <span className="text-lg font-bold font-mono text-white tracking-wider">NEXUS</span>
            <span
              className={`text-[10px] uppercase tracking-widest block font-bold ${
                isCompany ? "text-nexus-blue" : "text-nexus-purpleGlow"
              }`}
            >
              {isCompany ? "COMPANY PORTAL" : "DEVELOPER ARENA"}
            </span>
          </div>
        </Link>
      </div>

      {/* Nav Menu Items */}
      <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">
          {isCompany ? "Enterprise Recruiter Menu" : "Developer Arena Navigation"}
        </div>
        {currentNavItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && item.href !== "/company/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? isCompany
                    ? "bg-nexus-blue/20 text-white border border-nexus-blue/40 font-semibold shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                    : "bg-gradient-to-r from-nexus-purple/20 to-nexus-blue/10 text-white border border-nexus-purple/30 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-surface-hover"
              }`}
            >
              <item.icon
                className={`w-4 h-4 ${
                  isActive ? (isCompany ? "text-nexus-blue" : "text-nexus-purpleGlow") : "text-slate-400"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Bottom Action & Logout */}
      <div className="p-4 border-t border-surface-border space-y-3">
        {isCompany ? (
          <Link
            href="/company/challenges/create"
            className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-nexus-blue to-emerald-500 hover:opacity-90 shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-4 h-4" /> Host Challenge
          </Link>
        ) : (
          <Link
            href="/battle"
            className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-90 shadow-glow-purple flex items-center justify-center gap-2"
          >
            <Swords className="w-4 h-4" /> Quick Match
          </Link>
        )}

        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
