"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  PlusCircle,
  Users,
  CreditCard,
  LogOut,
  Menu,
  X,
  Code2,
  ChevronDown,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { RECRUITER_NAVIGATION } from "@/config/navigation";

interface RecruiterAppLayoutProps {
  children: React.ReactNode;
}

export function RecruiterAppLayout({ children }: RecruiterAppLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);

  const companyName = (session?.user as any)?.company?.name || "FinScale Global";
  const credits = (session?.user as any)?.company?.challengeCredits ?? 12;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0A0D12] text-[#EEF1F5] font-sans">
      {/* 1. Recruiter Left Sidebar */}
      <aside className="hidden md:flex w-60 h-full bg-[#0E131F] border-r border-[#1E2638] flex-col justify-between select-none shrink-0 z-20">
        <div>
          {/* Company Brand Header */}
          <div className="p-4 border-b border-[#1E2638] flex items-center justify-between bg-[#12161F]">
            <div className="flex items-center gap-2.5 truncate">
              <div className="w-8 h-8 rounded-lg bg-cyan-950/70 border border-cyan-800/40 flex items-center justify-center text-cyan-400">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="font-bold text-xs text-[#EEF1F5] block truncate leading-tight">
                  {companyName}
                </span>
                <span className="text-[10px] text-cyan-400 font-mono block">
                  Enterprise Recruiter
                </span>
              </div>
            </div>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-700/50">
              PRO
            </span>
          </div>

          {/* Navigation Links */}
          <div className="p-2 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#9EABC0] px-3 py-1.5">
              Talent Management
            </div>
            {RECRUITER_NAVIGATION.map((item) => {
              const isActive = item.exactMatch
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-cyan-950/60 text-cyan-300 font-semibold border border-cyan-800/40"
                      : "text-[#9EABC0] hover:text-white hover:bg-[#141A26]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-cyan-400" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Footer: User Profile & Logout */}
        <div className="p-3 border-t border-[#1E2638] bg-[#0E131F]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 truncate">
              <div className="w-7 h-7 rounded-full bg-cyan-600 flex items-center justify-center font-bold text-xs text-white">
                SR
              </div>
              <div className="truncate">
                <span className="text-xs font-semibold text-white block truncate leading-tight">
                  sarah_recruiter
                </span>
                <span className="text-[10px] text-slate-400 block truncate">
                  Technical Talent Lead
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              title="Log out"
              className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Recruiter Header */}
        <header className="h-14 border-b border-[#1E2638] bg-[#12161F] px-4 flex items-center justify-between shrink-0 select-none z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 md:hidden text-slate-400 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-white">Enterprise Pipeline</span>
              <span className="text-[#2B3547]">/</span>
              <span className="text-slate-400 font-mono">Candidate Assessment</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Challenge Credits Display */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#181C26] border border-[#1E2638] text-xs font-mono">
              <span className="text-slate-400">Credits:</span>
              <span className="font-bold text-cyan-400">{credits}</span>
            </div>

            {/* Create Challenge Primary CTA */}
            <Link
              href="/company/challenges/create"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create challenge</span>
            </Link>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto min-w-0 bg-[#0A0D14]">
          {children}
        </main>
      </div>
    </div>
  );
}
