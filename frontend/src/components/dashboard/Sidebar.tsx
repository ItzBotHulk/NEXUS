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
  const companyNavItems = [
    { label: "Contests & Candidates", href: "/company/dashboard", icon: Building2 },
    { label: "Host Challenge", href: "/company/challenges/create", icon: PlusCircle },
    { label: "Problem Statements", href: "/problems", icon: FileCode },
    { label: "Developer Leaderboard", href: "/leaderboard", icon: Trophy },
    { label: "Challenge Pricing", href: "/company/pricing", icon: DollarSign },
    { label: "Company Profile", href: "/company/profile", icon: ShieldCheck },
  ];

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
    <aside className="w-64 h-screen fixed left-0 top-0 bg-canvas-subtle border-r border-canvas-hairline flex flex-col justify-between z-40 hidden md:flex select-none">
      {/* Top Brand Logo */}
      <div className="p-6 border-b border-canvas-border">
        <Link href={isCompany ? "/company/dashboard" : "/dashboard"} className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-canvas-card border border-canvas-hairline flex items-center justify-center transition-all group-hover:border-volt">
            {isCompany ? (
              <Building2 className="w-4 h-4 text-accent-cyan" />
            ) : (
              <Terminal className="w-4 h-4 text-volt" />
            )}
          </div>
          <div>
            <span className="text-base font-extrabold font-display text-editorial-white tracking-wider block">
              NEXUS
            </span>
            <span
              className={`text-[9px] uppercase tracking-widest block font-mono font-bold ${
                isCompany ? "text-accent-cyan" : "text-volt"
              }`}
            >
              {isCompany ? "COMPANY // PORTAL" : "DEVELOPER // ARENA"}
            </span>
          </div>
        </Link>
      </div>

      {/* Nav Menu Items */}
      <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-mono font-bold text-editorial-dim uppercase tracking-wider px-3 mb-2">
          {isCompany ? "// RECRUITER SUITE" : "// ARENA NAVIGATION"}
        </div>
        {currentNavItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && item.href !== "/company/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider transition-all ${
                isActive
                  ? "bg-canvas-card text-editorial-white border border-canvas-hairline font-bold text-volt"
                  : "text-editorial-muted hover:text-editorial-white hover:bg-canvas-card/60"
              }`}
            >
              <item.icon
                className={`w-4 h-4 ${
                  isActive ? "text-volt" : "text-editorial-dim"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Bottom Action & Logout */}
      <div className="p-4 border-t border-canvas-border space-y-3">
        <div className="px-3 py-2 rounded-xl bg-canvas-card border border-canvas-hairline flex items-center justify-between text-xs font-mono">
          <span className="text-editorial-dim">STATUS</span>
          <span className="text-combat-easy flex items-center gap-1.5 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-combat-easy animate-pulse" />
            SYNCED
          </span>
        </div>

        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-mono text-editorial-dim hover:text-combat-hard hover:bg-combat-hard/10 transition-colors border border-transparent hover:border-combat-hard/30"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
