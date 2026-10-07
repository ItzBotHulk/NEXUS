"use client";

import Link from "next/link";
import { Terminal, Github, Twitter, Disc as Discord } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="bg-background border-t border-surface-border py-12 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand & Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-nexus-purple to-nexus-blue flex items-center justify-center text-white">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <span className="text-white font-bold font-mono tracking-wider text-base">NEXUS</span>
              <span className="text-xs text-slate-500 block">Code. Compete. Connect.</span>
            </div>
          </div>

          {/* Navigation links */}
          <div className="flex items-center gap-6 text-xs text-slate-400 font-medium">
            <Link href="/problems" className="hover:text-white transition-colors">Practice</Link>
            <Link href="/battle" className="hover:text-white transition-colors">Battle</Link>
            <Link href="/opportunities" className="hover:text-white transition-colors">Opportunities</Link>
            <Link href="/company/pricing" className="hover:text-white transition-colors text-nexus-blue">For Employers</Link>
            <Link href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
          </div>

          {/* Socials */}
          <div className="flex items-center gap-4 text-slate-400">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
              <Github className="w-5 h-5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="https://discord.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
              <Discord className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-surface-border/50 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} NEXUS Inc. All rights reserved. Real-time competitive developer platform.
        </div>
      </div>
    </footer>
  );
}
