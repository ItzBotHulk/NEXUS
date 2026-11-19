"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Terminal, Github, Twitter, Disc as Discord, ArrowUpRight } from "lucide-react";

export function LandingFooter() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZoneName: "short",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="bg-canvas-subtle border-t border-canvas-hairline pt-16 pb-12 text-editorial-muted text-xs font-mono relative overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Tier: Brand, Clock & System Health */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-12 border-b border-canvas-border">
          
          {/* Logo & Protocol info */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-canvas-card border border-canvas-hairline flex items-center justify-center text-volt">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold text-editorial-white tracking-wider">
                NEXUS
              </span>
              <span className="text-[10px] text-editorial-dim block uppercase tracking-widest">
                Code Combat Engine // V2.4
              </span>
            </div>
          </div>

          {/* Live UTC Clock & Server Health */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-canvas-card border border-canvas-hairline">
              <span className="w-2 h-2 rounded-full bg-combat-easy animate-pulse" />
              <span className="text-editorial-white font-bold">ALL CLUSTERS OPERATIONAL</span>
            </div>

            {time && (
              <div className="px-3 py-1.5 rounded-lg bg-canvas-card border border-canvas-hairline text-editorial-dim">
                LOCAL TIME: <span className="text-editorial-white font-bold">{time}</span>
              </div>
            )}
          </div>
        </div>

        {/* Middle Tier: Directory Navigation Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 border-b border-canvas-border font-mono text-xs">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-editorial-white mb-4">
              Combat Arenas
            </div>
            <ul className="space-y-2.5">
              <li>
                <Link href="/battle" className="hover:text-volt transition-colors flex items-center gap-1">
                  1v1 Duels <ArrowUpRight className="w-3 h-3 text-editorial-dim" />
                </Link>
              </li>
              <li>
                <Link href="/problems" className="hover:text-volt transition-colors flex items-center gap-1">
                  Problem Library <ArrowUpRight className="w-3 h-3 text-editorial-dim" />
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" className="hover:text-volt transition-colors flex items-center gap-1">
                  Global Leaderboard <ArrowUpRight className="w-3 h-3 text-editorial-dim" />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-editorial-white mb-4">
              For Employers
            </div>
            <ul className="space-y-2.5">
              <li>
                <Link href="/company/pricing" className="hover:text-volt transition-colors flex items-center gap-1 text-volt">
                  Challenge Pricing <ArrowUpRight className="w-3 h-3" />
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-volt transition-colors flex items-center gap-1">
                  Talent Radar <ArrowUpRight className="w-3 h-3 text-editorial-dim" />
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-volt transition-colors flex items-center gap-1">
                  Create Company Account <ArrowUpRight className="w-3 h-3 text-editorial-dim" />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-editorial-white mb-4">
              Protocols & Rules
            </div>
            <ul className="space-y-2.5">
              <li>
                <Link href="/rules" className="hover:text-volt transition-colors">
                  Anti-Cheat Code Sandbox
                </Link>
              </li>
              <li>
                <Link href="/onboarding/rules" className="hover:text-volt transition-colors">
                  Competitive Code of Conduct
                </Link>
              </li>
              <li>
                <Link href="/rules" className="hover:text-volt transition-colors">
                  CRDT Sync Engine Specs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-editorial-white mb-4">
              Connect
            </div>
            <div className="flex items-center gap-3 text-editorial-muted">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-canvas-card border border-canvas-hairline hover:border-volt hover:text-volt flex items-center justify-center transition-all"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-canvas-card border border-canvas-hairline hover:border-volt hover:text-volt flex items-center justify-center transition-all"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-canvas-card border border-canvas-hairline hover:border-volt hover:text-volt flex items-center justify-center transition-all"
              >
                <Discord className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Monumental Kinetic Outlined NEXUS Wireframe Wordmark */}
        <div className="pt-12 overflow-hidden text-center">
          <div className="font-display font-black text-6xl sm:text-8xl md:text-9xl tracking-tighter text-stroke-subtle select-none hover:text-stroke-volt transition-all duration-500">
            NEXUS
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-editorial-dim gap-4">
          <div>© {new Date().getFullYear()} NEXUS Inc. All rights reserved. Real-time engineering combat platform.</div>
          <div className="font-mono">ENCRYPTED // DISTRIBUTED // VERIFIED</div>
        </div>

      </div>
    </footer>
  );
}
