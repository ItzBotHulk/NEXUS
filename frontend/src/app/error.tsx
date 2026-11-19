"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home, Terminal } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("CodeQuest Application Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="glass-card max-w-lg w-full p-8 rounded-3xl border border-rose-500/30 bg-[#0E121B] text-center space-y-6 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400">
          <AlertTriangle className="w-8 h-8 animate-pulse" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-rose-400 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20">
            System Fault Intercepted
          </span>
          <h1 className="text-2xl font-extrabold text-white">Something went wrong</h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            An unexpected error occurred while rendering the workspace. The telemetry team has been notified.
          </p>
        </div>

        {error?.message && (
          <div className="p-3.5 rounded-xl bg-background/80 border border-surface-border text-left font-mono text-[11px] text-rose-300 overflow-x-auto max-h-32">
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] mb-1">
              <Terminal className="w-3 h-3" /> Error Details:
            </div>
            {error.message}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="py-2.5 rounded-xl bg-nexus-purple hover:bg-nexus-purpleGlow text-white font-bold text-xs shadow-glow-purple flex items-center justify-center gap-2 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Try Again
          </button>

          <Link
            href="/dashboard"
            className="py-2.5 rounded-xl bg-surface-card hover:bg-surface-hover text-slate-300 font-bold text-xs border border-surface-border flex items-center justify-center gap-2 transition-all"
          >
            <Home className="w-3.5 h-3.5" /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
