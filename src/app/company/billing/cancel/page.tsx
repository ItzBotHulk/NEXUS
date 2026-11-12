"use client";

import Link from "next/link";
import { XCircle, ArrowLeft, RefreshCw, HelpCircle } from "lucide-react";

export default function BillingCancelPage() {
  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col justify-center items-center px-4">
      <div className="glass-card max-w-md w-full p-8 rounded-3xl border border-surface-border text-center space-y-6 bg-surface-card shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-surface-border flex items-center justify-center mx-auto text-slate-400">
          <XCircle className="w-8 h-8 text-rose-400" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-white">Checkout Cancelled</h1>
          <p className="text-xs text-slate-400">
            No charges were applied to your payment method. You can review available challenge tiers or return to your recruiter dashboard.
          </p>
        </div>

        <div className="space-y-2 pt-2">
          <Link
            href="/company/pricing"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-nexus-purple to-nexus-blue text-xs font-bold text-white shadow-glow-purple flex items-center justify-center gap-2 hover:opacity-95 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Review Pricing & Plans
          </Link>

          <Link
            href="/company/dashboard"
            className="w-full py-2.5 rounded-xl bg-surface-card hover:bg-surface-hover text-xs font-bold text-slate-300 border border-surface-border block"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
