"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Trophy, ArrowRight, Sparkles, Building2 } from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";

function BillingSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const tier = searchParams.get("tier") || "SPRINT";

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<{ challengeCredits?: number; planTier?: string } | null>(null);

  useEffect(() => {
    async function fulfill() {
      try {
        const res = await fetch("/api/billing/fulfill", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, tier }),
        });
        if (res.ok) {
          const data = await res.json();
          setResult(data);
        }
      } catch (err) {
        console.error("Fulfill error:", err);
      } finally {
        setLoading(false);
      }
    }

    fulfill();
  }, [sessionId, tier]);

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col justify-center items-center px-4">
      <div className="glass-card max-w-md w-full p-8 rounded-3xl border border-surface-border text-center space-y-6 bg-surface-card shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono font-bold text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" /> Order Fulfilled
          </div>
          <h1 className="text-2xl font-extrabold text-white">Payment Successful!</h1>
          <p className="text-xs text-slate-400">
            Your {tier} plan order has been confirmed and credits added to your company account.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-background/60 border border-surface-border space-y-2 font-mono text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Tier Activated:</span>
            <span className="text-white font-bold">{result?.planTier || tier}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Challenge Credits:</span>
            <span className="text-emerald-400 font-bold">
              {loading ? "Updating..." : `${result?.challengeCredits || "+1"} Available`}
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <Link
            href="/company/challenges/create"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-nexus-purple to-nexus-blue text-xs font-bold text-white shadow-glow-purple flex items-center justify-center gap-2 hover:opacity-95 transition-all"
          >
            Launch Your Challenge Now <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/company/dashboard"
            className="w-full py-2.5 rounded-xl bg-surface-card hover:bg-surface-hover text-xs font-bold text-slate-300 border border-surface-border block"
          >
            Return to Recruiter Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BillingSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-nexus-purple border-t-transparent animate-spin" />
        </div>
      }
    >
      <BillingSuccessContent />
    </Suspense>
  );
}
