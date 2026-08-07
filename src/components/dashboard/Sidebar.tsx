"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Code2,
  Swords,
  Users,
  Trophy,
  UserCheck,
  User,
  Settings,
  Terminal,
  LogOut,
  Award,
} from "lucide-react";
import { signOut } from "next-auth/react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "Practice", href: "/problems", icon: Code2 },
  { label: "Battle Arena", href: "/battle", icon: Swords },
  { label: "Communities", href: "/communities", icon: Users },
  { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { label: "Profile", href: "/profile", icon: User },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  const handleSignOut = async () => {
    try {
      await signOut({ callbackUrl: "/login" });
    } catch (e) {
      window.location.href = "/login";
    }
  };

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 bg-surface/90 border-r border-surface-border glass-panel flex flex-col justify-between z-40 hidden md:flex">
      {/* Top Brand Logo */}
      <div className="p-6 border-b border-surface-border/60">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-nexus-purple to-nexus-blue p-0.5 shadow-glow-purple group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
              <Terminal className="w-5 h-5 text-nexus-purpleGlow" />
            </div>
          </div>
          <div>
            <span className="text-lg font-bold font-mono text-white tracking-wider">NEXUS</span>
            <span className="text-[10px] text-nexus-purpleGlow uppercase tracking-widest block font-bold">
              COMPETITIVE SAAS
            </span>
          </div>
        </Link>
      </div>

      {/* Nav Menu Items */}
      <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">
          Navigation
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-gradient-to-r from-nexus-purple/20 to-nexus-blue/10 text-white border border-nexus-purple/30 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-surface-hover"
              }`}
            >
              <item.icon className={`w-4 h-4 ${isActive ? "text-nexus-purpleGlow" : "text-slate-400"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Quick Play & Logout */}
      <div className="p-4 border-t border-surface-border space-y-3">
        <Link
          href="/battle"
          className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-90 shadow-glow-purple flex items-center justify-center gap-2"
        >
          <Swords className="w-4 h-4" /> Quick Match
        </Link>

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
